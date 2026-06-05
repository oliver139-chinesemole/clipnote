import { Camera, MicOff, WifiOff, RefreshCw } from "lucide-react";

interface Props {
  reason: "denied" | "no-camera" | "unsupported" | "unknown";
  message?: string;
  onRetry: () => void;
}

const MESSAGES = {
  denied: {
    icon: MicOff,
    title: "Camera access denied",
    body: "ClipNote needs camera and microphone permission to record clips. Open your browser settings, allow camera access for this site, then tap Retry.",
  },
  "no-camera": {
    icon: Camera,
    title: "No camera found",
    body: "This device doesn't seem to have an accessible camera. If you're on a desktop, connect a webcam and try again.",
  },
  unsupported: {
    icon: WifiOff,
    title: "Camera not supported",
    body: "Your browser doesn't support camera recording. Try opening this app in Safari (iOS) or Chrome (Android).",
  },
  unknown: {
    icon: WifiOff,
    title: "Something went wrong",
    body: "An unexpected error occurred while accessing your camera.",
  },
};

export function ErrorScreen({ reason, message, onRetry }: Props) {
  const { icon: Icon, title, body } = MESSAGES[reason] ?? MESSAGES.unknown;
  return (
    <div className="flex flex-col items-center justify-center h-full px-8 gap-6 text-center bg-[#0a0f1e]">
      <div className="w-20 h-20 rounded-full bg-red-900/30 flex items-center justify-center">
        <Icon size={36} className="text-red-400" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-white mb-2">{title}</h2>
        <p className="text-slate-400 text-sm leading-relaxed">{body}</p>
        {message && <p className="text-slate-500 text-xs mt-2 font-mono">{message}</p>}
      </div>
      <button
        onClick={onRetry}
        className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 active:bg-sky-700 text-white font-semibold px-8 py-3 rounded-2xl transition-colors"
      >
        <RefreshCw size={18} /> Retry
      </button>
    </div>
  );
}
