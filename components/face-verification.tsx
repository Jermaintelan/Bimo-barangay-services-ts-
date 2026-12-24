"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, LoaderCircle, ShieldCheck, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useUiSettings } from "@/components/ui-settings-provider";

interface FacePoint {
  x: number;
  y: number;
}

interface FaceResult {
  detection: {
    score: number;
    box: { width: number; height: number };
  };
  landmarks: { positions: FacePoint[] };
  descriptor?: Float32Array;
}

interface FaceLandmarkTask extends PromiseLike<FaceResult | null> {
  withFaceDescriptor(): Promise<FaceResult | null>;
}

interface FaceTask {
  withFaceLandmarks(): FaceLandmarkTask;
}

interface FaceApi {
  nets: {
    tinyFaceDetector: { loadFromUri(url: string): Promise<void> };
    faceLandmark68Net: { loadFromUri(url: string): Promise<void> };
    faceRecognitionNet: { loadFromUri(url: string): Promise<void> };
  };
  TinyFaceDetectorOptions: new (options: { inputSize: number; scoreThreshold: number }) => object;
  detectSingleFace(
    input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    options: object,
  ): FaceTask;
}

declare global {
  interface Window {
    faceapi?: FaceApi;
  }
}

interface FaceVerificationProps {
  email: string;
  idFront: File | null;
  consentAccepted: boolean;
  context?: "registration" | "document_request";
  onVerified: (token: string, descriptor: number[], score: number) => void;
}

const MODEL_URL = "https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights";
const SCRIPT_URL = "https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js";
const DETECTION_MAX_DIMENSION = 640;
const LIVE_FRAME_MAX_DIMENSION = 960;

let faceApiLoadPromise: Promise<FaceApi> | null = null;
let faceModelsLoadPromise: Promise<FaceApi> | null = null;
let faceRecognitionLoadPromise: Promise<void> | null = null;

function loadFaceApiLibrary(): Promise<FaceApi> {
  if (window.faceapi) return Promise.resolve(window.faceapi);
  if (faceApiLoadPromise) return faceApiLoadPromise;

  faceApiLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_URL}"]`);
    if (existing?.dataset.loaded === "true") {
      resolve();
      return;
    }

    const script = existing || document.createElement("script");
    const handleLoad = () => {
      script.dataset.loaded = "true";
      resolve();
    };
    const handleError = () => reject(new Error("The face verification library could not be loaded."));
    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });
    if (!existing) {
      script.src = SCRIPT_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  }).then(() => {
    if (!window.faceapi) throw new Error("The face verification library is unavailable.");
    return window.faceapi;
  }).catch((error: unknown) => {
    faceApiLoadPromise = null;
    throw error;
  });

  return faceApiLoadPromise;
}

async function loadFaceModels(): Promise<FaceApi> {
  const api = await loadFaceApiLibrary();
  if (!faceModelsLoadPromise) {
    faceModelsLoadPromise = Promise.all([
      api.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      api.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    ]).then(() => api).catch((error: unknown) => {
      faceModelsLoadPromise = null;
      throw error;
    });
  }
  return faceModelsLoadPromise;
}

function loadFaceRecognitionModel(api: FaceApi): Promise<void> {
  if (!faceRecognitionLoadPromise) {
    faceRecognitionLoadPromise = api.nets.faceRecognitionNet.loadFromUri(MODEL_URL).catch((error: unknown) => {
      faceRecognitionLoadPromise = null;
      throw error;
    });
  }
  return faceRecognitionLoadPromise;
}

function makeScaledCanvas(
  source: HTMLVideoElement | ImageBitmap,
  maxDimension: number,
): HTMLCanvasElement {
  const sourceWidth = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
  const sourceHeight = source instanceof HTMLVideoElement ? source.videoHeight : source.height;
  if (!sourceWidth || !sourceHeight) throw new Error("The camera frame could not be processed.");
  const scale = Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(sourceWidth * scale));
  canvas.height = Math.max(1, Math.round(sourceHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The camera frame could not be processed.");
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("A live verification frame could not be captured."));
    }, "image/jpeg", quality);
  });
}

export function FaceVerification({
  email,
  idFront,
  consentAccepted,
  context = "registration",
  onVerified,
}: FaceVerificationProps) {
  const { t } = useUiSettings();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [working, setWorking] = useState(false);
  const [modelsReady, setModelsReady] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [challenge, setChallenge] = useState("Your camera preview will appear here.");
  const [message, setMessage] = useState("");
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function prepareModels() {
    setModelsLoading(true);
    try {
      await loadFaceModels();
      setModelsReady(true);
      setMessage("Camera is ready. Center your face in the guide and follow each prompt.");
    } catch (error) {
      console.error("Could not load face verification models.", error);
      setModelsReady(false);
      setMessage(error instanceof Error ? error.message : "The face verification models could not be loaded.");
    } finally {
      setModelsLoading(false);
    }
  }

  async function startCamera() {
    if (cameraStarting) return;
    if (!idFront) {
      setMessage("Upload the front of your valid ID before starting face verification.");
      return;
    }
    if (!consentAccepted) {
      setMessage("Please review and accept the identity-processing notice before using the camera.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMessage("Camera access requires HTTPS or localhost and a supported browser.");
      return;
    }

    setCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 960, max: 1280 },
          height: { ideal: 720, max: 960 },
          frameRate: { ideal: 24, max: 30 },
        },
        audio: false,
      });
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = stream;
      if (!videoRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        throw new Error("The camera preview could not be started.");
      }
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setCameraReady(true);
      setModelsReady(false);
      setChallenge("Preparing the secure face check…");
      setMessage("Loading face verification. Keep your face centered in the guide.");
      onVerified("", [], 0);
      await prepareModels();
    } catch (error) {
      console.error("Could not start face verification.", error);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCameraReady(false);
      const cameraError = error instanceof Error ? error : null;
      const detail = cameraError?.name === "NotAllowedError"
        ? "Camera permission was denied. Allow camera access in your browser settings and try again."
        : cameraError?.name === "NotFoundError"
          ? "No camera was found. Connect a camera and try again."
          : cameraError?.name === "NotReadableError"
            ? "The camera is busy in another app. Close other camera apps and try again."
            : cameraError?.message || "Camera access is unavailable. Use HTTPS or localhost and try again.";
      setMessage(detail);
    } finally {
      setCameraStarting(false);
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
    setWorking(false);
    setModelsReady(false);
    setChallenge("Camera is off.");
  }

  async function verifyFace() {
    const video = videoRef.current;
    if (!video || !streamRef.current || !video.videoWidth || !idFront || !email) {
      setMessage("Start the camera and check your email and front ID before continuing.");
      return;
    }
    setWorking(true);
    setScore(null);
    setMessage("");
    onVerified("", [], 0);

    try {
      const api = await loadFaceModels();
      const options = new api.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.4 });
      const detect = async () => {
        const canvas = makeScaledCanvas(video, DETECTION_MAX_DIMENSION);
        const result = await api.detectSingleFace(canvas, options).withFaceLandmarks();
        if (!result || result.detection.score < 0.55) {
          throw new Error("Face not clearly detected. Improve the lighting and center your face.");
        }
        if ((result.detection.box.width * result.detection.box.height) / (canvas.width * canvas.height) < 0.035) {
          throw new Error("Your face is too small in the frame. Move closer to the camera.");
        }
        return { result, canvas };
      };

      const getScreenYaw = (result: FaceResult) => {
        const points = result.landmarks.positions;
        const leftEye = points.slice(36, 42);
        const rightEye = points.slice(42, 48);
        const left = leftEye.reduce((sum, point) => sum + point.x, 0) / leftEye.length;
        const right = rightEye.reduce((sum, point) => sum + point.x, 0) / rightEye.length;
        return -(points[30].x - (left + right) / 2) / Math.max(1, Math.abs(right - left));
      };
      const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));
      const centerSamples: number[] = [];
      setChallenge("Step 1 of 3 · Face the camera and hold still.");
      for (let attempt = 0; attempt < 8 && centerSamples.length < 3; attempt += 1) {
        try {
          centerSamples.push(getScreenYaw((await detect()).result));
        } catch {
          await wait(180);
        }
      }
      if (centerSamples.length < 3) throw new Error("Keep your face inside the guide and look directly at the camera.");
      centerSamples.sort((a, b) => a - b);
      const neutralYaw = centerSamples[1];
      const prompts = [
        { label: "Step 2 of 3 · Slowly turn toward the LEFT side of your screen.", test: (yaw: number) => yaw - neutralYaw < -0.14 },
        { label: "Step 3 of 3 · Slowly turn toward the RIGHT side of your screen.", test: (yaw: number) => yaw - neutralYaw > 0.14 },
      ];

      for (const prompt of prompts) {
        setChallenge(prompt.label);
        let matches = 0;
        let passed = false;
        for (let attempt = 0; attempt < 24; attempt += 1) {
          try {
            const { result } = await detect();
            matches = prompt.test(getScreenYaw(result)) ? matches + 1 : 0;
          } catch {
            matches = 0;
          }
          if (matches >= 3) {
            passed = true;
            break;
          }
          await wait(150);
        }
        if (!passed) throw new Error("The movement prompt was not detected. Follow the on-screen direction slowly and retry.");
      }

      setChallenge("Movement check passed. Face forward and hold still for the ID comparison.");
      let still: Awaited<ReturnType<typeof detect>> | null = null;
      let centeredFrames = 0;
      for (let attempt = 0; attempt < 12 && centeredFrames < 2; attempt += 1) {
        try {
          const candidate = await detect();
          if (Math.abs(getScreenYaw(candidate.result) - neutralYaw) < 0.1) {
            centeredFrames += 1;
            still = candidate;
          } else {
            centeredFrames = 0;
          }
        } catch {
          centeredFrames = 0;
        }
        if (centeredFrames < 2) await wait(180);
      }
      if (!still || centeredFrames < 2) throw new Error("Look straight at the camera and hold still for a moment.");

      const idImage = await createImageBitmap(idFront);
      const idCanvas = makeScaledCanvas(idImage, 1280);
      idImage.close();
      if (context === "registration") await loadFaceRecognitionModel(api);
      const idTask = api.detectSingleFace(idCanvas, options).withFaceLandmarks();
      const idDetection = context === "registration"
        ? await idTask.withFaceDescriptor()
        : await idTask;
      if (!idDetection || idDetection.detection.score < 0.5) {
        throw new Error("A clear face could not be detected on the front of your ID.");
      }
      if ((context === "registration" && !idDetection.descriptor) || (idDetection.detection.box.width * idDetection.detection.box.height) / (idCanvas.width * idCanvas.height) < 0.015) {
        throw new Error("The face on your ID is too small. Upload a clearer, closer photo.");
      }

      const verificationForm = new FormData();
      verificationForm.append("email", email);
      verificationForm.append("context", context);
      verificationForm.append("identity_notice_acknowledged", "1");
      verificationForm.append("id_document", idFront, idFront.name);
      for (let index = 0; index < 5; index += 1) {
        const frame = index === 0 ? still.canvas : makeScaledCanvas(video, LIVE_FRAME_MAX_DIMENSION);
        const blob = await canvasToJpeg(frame, 0.82);
        verificationForm.append(`live_frame_${index + 1}`, blob, `live-${index + 1}.jpg`);
        if (index < 4) await wait(320);
      }

      const response = await fetch("/api/identity/verify", { method: "POST", body: verificationForm });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Face verification did not pass.");

      const descriptor = idDetection.descriptor ? Array.from(idDetection.descriptor) : [];
      setScore(Number(result.faceMatchScore));
      setChallenge("Face verification complete.");
      setMessage(result.message);
      onVerified(String(result.verificationToken), descriptor, Number(result.faceMatchScore));
      stopCamera();
    } catch (error) {
      console.error("Face verification failed.", error);
      setMessage(error instanceof Error ? error.message : "Face verification failed. Please try again.");
      setChallenge("Verification needs another attempt.");
    } finally {
      setWorking(false);
    }
  }

  return (
    <Card className="overflow-hidden border-slate-200 shadow-sm">
      <CardHeader className="border-b bg-gradient-to-br from-slate-50 to-white">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
            <ShieldCheck size={20} />
          </span>
          <div>
            <CardTitle className="text-base">{t("Face verification")}</CardTitle>
            <CardDescription className="mt-1">{t("A secure ID match and guided live-presence check help protect your account.")}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-5">
        <div className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
          <video ref={videoRef} autoPlay muted playsInline className="size-full object-cover [transform:scaleX(-1)]" aria-label={t("Live face camera preview")} />
          {!cameraReady && (
            <div className="absolute inset-0 grid place-items-center bg-slate-950/80 text-center text-slate-300">
              <div><VideoOff className="mx-auto mb-2" size={28} /><p className="text-sm">{t(challenge)}</p></div>
            </div>
          )}
          {cameraReady && (
            <>
              <div className="pointer-events-none absolute inset-0 grid place-items-center">
                <div className="h-[68%] w-[48%] rounded-[48%] border-2 border-dashed border-white/75 shadow-[0_0_0_999px_rgba(15,23,42,0.2)]" />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-4 pt-12 text-center text-sm font-semibold text-white" aria-live="polite">
                {t(modelsLoading ? "Preparing secure face check…" : challenge)}
              </div>
            </>
          )}
          {modelsReady && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
              <span className="size-1.5 rounded-full bg-white" /> {t("Camera ready")}
            </span>
          )}
          {cameraReady && !modelsReady && !modelsLoading && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
              {t("Face models need to be loaded")}
            </span>
          )}
        </div>
        {score !== null && (
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
            <CheckCircle2 size={17} /> {t("Secure face and liveness verification passed · {score}% estimated match", { score })}
          </div>
        )}
        {message && (
          <p role="status" className={`rounded-lg px-3 py-2 text-sm ${score !== null ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700"}`}>
            {t(message)}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {!cameraReady ? (
            <Button onClick={startCamera} disabled={!idFront || !consentAccepted || working || cameraStarting}>
              {cameraStarting ? <><LoaderCircle className="animate-spin" size={17} /> {t("Starting camera…")}</> : <><Camera size={17} /> {t("Start camera")}</>}
            </Button>
          ) : (
            <>
              {modelsReady ? (
                <Button onClick={verifyFace} disabled={working || !consentAccepted}>
                {working ? <><LoaderCircle className="animate-spin" size={17} /> {t("Verifying…")}</> : <><ShieldCheck size={17} /> {t("Start liveness check")}</>}
                </Button>
              ) : (
                <Button onClick={() => void prepareModels()} disabled={modelsLoading || !consentAccepted}>
                  {modelsLoading ? <><LoaderCircle className="animate-spin" size={17} /> {t("Preparing…")}</> : <><ShieldCheck size={17} /> {t("Retry secure setup")}</>}
                </Button>
              )}
              <Button variant="outline" onClick={stopCamera} disabled={working}>{t("Turn off camera")}</Button>
            </>
          )}
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {t("Camera access requires HTTPS or localhost. Five temporary camera frames are sent to the configured identity service; that service must be set up and ready.")}
        </p>
      </CardContent>
    </Card>
  );
}
