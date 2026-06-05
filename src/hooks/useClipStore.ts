import { useState, useEffect, useCallback } from "react";
import { getAllClips, saveClip, deleteClip, getClip } from "../lib/db";
import type { ClipRecord } from "../types";

export function useClipStore() {
  const [clips, setClips] = useState<ClipRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const all = await getAllClips();
    setClips(all);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const save = useCallback(async (clip: Omit<ClipRecord, "id">) => {
    await saveClip(clip);
    await refresh();
  }, [refresh]);

  const remove = useCallback(async (id: number) => {
    await deleteClip(id);
    await refresh();
  }, [refresh]);

  const fetchOne = useCallback((id: number) => getClip(id), []);

  return { clips, loading, save, remove, fetchOne, refresh };
}
