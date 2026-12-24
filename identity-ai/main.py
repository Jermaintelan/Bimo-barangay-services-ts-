import asyncio
import hmac
import os
from pathlib import Path
from typing import Annotated

import cv2
import numpy as np
import onnxruntime as ort
from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from starlette.concurrency import run_in_threadpool


APP_DIR = Path(__file__).resolve().parent
MODEL_DIR = APP_DIR / "models"
MAX_IMAGE_BYTES = 5 * 1024 * 1024
MAX_IMAGE_PIXELS = 16_000_000
SFACE_COSINE_THRESHOLD = 0.363
LIVE_FRAME_COUNT = 5
MIN_LIVE_FRAME_COUNT = 3
ANTI_SPOOF_REAL_THRESHOLD = 0.5

app = FastAPI(title="BIMO Identity Verification", docs_url=None, redoc_url=None)
inference_lock = asyncio.Lock()
detector = None
recognizer = None
anti_spoof_session = None
anti_spoof_input_name = ""
anti_spoof_output_name = ""
api_key = os.environ.get("IDENTITY_AI_API_KEY", "")


@app.on_event("startup")
def load_models() -> None:
    global detector, recognizer, anti_spoof_session, anti_spoof_input_name, anti_spoof_output_name

    required_models = {
        "face detector": MODEL_DIR / "face_detection_yunet_2023mar.onnx",
        "face matcher": MODEL_DIR / "face_recognition_sface_2021dec.onnx",
        "presentation-attack detector": MODEL_DIR / "MiniFASNetV2.onnx",
    }
    missing = [name for name, path in required_models.items() if not path.is_file()]
    if missing:
        raise RuntimeError("Missing model files: " + ", ".join(missing) + ". Run download_models.py.")

    detector = cv2.FaceDetectorYN.create(
        str(required_models["face detector"]), "", (320, 320), 0.85, 0.3, 5000
    )
    recognizer = cv2.FaceRecognizerSF.create(str(required_models["face matcher"]), "")
    anti_spoof_session = ort.InferenceSession(
        str(required_models["presentation-attack detector"]),
        providers=["CPUExecutionProvider"],
    )
    anti_spoof_input_name = anti_spoof_session.get_inputs()[0].name
    anti_spoof_output_name = anti_spoof_session.get_outputs()[0].name

    if not api_key:
        raise RuntimeError("IDENTITY_AI_API_KEY must be configured before starting the service.")


@app.get("/health")
def health() -> dict[str, str]:
    ready = detector is not None and recognizer is not None and anti_spoof_session is not None
    return {"status": "ready" if ready else "starting"}


async def read_image(file: UploadFile) -> bytes:
    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="Upload a JPEG, PNG, or WebP image.")

    content = await file.read(MAX_IMAGE_BYTES + 1)
    await file.close()
    if not content or len(content) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Each image must be between 1 byte and 5 MB.")

    return content


def decode_image(content: bytes) -> np.ndarray:
    image = cv2.imdecode(np.frombuffer(content, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None or image.size == 0:
        raise HTTPException(status_code=400, detail="An uploaded image could not be decoded.")
    height, width = image.shape[:2]
    if width * height > MAX_IMAGE_PIXELS:
        raise HTTPException(status_code=413, detail="An uploaded image has too many pixels.")
    return image


def get_single_face(image: np.ndarray) -> np.ndarray:
    height, width = image.shape[:2]
    detector.setInputSize((width, height))
    _, faces = detector.detect(image)
    if faces is None or len(faces) != 1:
        raise HTTPException(status_code=400, detail="Each image must show exactly one clear face.")
    face = faces[0]
    if face[2] < 24 or face[3] < 24:
        raise HTTPException(status_code=400, detail="The face is too small to verify reliably.")
    return face


def normalized_feature(image: np.ndarray, face: np.ndarray) -> np.ndarray:
    aligned = recognizer.alignCrop(image, face)
    feature = recognizer.feature(aligned).astype(np.float32).reshape(-1)
    norm = float(np.linalg.norm(feature))
    if norm == 0:
        raise HTTPException(status_code=400, detail="A face feature could not be computed.")
    return feature / norm


def estimate_match_percent(cosine_similarity: float) -> int:
    if cosine_similarity >= SFACE_COSINE_THRESHOLD:
        percentage = 80 + 20 * (
            (cosine_similarity - SFACE_COSINE_THRESHOLD) / (1 - SFACE_COSINE_THRESHOLD)
        )
    else:
        percentage = 79 * (cosine_similarity + 1) / (SFACE_COSINE_THRESHOLD + 1)
    return max(0, min(100, round(percentage)))


def real_face_confidence(image: np.ndarray, face: np.ndarray) -> float:
    height, width = image.shape[:2]
    x, y, face_width, face_height = [int(value) for value in face[:4]]
    scale = min((height - 1) / face_height, (width - 1) / face_width, 2.7)
    crop_width = face_width * scale
    crop_height = face_height * scale
    center_x = x + face_width / 2
    center_y = y + face_height / 2
    x1 = max(0, int(center_x - crop_width / 2))
    y1 = max(0, int(center_y - crop_height / 2))
    x2 = min(width - 1, int(center_x + crop_width / 2))
    y2 = min(height - 1, int(center_y + crop_height / 2))
    crop = image[y1 : y2 + 1, x1 : x2 + 1]
    if crop.size == 0:
        raise HTTPException(status_code=400, detail="A face image crop could not be created.")

    model_input = cv2.resize(crop, (80, 80)).astype(np.float32)
    model_input = np.expand_dims(np.transpose(model_input, (2, 0, 1)), axis=0)
    logits = anti_spoof_session.run(
        [anti_spoof_output_name], {anti_spoof_input_name: model_input}
    )[0].reshape(-1)
    if logits.size < 2 or not np.isfinite(logits).all():
        raise HTTPException(status_code=503, detail="The presentation-attack model returned an invalid result.")
    shifted = logits - np.max(logits)
    probabilities = np.exp(shifted) / np.exp(shifted).sum()
    return float(probabilities[1])


def compare_faces(images: list[np.ndarray], registered_id: np.ndarray) -> dict[str, object]:
    id_face = get_single_face(registered_id)
    id_feature = normalized_feature(registered_id, id_face)
    live_features = []
    anti_spoof_scores = []
    for image in images:
        live_face = get_single_face(image)
        live_features.append(normalized_feature(image, live_face))
        anti_spoof_scores.append(real_face_confidence(image, live_face))

    average_live_feature = np.mean(live_features, axis=0)
    average_live_feature /= max(float(np.linalg.norm(average_live_feature)), 1e-12)
    similarity = float(np.dot(id_feature, average_live_feature))
    similarity = max(-1.0, min(1.0, similarity))
    score = estimate_match_percent(similarity)
    live_count = sum(value >= ANTI_SPOOF_REAL_THRESHOLD for value in anti_spoof_scores)
    liveness_score = round(sum(anti_spoof_scores) / LIVE_FRAME_COUNT * 100)
    matched = similarity >= SFACE_COSINE_THRESHOLD
    liveness_passed = (
        live_count >= MIN_LIVE_FRAME_COUNT
        and liveness_score >= round(ANTI_SPOOF_REAL_THRESHOLD * 100)
    )

    return {
        "success": matched and liveness_passed,
        "face_match_status": "verified" if matched else "failed",
        "face_match_score": score,
        "cosine_similarity": round(similarity, 4),
        "liveness_status": "verified" if liveness_passed else "failed",
        "liveness_score": liveness_score,
        "reason": (
            "The registered ID face matched and presentation-attack checks passed."
            if matched and liveness_passed
            else "The face match or presentation-attack check did not meet the server threshold."
        ),
    }


def compare_uploaded_images(contents: list[bytes]) -> dict[str, object]:
    images = [decode_image(content) for content in contents]
    registered_id, *live_images = images
    return compare_faces(live_images, registered_id)


@app.post("/verify")
async def verify(
    id_image: Annotated[UploadFile, File()],
    live_frame_1: Annotated[UploadFile, File()],
    live_frame_2: Annotated[UploadFile, File()],
    live_frame_3: Annotated[UploadFile, File()],
    live_frame_4: Annotated[UploadFile, File()],
    live_frame_5: Annotated[UploadFile, File()],
    x_identity_ai_key: Annotated[str | None, Header()] = None,
) -> dict[str, object]:
    if not api_key or not x_identity_ai_key or not hmac.compare_digest(x_identity_ai_key, api_key):
        raise HTTPException(status_code=401, detail="The verification service request is not authorized.")
    if detector is None or recognizer is None or anti_spoof_session is None:
        raise HTTPException(status_code=503, detail="The verification models are not ready.")

    uploaded_images = await asyncio.gather(
        *(
            read_image(upload)
            for upload in [
                id_image,
                live_frame_1,
                live_frame_2,
                live_frame_3,
                live_frame_4,
                live_frame_5,
            ]
        )
    )

    async with inference_lock:
        return await run_in_threadpool(compare_uploaded_images, uploaded_images)
