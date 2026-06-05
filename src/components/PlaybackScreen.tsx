import { useRef, useState, useEffect, useCallback } from "react";
import { Play, Pause, SkipBack, Check, X, SkipForward } from "lucide-react";

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

type PlaybackRate = 0.25 | 0.5 | 1;
const RATES: PlaybackRate[] = [0.25, 0.5, 1];
const RATE_LABELS: Record<PlaybackRate, string> = { 0.25: "¼×", 0.5: "½×", 1: "1×" };
const FRAME_STEP = 1 / 30; // assume 30fps for frame stepping

interface Props {
  blob: Blob;
  mimeType: string;
  durationSec: number;
  onKeep: () => void;
  onDiscard: () => void;
}

export function PlaybackScreen({ blob, mimeType: _mimeType, durationSec, onKeep, onDiscard }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationSec || 0);
  const [rate, setRate] = useState<PlaybackRate>(1);
  const [objectUrl] = useState(() => URL.createObjectURL(blob));

  useEffect(() => () => URL.revokeObjectURL(objectUrl), [objectUrl]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) { v.pause(); setPlaying(false); }
    else { v.play(); setPlaying(true); }
  }, [playing]);

  const seek = useCallback((sec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(sec, duration));
  }, [duration]);

  const stepFrame = useCallback((dir: 1 | -1) => {
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    setPlaying(false);
    v.currentTime = Math.max(0, Math.min(v.currentTime + dir * FRAME_STEP, duration));
  }, [duration]);

  const cycleRate = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    setRate(next);
    v.playbackRate = next;
  }, [rate]);

  return (
    <div className="flex flex-col h-full bg-black">
      {/* Video */}
      <div className="relative flex-1 flex items-center justify-center">
        <video
          ref={videoRef}
          src={objectUrl}
          playsInline
          className="max-h-full max-w-full object-contain"
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            setDuration(isFinite(v.duration) ? v.duration : durationSec);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      </div>

      {/* Controls panel */}
      <div className="bg-[#0d1528] px-5 pt-3 pb-safe space-y-3">
        {/* Scrubber */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-mono w-10 text-right">{fmt(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.033}
            value={currentTime}
            onChange={(e) => seek(parseFloat(e.target.value))}
            className="flex-1"
          />
          <span className="text-xs text-slate-400 font-mono w-10">{fmt(duration)}</span>
        </div>

        {/* Playback controls row */}
        <div className="flex items-center justify-between">
          {/* Frame back */}
          <button
            onClick={() => stepFrame(-1)}
            className="w-11 h-11 rounded-full bg-slate-800 flex items-center justify-center"
          >
            <SkipBack size={18} className="text-slate-300" />
          </button>

          {/* Play / Pause */}
          <button
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-sky-500 flex items-center justify-center shadow-lg shadow-sky-500/30 active:scale-95 transition-transform"
          >
            {playing
              ? <Pause size={28} className="text-white" />
              : <Play size={28} className="text-white ml-1" />}
          </button>

          {/* Frame forward */}
          <button
            onClick={() => stepFrame(1)}
            className="w-11 h-11 rounded-full bg-slate-800 flex items-center justify-center"
          >
            <SkipForward size={18} className="text-slate-300" />
          </button>
        </div>

        {/* Speed + action buttons */}
        <div className="flex items-center justify-between pt-1 pb-1">
          {/* Discard */}
          <button
            onClick={onDiscard}
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-red-400 transition-colors"
          >
            <X size={16} /> Discard
          </button>

          {/* Speed */}
          <button
            onClick={cycleRate}
            className="px-4 py-1.5 rounded-full bg-slate-700 text-sm font-bold text-white"
          >
            {RATE_LABELS[rate]}
          </button>

          {/* Keep */}
          <button
            onClick={onKeep}
            className="flex items-center gap-1.5 text-sm text-sky-400 font-semibold hover:text-sky-300 transition-colors"
          >
            <Check size={16} /> Keep &amp; Save
          </button>
        </div>
      </div>
    </div>
  );
}
