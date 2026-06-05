export type CameraFacing = "user" | "environment";

export type AppScreen =
  | { id: "pre-permission" }
  | { id: "requesting" }
  | { id: "error"; reason: "denied" | "no-camera" | "unsupported" | "unknown"; message?: string }
  | { id: "camera" }
  | { id: "recording" }
  | { id: "playback"; blob: Blob; mimeType: string; durationSec: number }
  | { id: "save"; blob: Blob; mimeType: string; durationSec: number }
  | { id: "library" }
  | { id: "clip-detail"; clipId: number };

export const CATEGORIES = [
  "Form Check",
  "Field Note",
  "Training",
  "Technique",
  "Inspection",
  "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface ClipRecord {
  id?: number;
  label: string;
  category: Category;
  notes: string;
  date: string;          // ISO date string
  durationSec: number;
  mimeType: string;
  blob: Blob;
  createdAt: number;     // timestamp ms
}
