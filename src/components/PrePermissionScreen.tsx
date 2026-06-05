import { Camera, Mic } from "lucide-react";

interface Props {
  onAllow: () => void;
}

export function PrePermissionScreen({ onAllow }: Props) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-8 gap-8 text-center bg-[#0a0f1e]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-24 h-24 rounded-full bg-sky-900/30 flex items-center justify-center">
          <Camera size={44} className="text-sky-400" />
        </div>
        <h1 className="text-3xl font-black text-white">ClipNote</h1>
        <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
          Record and annotate video clips for form checks, field notes, and coaching.
        </p>
      </div>

      <div className="w-full max-w-xs bg-slate-800/60 rounded-2xl p-5 text-left space-y-3">
        <p className="text-xs text-slate-500 uppercase font-semibold tracking-wide">
          This app needs access to
        </p>
        <div className="flex items-center gap-3">
          <Camera size={18} className="text-sky-400 shrink-0" />
          <span className="text-sm text-slate-300">
            <strong className="text-white">Camera</strong> — to record your clips
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Mic size={18} className="text-sky-400 shrink-0" />
          <span className="text-sm text-slate-300">
            <strong className="text-white">Microphone</strong> — to include audio in recordings
          </span>
        </div>
        <p className="text-xs text-slate-500 pt-1">
          Video is saved only on your device. Nothing is uploaded.
        </p>
      </div>

      <button
        onClick={onAllow}
        className="w-full max-w-xs bg-sky-500 hover:bg-sky-600 active:scale-[0.97] text-white font-bold py-4 rounded-2xl text-base transition-all shadow-lg shadow-sky-500/25"
      >
        Allow Camera &amp; Mic
      </button>
    </div>
  );
}
