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
  descriptor: Float32Array;
}

interface FaceDescriptorTask {
  withFaceDescriptor(): Promise<FaceResult | null>;
}

interface FaceTask {
  withFaceLandmarks(): FaceDescriptorTask;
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
  const [working, setWorking] = useState(false);
  const [modelsReady, setModelsReady] = useState(false);
  const [challenge, setChallenge] = useState("Your camera preview will appear here.");
  const [message, setMessage] = useState("");
  const [score, setScore] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function loadModels() {
    if (!window.faceapi) {
      await new Promise<void>((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_URL}"]`);
        if (existing?.dataset.loaded === "true") {
          resolve();
          return;
        }
        const script = existing || document.createElement("script");
        script.src = SCRIPT_URL;
        script.async = true;
        script.onload = () => {
          script.dataset.loaded = "true";
          resolve();
        };
        script.onerror = () => reject(new Error("The face verification library could not be loaded."));
        if (!existing) document.head.appendChild(script);
      });
    }

    if (!window.faceapi) throw new Error("The face verification library is unavailable.");
    if (!modelsReady) {
      await Promise.all([
        window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        window.faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        window.faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      setModelsReady(true);
    }
    return window.faceapi;
  }

  async function startCamera() {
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

    try {
      const api = await loadModels();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "user" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = stream;
      if (!videoRef.current) return;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setCameraReady(true);
      setMessage("Camera is ready. Keep your face centered and follow each prompt.");
      setChallenge(api ? "Face the camera and hold still." : "Camera ready.");
      onVerified("", [], 0);
    } catch (error) {
      console.error("Could not start face verification.", error);
      setMessage(error instanceof Error ? error.message : "Camera access was denied or unavailable.");
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
    setWorking(false);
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
      const api = await loadModels();
      const options = new api.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.35 });
      const detect = async () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("The camera frame could not be processed.");
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const result = await api.detectSingleFace(canvas, options).withFaceLandmarks().withFaceDescriptor();
        if (!result || result.detection.score < 0.5) {
          throw new Error("Face not clearly detected. Improve the lighting and center your face.");
        }
        if ((result.detection.box.width * result.detection.box.height) / (canvas.width * canvas.height) < 0.04) {
          throw new Error("Your face is too small in the frame. Move closer to the camera.");
        }
        return { result, canvas };
      };

      const getYaw = (result: FaceResult) => {
        const points = result.landmarks.positions;
        const leftEye = points.slice(36, 42);
        const rightEye = points.slice(42, 48);
        const left = leftEye.reduce((sum, point) => sum + point.x, 0) / leftEye.length;
        const right = rightEye.reduce((sum, point) => sum + point.x, 0) / rightEye.length;
        return (points[30].x - (left + right) / 2) / Math.max(1, Math.abs(right - left));
      };
      const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));
      const prompts = [
        { label: "Look straight at the camera and hold still.", test: (yaw: number) => Math.abs(yaw) < 0.12 },
        { label: "Slowly turn your head to the LEFT.", test: (yaw: number) => yaw < -0.08 },
        { label: "Slowly turn your head to the RIGHT.", test: (yaw: number) => yaw > 0.06 },
      ];

      for (const prompt of prompts) {
        setChallenge(prompt.label);
        let matches = 0;
        let passed = false;
        for (let attempt = 0; attempt < 36; attempt += 1) {
          const { result } = await detect();
          matches = prompt.test(getYaw(result)) ? matches + 1 : 0;
          if (matches >= 2) {
            passed = true;
            break;
          }
          await wait(120);
        }
        if (!passed) throw new Error("The movement prompt was not detected. Keep one face visible and retry.");
      }

      setChallenge("Liveness passed. Hold still while we compare your ID and live camera.");
      const still = await detect();
      const idImage = await createImageBitmap(idFront);
      const idCanvas = document.createElement("canvas");
      idCanvas.width = idImage.width;
      idCanvas.height = idImage.height;
      const idContext = idCanvas.getContext("2d");
      if (!idContext) throw new Error("The ID image could not be processed.");
      idContext.drawImage(idImage, 0, 0);
      idImage.close();
      const idDetection = await api.detectSingleFace(idCanvas, options).withFaceLandmarks().withFaceDescriptor();
      if (!idDetection || idDetection.detection.score < 0.5) {
        throw new Error("A clear face could not be detected on the front of your ID.");
      }
      if ((idDetection.detection.box.width * idDetection.detection.box.height) / (idImage.width * idImage.height) < 0.015) {
        throw new Error("The face on your ID is too small. Upload a clearer, closer photo.");
      }

      const verificationForm = new FormData();
      verificationForm.append("email", email);
      verificationForm.append("context", context);
      verificationForm.append("identity_notice_acknowledged", "1");
      verificationForm.append("id_document", idFront, idFront.name);
      for (let index = 0; index < 5; index += 1) {
        const frame = index === 0 ? still.canvas : (await detect()).canvas;
        const blob = await new Promise<Blob | null>((resolve) => frame.toBlob(resolve, "image/jpeg", 0.88));
        if (!blob) throw new Error("A live verification frame could not be captured.");
        verificationForm.append(`live_frame_${index + 1}`, blob, `live-${index + 1}.jpg`);
        if (index < 4) await wait(250);
      }

      const response = await fetch("/api/identity/verify", { method: "POST", body: verificationForm });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Face verification did not pass.");

      const descriptor = Array.from(idDetection.descriptor);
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
      <CardHeader className="border-b bg-slate-50/80">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
            <ShieldCheck size={20} />
          </span>
          <div>
            <CardTitle className="text-base">{t("Face verification")}</CardTitle>
            <CardDescription className="mt-1">{t("Compare your ID with a live camera check, including guided head movement.")}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-5">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-950">
          <video ref={videoRef} autoPlay muted playsInline className="size-full object-cover [transform:scaleX(-1)]" aria-label={t("Live face camera preview")} />
          {!cameraReady && (
            <div className="absolute inset-0 grid place-items-center text-center text-slate-300">
              <div><VideoOff className="mx-auto mb-2" size={28} /><p className="text-sm">{t(challenge)}</p></div>
            </div>
          )}
          {cameraReady && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-12 text-center text-sm font-medium text-white">
              {t(challenge)}
            </div>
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
            <Button onClick={startCamera} disabled={!idFront || !consentAccepted || working}>
              <Camera size={17} /> {t("Start camera")}
            </Button>
          ) : (
            <>
              <Button onClick={verifyFace} disabled={working || !consentAccepted}>
                {working ? <><LoaderCircle className="animate-spin" size={17} /> {t("Verifying…")}</> : <><ShieldCheck size={17} /> {t("Start liveness check")}</>}
              </Button>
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
