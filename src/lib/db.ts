import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { DB } from "./types";

// File-backed store. Fine for a single Node server; swap for Postgres before scaling out
// (every read/write goes through these two functions).
const FILE = path.join(process.cwd(), "data", "db.json");

let cache: { db: DB; mtime: number } | null = null;
let queue: Promise<void> = Promise.resolve();

export function readDB(): DB {
  // first run on a fresh checkout: start from the committed catalogue snapshot
  if (!fs.existsSync(FILE)) fs.copyFileSync(path.join(process.cwd(), "data", "db.seed.json"), FILE);
  const mtime = fs.statSync(FILE).mtimeMs;
  if (!cache || cache.mtime !== mtime) {
    cache = { db: JSON.parse(fs.readFileSync(FILE, "utf8")) as DB, mtime };
  }
  return cache.db;
}

/** Serialised read-modify-write. The mutator edits the DB object in place. */
export function writeDB<T>(mutate: (db: DB) => T): Promise<T> {
  let result!: T;
  const run = queue.then(() => {
    const db = structuredClone(readDB());
    result = mutate(db);
    const tmp = FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
    fs.renameSync(tmp, FILE);
    cache = { db, mtime: fs.statSync(FILE).mtimeMs };
  });
  queue = run.catch(() => {});
  return run.then(() => result);
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
