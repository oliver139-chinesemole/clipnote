import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { ClipRecord } from "../types";

interface ClipNoteDB extends DBSchema {
  clips: {
    key: number;
    value: ClipRecord;
    indexes: { "by-date": number };
  };
}

let _db: IDBPDatabase<ClipNoteDB> | null = null;

async function getDB() {
  if (!_db) {
    _db = await openDB<ClipNoteDB>("clipnote", 1, {
      upgrade(db) {
        const store = db.createObjectStore("clips", { keyPath: "id", autoIncrement: true });
        store.createIndex("by-date", "createdAt");
      },
    });
  }
  return _db;
}

export async function saveClip(clip: Omit<ClipRecord, "id">): Promise<number> {
  const db = await getDB();
  return db.add("clips", clip as ClipRecord);
}

export async function getAllClips(): Promise<ClipRecord[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex("clips", "by-date");
  return all.reverse(); // newest first
}

export async function getClip(id: number): Promise<ClipRecord | undefined> {
  const db = await getDB();
  return db.get("clips", id);
}

export async function deleteClip(id: number): Promise<void> {
  const db = await getDB();
  return db.delete("clips", id);
}
