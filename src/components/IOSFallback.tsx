import { useRef, useState } from "react";
import { Upload, Video } from "lucide-react";

interface Props {
  onVideoSelected: (blob: Blob, mimeType: string, durationSec: number) => void;
}

/**
 * iOS PWA fallback: when MediaRecorder isn't available in an installed PWA,
 * fall back to a native file-capture input which hands off to the Camera app.
 * This is the most reliable path for recording on iOS.
 */
export function IOSFallback({ onVideoSelected }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);

    // Get duration by loading into a temporary video element
    const durationSec = await new Promise<number>((resolve) => {
      const vid = document.createElement("video");
      vid.preload = "metadata";
      const url = URL.createObjectURL(file);
      vid.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        resolve(isFinite(vid.duration) ? vid.duration : 0);
      };
      vid.onerror = () => { URL.revokeObjectURL(url); resolve(0); };
      vid.src = url;
    });

    setLoading(false);
    onVideoSelected(file, file.type || "video/mp4", durationSec);
  }

  return (
    <div className="flex flex-col items-center justify-center h-full px-8 gap-6 text-center bg-[#0a0f1e]">
      <div className="w-20 h-20 rounded-full bg-sky-900/30 flex items-center justify-center">
        <Video size={36} className="text-sky-400" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-white mb-2">Record with your camera</h2>
        <p className="text-slate-400 text-sm leading-relaxed">
          Tap the button below to open your camera, record a clip, then return to annotate it.
        </p>
        <p className="text-slate-500 text-xs mt-2">
          (Using native capture — the most reliable option on iPhone)
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        capture="environment"
        className="hidden"
        onChange={handleFile}
      />

      <button
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        className="flex items-center gap-3 bg-sky-500 hover:bg-sky-600 active:scale-[0.97] disabled:opacity-60 text-white font-bold px-10 py-4 rounded-2xl text-base transition-all shadow-lg shadow-sky-500/25"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            Loading…
          </span>
        ) : (
          <>
            <Upload size={20} /> Open Camera
          </>
        )}
      </button>
    </div>
  );
}
