from pathlib import Path
from hashlib import sha256
from urllib.request import urlopen


MODELS = {
    "face_detection_yunet_2023mar.onnx": (
        "https://github.com/opencv/opencv_zoo/raw/48b10fa505aeb51fbd127fc60a5c660040e823b7/"
        "models/face_detection_yunet/face_detection_yunet_2023mar.onnx",
        100_000,
        "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4",
    ),
    "face_recognition_sface_2021dec.onnx": (
        "https://github.com/opencv/opencv_zoo/raw/48b10fa505aeb51fbd127fc60a5c660040e823b7/"
        "models/face_recognition_sface/face_recognition_sface_2021dec.onnx",
        10_000_000,
        "0ba9fbfa01b5270c96627c4ef784da859931e02f04419c829e83484087c34e79",
    ),
    "MiniFASNetV2.onnx": (
        "https://github.com/yakhyo/face-anti-spoofing/releases/download/weights/MiniFASNetV2.onnx",
        500_000,
        "b32929adc2d9c34b9486f8c4c7bc97c1b69bc0ea9befefc380e4faae4e463907",
    ),
}


def download_models() -> None:
    model_dir = Path(__file__).resolve().parent / "models"
    model_dir.mkdir(parents=True, exist_ok=True)

    for filename, (url, minimum_size, expected_hash) in MODELS.items():
        target = model_dir / filename
        if target.exists() and target.stat().st_size >= minimum_size and sha256(target.read_bytes()).hexdigest() == expected_hash:
            print(f"Already present: {filename}")
            continue

        temporary_target = target.with_suffix(target.suffix + ".download")
        try:
            with urlopen(url, timeout=60) as response, temporary_target.open("wb") as output:
                while chunk := response.read(1024 * 1024):
                    output.write(chunk)
            if temporary_target.stat().st_size < minimum_size or sha256(temporary_target.read_bytes()).hexdigest() != expected_hash:
                raise RuntimeError(f"Downloaded model failed its size or SHA-256 check: {filename}")
            temporary_target.replace(target)
            print(f"Downloaded: {filename}")
        except Exception:
            temporary_target.unlink(missing_ok=True)
            raise


if __name__ == "__main__":
    download_models()
