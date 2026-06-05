import { useState } from "react";
import { Check, ChevronLeft } from "lucide-react";
import { CATEGORIES, type Category } from "../types";

interface Props {
  durationSec: number;
  onSave: (meta: { label: string; category: Category; notes: string }) => void;
  onBack: () => void;
}

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function SaveScreen({ durationSec, onSave, onBack }: Props) {
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<Category>("Form Check");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onSave({ label: label.trim() || "Untitled clip", category, notes });
  }

  return (
    <div className="flex flex-col h-full bg-[#0a0f1e] overflow-y-auto">
      {/* Header */}
      <div className="safe-top flex items-center gap-3 px-5 pt-4 pb-3 border-b border-slate-800">
        <button onClick={onBack} className="text-slate-400 hover:text-white">
          <ChevronLeft size={22} />
        </button>
        <div className="flex-1">
          <h1 className="text-base font-bold text-white">Save Clip</h1>
          <p className="text-xs text-slate-500">{fmt(durationSec)} • {new Date().toLocaleDateString()}</p>
        </div>
      </div>

      <div className="flex-1 px-5 py-5 space-y-5">
        {/* Label */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Label</label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Squat form check, Site inspection #3"
            maxLength={80}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 outline-none focus:border-sky-500 transition-colors"
          />
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Category</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                  category === cat
                    ? "bg-sky-500 text-white"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What were you checking? What did you notice?"
            rows={4}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 outline-none focus:border-sky-500 transition-colors resize-none"
          />
        </div>
      </div>

      {/* Save button */}
      <div className="px-5 pb-safe pt-3 border-t border-slate-800">
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-60 text-white font-bold py-4 rounded-2xl text-base transition-colors shadow-lg shadow-sky-500/20"
        >
          {saving ? (
            <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          ) : (
            <><Check size={20} /> Save Clip</>
          )}
        </button>
      </div>
    </div>
  );
}
