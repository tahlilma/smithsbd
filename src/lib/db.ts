import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { DB } from "./types";

/*
 * File-backed store. Every read and write in the app goes through readDB() / writeDB().
 *
 * SHOWCASE=true (e.g. a demo on Vercel, whose filesystem is read-only): the site is served from the bundled
 * snapshot in data/db.seed.json, held in memory, and nothing is ever written. Forms, checkout and admin
 * saves answer with a "showcase" notice instead. The same read-only fallback kicks in automatically if the
 * data folder turns out not to be writable.
 */

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "db.json");
const SEED = path.join(DATA_DIR, "db.seed.json");

export const SHOWCASE = process.env.SHOWCASE === "true";

export class StorageError extends Error {}
export const SHOWCASE_MESSAGE = "This is a showcase site — nothing is saved. Call +880 1601-110853 or WhatsApp us and we’ll take it from there.";

let cache: { db: DB; mtime: number } | null = null;
let readOnly = SHOWCASE;
let queue: Promise<void> = Promise.resolve();

export const isReadOnly = () => readOnly;

export function readDB(): DB {
  if (!readOnly && !fs.existsSync(FILE)) {
    try {
      // first run on a fresh checkout: start from the committed catalogue snapshot
      fs.copyFileSync(SEED, FILE);
    } catch {
      readOnly = true; // read-only filesystem: serve the snapshot instead of crashing
    }
  }
  if (readOnly) {
    cache ??= { db: JSON.parse(fs.readFileSync(SEED, "utf8")) as DB, mtime: 0 };
    return cache.db;
  }
  const mtime = fs.statSync(FILE).mtimeMs;
  if (!cache || cache.mtime !== mtime) cache = { db: JSON.parse(fs.readFileSync(FILE, "utf8")) as DB, mtime };
  return cache.db;
}

/** Serialised read-modify-write. The mutator edits the DB object in place. Throws StorageError in showcase / read-only mode. */
export function writeDB<T>(mutate: (db: DB) => T): Promise<T> {
  let result!: T;
  const run = queue.then(() => {
    readDB();
    if (readOnly) throw new StorageError(SHOWCASE_MESSAGE);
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
