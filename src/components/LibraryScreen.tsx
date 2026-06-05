import { useEffect, useState } from "react";
import { Camera, Trash2, Play, Download, Search } from "lucide-react";
import type { ClipRecord, AppScreen } from "../types";
import { getAllClips, deleteClip } from "../lib/db";
import { extForMime } from "../lib/codec";

interface Props {
  onNavigate: (screen: AppScreen) => void;
}

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function CategoryPill({ cat }: { cat: string }) {
  const colors: Record<string, string> = {
    "Form Check": "bg-sky-900/60 text-sky-300",
    "Field Note": "bg-amber-900/60 text-amber-300",
    Training: "bg-green-900/60 text-green-300",
    Technique: "bg-purple-900/60 text-purple-300",
    Inspection: "bg-orange-900/60 text-orange-300",
    Other: "bg-slate-700 text-slate-300",
  };
  return (
    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${colors[cat] ?? colors.Other}`}>
      {cat}
    </span>
  );
}

export function LibraryScreen({ onNavigate }: Props) {
  const [clips, setClips] = useState<ClipRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  useEffect(() => {
    getAllClips().then((all) => { setClips(all); setLoading(false); });
  }, []);

  const filtered = query.trim()
    ? clips.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.category.toLowerCase().includes(query.toLowerCase()) ||
          c.notes.toLowerCase().includes(query.toLowerCase())
      )
    : clips;

  async function handleDelete(id: number) {
    await deleteClip(id);
    setClips((prev) => prev.filter((c) => c.id !== id));
    setConfirmDelete(null);
  }

  function handleDownload(clip: ClipRecord) {
    const url = URL.createObjectURL(clip.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${clip.label.replace(/\s+/g, "_") || "clip"}.${extForMime(clip.mimeType)}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col h-full bg-[#0a0f1e]">
      {/* Header */}
      <div className="safe-top px-5 pt-4 pb-3 border-b border-slate-800">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-black text-white">Library</h1>
          <button
            onClick={() => onNavigate({ id: "camera" })}
            className="flex items-center gap-1.5 bg-sky-500 text-white text-sm font-semibold px-4 py-2 rounded-xl"
          >
            <Camera size={16} /> Record
          </button>
        </div>
        {/* Search */}
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clips…"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {/* Clip list */}
      <div className="flex-1 overflow-y-auto pb-safe">
        {loading && (
          <div className="flex items-center justify-center h-32">
            <div className="w-8 h-8 rounded-full border-2 border-sky-500/30 border-t-sky-500 animate-spin" />
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 gap-4 text-center px-8">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center">
              <Camera size={28} className="text-slate-600" />
            </div>
            <div>
              <p className="text-white font-semibold">
                {query ? "No clips match" : "No clips yet"}
              </p>
              <p className="text-slate-500 text-sm mt-1">
                {query ? "Try a different search." : "Record your first clip to get started."}
              </p>
            </div>
          </div>
        )}

        {filtered.map((clip) => (
          <div key={clip.id} className="border-b border-slate-800 px-5 py-4">
            <div className="flex items-start gap-3">
              {/* Thumbnail placeholder */}
              <div
                className="w-16 h-12 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 cursor-pointer"
                onClick={() => clip.id != null && onNavigate({ id: "clip-detail", clipId: clip.id })}
              >
                <Play size={18} className="text-sky-400 ml-0.5" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-sm text-white truncate">{clip.label}</span>
                  <CategoryPill cat={clip.category} />
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {clip.date} · {fmt(clip.durationSec)}
                </p>
                {clip.notes && (
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{clip.notes}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => handleDownload(clip)} className="text-slate-500 hover:text-sky-400 transition-colors">
                  <Download size={18} />
                </button>
                <button
                  onClick={() => setConfirmDelete(clip.id ?? null)}
                  className="text-slate-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delete confirm overlay */}
      {confirmDelete !== null && (
        <div className="absolute inset-0 bg-black/70 flex items-end z-50">
          <div className="w-full bg-[#0d1528] rounded-t-3xl p-6 space-y-4">
            <p className="text-white font-semibold text-center">Delete this clip?</p>
            <p className="text-slate-400 text-sm text-center">This action cannot be undone.</p>
            <button
              onClick={() => handleDelete(confirmDelete)}
              className="w-full py-3 rounded-2xl bg-red-500 text-white font-bold"
            >
              Delete
            </button>
            <button
              onClick={() => setConfirmDelete(null)}
              className="w-full py-3 rounded-2xl bg-slate-700 text-white font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
