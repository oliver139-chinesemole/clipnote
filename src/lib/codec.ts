/**
 * Detect the best supported MIME type for MediaRecorder.
 *
 * Priority:
 *   1. video/mp4 (native on iOS Safari 14.3+, best for sharing)
 *   2. video/webm;codecs=vp9  (Chrome/Android, best quality)
 *   3. video/webm;codecs=vp8
 *   4. video/webm              (legacy fallback)
 *
 * Returns "" if nothing is explicitly supported (let the browser decide).
 */
export function getSupportedMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";

  const candidates = [
    "video/mp4;codecs=h264,aac",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];

  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return "";
}

/** Get a file extension for a mime type, e.g. "video/mp4" → "mp4" */
export function extForMime(mime: string): string {
  if (mime.startsWith("video/mp4")) return "mp4";
  return "webm";
}
