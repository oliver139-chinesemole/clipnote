/**
 * uploadVideo — stub for wiring up a backend later.
 *
 * Replace this function's body to POST the clip to your server / S3 / etc.
 * The rest of the app calls this and awaits it; it must not throw on failure
 * (log and rethrow, or return { ok: false, error }).
 */
export async function uploadVideo(
  _blob: Blob,
  _meta: { label: string; category: string; notes: string; date: string }
): Promise<void> {
  // TODO: implement upload
  // Example:
  //   const fd = new FormData();
  //   fd.append("video", _blob, `clip.${extForMime(_blob.type)}`);
  //   fd.append("meta", JSON.stringify(_meta));
  //   await fetch("/api/upload", { method: "POST", body: fd });
  console.log("[uploadVideo] stub — not yet wired up");
}
