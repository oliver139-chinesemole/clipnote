import { useState, useCallback } from "react";
import type { AppScreen, Category } from "./types";
import { PrePermissionScreen } from "./components/PrePermissionScreen";
import { ErrorScreen } from "./components/ErrorScreen";
import { CameraScreen } from "./components/CameraScreen";
import { IOSFallback } from "./components/IOSFallback";
import { PlaybackScreen } from "./components/PlaybackScreen";
import { SaveScreen } from "./components/SaveScreen";
import { LibraryScreen } from "./components/LibraryScreen";
import { ClipDetailScreen } from "./components/ClipDetailScreen";
import { saveClip } from "./lib/db";

// Detect iOS to decide whether to use the live camera or the native file-input fallback.
// We use the live MediaRecorder path wherever possible; fall back to native capture
// when inside an installed iOS PWA (window.navigator.standalone) or when MediaRecorder
// is simply not available (some older iOS WebViews).
function shouldUseIOSFallback(): boolean {
  const isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !("MSStream" in window);
  if (!isIOS) return false;
  const isInstalledPWA = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const noMediaRecorder = typeof MediaRecorder === "undefined";
  return isInstalledPWA || noMediaRecorder;
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>({ id: "pre-permission" });

  // Saved blob state — held in memory between playback → save screens
  const [pendingBlob, setPendingBlob] = useState<Blob | null>(null);
  const [pendingMime, setPendingMime] = useState("");
  const [pendingDuration, setPendingDuration] = useState(0);

  const navigate = useCallback((s: AppScreen) => setScreen(s), []);

  // Called when a recording (or iOS file pick) is complete
  function onRecordingDone(blob: Blob, mimeType: string, durationSec: number) {
    setPendingBlob(blob);
    setPendingMime(mimeType);
    setPendingDuration(durationSec);
    setScreen({ id: "playback", blob, mimeType, durationSec });
  }

  // Called when the user taps "Keep & Save" in playback
  function onKeepClip() {
    if (!pendingBlob) return;
    setScreen({ id: "save", blob: pendingBlob, mimeType: pendingMime, durationSec: pendingDuration });
  }

  // Called when the user fills in metadata and saves
  async function onSaveClip(meta: { label: string; category: Category; notes: string }) {
    if (!pendingBlob) return;
    await saveClip({
      label: meta.label,
      category: meta.category,
      notes: meta.notes,
      date: new Date().toLocaleDateString("en-CA"), // YYYY-MM-DD
      durationSec: pendingDuration,
      mimeType: pendingMime,
      blob: pendingBlob,
      createdAt: Date.now(),
    });
    setPendingBlob(null);
    setScreen({ id: "library" });
  }

  // Pre-permission screen → request camera access
  function onRequestPermission() {
    if (shouldUseIOSFallback()) {
      setScreen({ id: "camera" }); // will render IOSFallback inside CameraScreen path
    } else {
      setScreen({ id: "camera" });
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────

  if (screen.id === "pre-permission") {
    return <PrePermissionScreen onAllow={onRequestPermission} />;
  }

  if (screen.id === "error") {
    return (
      <ErrorScreen
        reason={screen.reason}
        message={screen.message}
        onRetry={() => setScreen({ id: "pre-permission" })}
      />
    );
  }

  if (screen.id === "camera" || screen.id === "recording") {
    // Use iOS fallback path if necessary
    if (shouldUseIOSFallback()) {
      return <IOSFallback onVideoSelected={onRecordingDone} />;
    }
    return (
      <CameraScreen
        onNavigate={navigate}
        onRecordingDone={onRecordingDone}
      />
    );
  }

  if (screen.id === "playback") {
    return (
      <PlaybackScreen
        blob={screen.blob}
        mimeType={screen.mimeType}
        durationSec={screen.durationSec}
        onKeep={onKeepClip}
        onDiscard={() => setScreen({ id: "camera" })}
      />
    );
  }

  if (screen.id === "save") {
    return (
      <SaveScreen
        durationSec={screen.durationSec}
        onSave={onSaveClip}
        onBack={() =>
          setScreen({ id: "playback", blob: screen.blob, mimeType: screen.mimeType, durationSec: screen.durationSec })
        }
      />
    );
  }

  if (screen.id === "library") {
    return <LibraryScreen onNavigate={navigate} />;
  }

  if (screen.id === "clip-detail") {
    return <ClipDetailScreen clipId={screen.clipId} onNavigate={navigate} />;
  }

  return null;
}
