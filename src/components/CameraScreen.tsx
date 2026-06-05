"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { FlipHorizontal, Library } from "lucide-react";
import { useCamera } from "../hooks/useCamera";
import { useRecorder } from "../hooks/useRecorder";
import type { AppScreen } from "../types";

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface Props {
  onNavigate: (screen: AppScreen) => void;
  onRecordingDone: (blob: Blob, mimeType: string, durationSec: number) => void;
}

export function CameraScreen({ onNavigate, onRecordingDone }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { status, facing, streamRef, startCamera, stopCamera, flipCamera } = useCamera();
  const { isRecording, elapsedSec, startRecording, stopRecording } = useRecorder();

  // Track the current recording promise so stopRecording can resolve it
  const recordingPromiseRef = useRef<Promise<{ blob: Blob; mimeType: string; durationSec: number }> | null>(null);

  // Start camera on mount
  useEffect(() => {
    startCamera("environment").then((stream) => {
      if (stream && videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    });
    return () => stopCamera();
  }, []);

  // Re-attach stream to video when it changes (after flip)
  useEffect(() => {
    if (streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [facing]);

  const handleFlip = useCallback(async () => {
    if (isRecording) return; // don't flip while recording
    const stream = await flipCamera();
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [flipCamera, isRecording]);

  const handleRecordToggle = useCallback(async () => {
    if (!streamRef.current) return;

    if (!isRecording) {
      recordingPromiseRef.current = startRecording(streamRef.current);
    } else {
      stopRecording();
      if (recordingPromiseRef.current) {
        const result = await recordingPromiseRef.current;
        recordingPromiseRef.current = null;
        onRecordingDone(result.blob, result.mimeType, result.durationSec);
      }
    }
  }, [isRecording, startRecording, stopRecording, streamRef, onRecordingDone]);

  const [loadError, setLoadError] = useState(false);

  return (
    <div className="relative h-full w-full bg-black no-select">
      {/* Live preview */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
        onError={() => setLoadError(true)}
      />

      {/* Status overlay while requesting */}
      {status === "requesting" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
          <div className="w-10 h-10 rounded-full border-2 border-sky-500/30 border-t-sky-500 animate-spin" />
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
          <p className="text-red-400 text-sm px-6 text-center">
            Could not load camera preview. Try reloading.
          </p>
        </div>
      )}

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 safe-top flex items-center justify-between px-5 pt-3 pb-2">
        {/* Recording indicator */}
        {isRecording ? (
          <div className="flex items-center gap-2 bg-black/50 rounded-full px-3 py-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-white text-sm font-mono font-semibold">
              {formatTime(elapsedSec)}
            </span>
          </div>
        ) : (
          <div className="w-20" /> // spacer
        )}

        {/* Library shortcut */}
        <button
          onClick={() => onNavigate({ id: "library" })}
          className="w-10 h-10 rounded-full bg-black/40 flex items-center justify-center"
        >
          <Library size={20} className="text-white" />
        </button>
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 pb-safe flex items-center justify-around px-10 py-6">
        {/* Flip camera */}
        <button
          onClick={handleFlip}
          disabled={isRecording}
          className="w-12 h-12 rounded-full bg-black/40 flex items-center justify-center disabled:opacity-30 transition-opacity"
        >
          <FlipHorizontal size={22} className="text-white" />
        </button>

        {/* Record / Stop */}
        <button
          onClick={handleRecordToggle}
          className="w-20 h-20 rounded-full flex items-center justify-center transition-transform active:scale-90"
          style={{ background: isRecording ? "transparent" : "transparent" }}
        >
          {isRecording ? (
            <div className="w-20 h-20 rounded-full border-4 border-red-500 flex items-center justify-center">
              <div className="w-7 h-7 rounded-md bg-red-500" />
            </div>
          ) : (
            <div className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-white" />
            </div>
          )}
        </button>

        {/* Spacer matching flip button */}
        <div className="w-12 h-12" />
      </div>

      {/* Mirror indicator for front cam */}
      {facing === "user" && !isRecording && (
        <div className="absolute top-20 left-0 right-0 flex justify-center">
          <span className="text-xs text-white/40 bg-black/30 px-2 py-0.5 rounded-full">
            Front camera
          </span>
        </div>
      )}
    </div>
  );
}
