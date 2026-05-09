"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { Camera, RefreshCw, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WebcamCaptureProps {
  onCapture: (blob: Blob, previewUrl: string) => void;
  capturedUrl?: string | null;
  onRetake?: () => void;
}

export function WebcamCapture({ onCapture, capturedUrl, onRetake }: WebcamCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      streamRef.current = stream;
      setStreaming(true);
    } catch {
      setError("Camera access denied. Please allow camera permission and try again.");
    }
  }, []);

  useEffect(() => {
    if (streaming && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [streaming]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStreaming(false);
  }, []);

  const capture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.scale(-1, 1);
    ctx.drawImage(video, -canvas.width, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      onCapture(blob, url);
      stopCamera();
    }, "image/jpeg", 0.92);
  }, [onCapture, stopCamera]);

  const handleRetake = () => {
    onRetake?.();
    startCamera();
  };

  if (capturedUrl) {
    return (
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-gray-100 border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={capturedUrl} alt="Live selfie" className="w-full h-full object-cover" />
        <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1">
          <CheckCircle2 className="w-4 h-4" />
        </div>
        <button
          type="button"
          onClick={handleRetake}
          className="absolute bottom-2 right-2 bg-white/90 rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 hover:bg-white transition-colors shadow"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retake
        </button>
      </div>
    );
  }

  if (streaming) {
    return (
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black">
        <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1]" muted playsInline />
        <canvas ref={canvasRef} className="hidden" />
        <button
          type="button"
          onClick={capture}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 w-14 h-14 bg-white rounded-full border-4 border-brand-500 hover:scale-105 transition-transform shadow-lg flex items-center justify-center"
          aria-label="Capture photo"
        >
          <Camera className="w-6 h-6 text-brand-600" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-full aspect-video rounded-xl bg-gray-50 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center gap-3 p-4">
      <canvas ref={canvasRef} className="hidden" />
      <Camera className="w-10 h-10 text-gray-300" />
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700">Live photo required</p>
        <p className="text-xs text-muted-foreground mt-0.5">Photo taken directly from your camera — uploads not accepted</p>
      </div>
      {error && <p className="text-destructive text-xs text-center">{error}</p>}
      <Button type="button" variant="brand" size="sm" onClick={startCamera}>
        Open Camera
      </Button>
    </div>
  );
}
