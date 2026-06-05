import { useEffect, useState, useRef, useCallback } from "react";
import { ChevronLeft, Play, Pause, SkipBack, SkipForward, Download, Trash2 } from "lucide-react";
import type { ClipRecord, AppScreen } from "../types";
import { getClip, deleteClip } from "../lib/db";
import { extForMime } from "../lib/codec";

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

type PlaybackRate = 0.25 | 0.5 | 1;
const RATES: PlaybackRate[] = [0.25, 0.5, 1];
const RATE_LABELS: Record<PlaybackRate, string> = { 0.25: "¼×", 0.5: "½×", 1: "1×" };

interface Props {
  clipId: number;
  onNavigate: (screen: AppScreen) => void;
}

export function ClipDetailScreen({ clipId, onNavigate }: Props) {
  const [clip, setClip] = useState<ClipRecord | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState<PlaybackRate>(1);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    getClip(clipId).then((c) => {
      if (c) {
        setClip(c);
        setDuration(c.durationSec);
        const url = URL.createObjectURL(c.blob);
        setObjectUrl(url);
      }
    });
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [clipId]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) { v.pause(); } else { v.play(); }
  }, [playing]);

  const stepFrame = useCallback((dir: 1 | -1) => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = Math.max(0, Math.min(v.currentTime + dir / 30, duration));
  }, [duration]);

  const cycleRate = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    setRate(next);
    v.playbackRate = next;
  }, [rate]);

  function handleDownload() {
    if (!clip || !objectUrl) return;
    const a = document.createElement("a");
    a.href = objectUrl;
    a.download = `${clip.label.replace(/\s+/g, "_")}.${extForMime(clip.mimeType)}`;
    a.click();
  }

  async function handleDelete() {
    await deleteClip(clipId);
    onNavigate({ id: "library" });
  }

  if (!clip || !objectUrl) {
    return (
      <div className="flex items-center justify-center h-full bg-[#0a0f1e]">
        <div className="w-8 h-8 rounded-full border-2 border-sky-500/30 border-t-sky-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-black">
      {/* Video */}
      <div className="relative flex-1 flex items-center justify-center">
        <video
          ref={videoRef}
          src={objectUrl}
          playsInline
          className="max-h-full max-w-full object-contain"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || clip.durationSec)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        {/* Header overlay */}
        <div className="absolute top-0 left-0 right-0 safe-top flex items-center justify-between px-4 pt-2 pb-2 bg-gradient-to-b from-black/60 to-transparent">
          <button onClick={() => onNavigate({ id: "library" })} className="text-white">
            <ChevronLeft size={26} />
          </button>
          <div className="flex gap-3">
            <button onClick={handleDownload} className="text-white/80 hover:text-white">
              <Download size={20} />
            </button>
            <button onClick={() => setConfirmDelete(true)} className="text-white/80 hover:text-red-400">
              <Trash2 size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-[#0d1528] px-5 pt-3 pb-safe">
        {/* Clip metadata */}
        <div className="mb-3">
          <p className="text-white font-bold text-sm">{clip.label}</p>
          <p className="text-slate-400 text-xs">{clip.category} · {clip.date} · {fmt(clip.durationSec)}</p>
          {clip.notes && <p className="text-slate-300 text-xs mt-1 leading-relaxed">{clip.notes}</p>}
        </div>

        {/* Scrubber */}
        <div className="flex items-center gap-3 mb-3">
          <span className="text-xs text-slate-400 font-mono w-10 text-right">{fmt(currentTime)}</span>
          <input
            type="range" min={0} max={duration || 1} step={0.033} value={currentTime}
            onChange={(e) => { if (videoRef.current) videoRef.current.currentTime = parseFloat(e.target.value); }}
            className="flex-1"
          />
          <span className="text-xs text-slate-400 font-mono w-10">{fmt(duration)}</span>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-between">
          <button onClick={() => stepFrame(-1)} className="w-11 h-11 rounded-full bg-slate-800 flex items-center justify-center">
            <SkipBack size={18} className="text-slate-300" />
          </button>
          <button
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-sky-500 flex items-center justify-center shadow-lg shadow-sky-500/30 active:scale-95 transition-transform"
          >
            {playing ? <Pause size={28} className="text-white" /> : <Play size={28} className="text-white ml-1" />}
          </button>
          <button onClick={() => stepFrame(1)} className="w-11 h-11 rounded-full bg-slate-800 flex items-center justify-center">
            <SkipForward size={18} className="text-slate-300" />
          </button>
        </div>

        <div className="flex justify-center mt-2 pb-1">
          <button onClick={cycleRate} className="px-5 py-1.5 rounded-full bg-slate-700 text-sm font-bold text-white">
            {RATE_LABELS[rate]}
          </button>
        </div>
      </div>

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="absolute inset-0 bg-black/70 flex items-end z-50">
          <div className="w-full bg-[#0d1528] rounded-t-3xl p-6 space-y-3">
            <p className="text-white font-semibold text-center">Delete "{clip.label}"?</p>
            <button onClick={handleDelete} className="w-full py-3 rounded-2xl bg-red-500 text-white font-bold">Delete</button>
            <button onClick={() => setConfirmDelete(false)} className="w-full py-3 rounded-2xl bg-slate-700 text-white font-semibold">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
