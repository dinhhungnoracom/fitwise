import { createHash, randomUUID } from "node:crypto";

/**
 * Server-side memory for two jobs:
 *
 *  1. de-duplicating try-ons, so a double click or a re-render never spends a
 *     second credit on the same (photo, garment) pair;
 *  2. remembering an upload id per garment, since uploading is free but we do
 *     not want to re-upload on every request.
 *
 * Both are best-effort: a cold start empties them and the worst case is one
 * extra free upload. Nothing a shopper's privacy depends on is stored here —
 * only opaque Clothsy ids and public result URLs.
 */

type Entry = { value: string; expiresAt: number };

const uploads = new Map<string, Entry>();
const results = new Map<string, { id: string; status: string; resultUrl: string | null; expiresAt: number }>();
const inflight = new Map<string, Promise<string>>();
/** try-on id → the cache key it belongs to, so a poll can refresh the entry. */
const idIndex = new Map<string, string>();
const attemptKeys = new Map<string, string>();

const DAY = 24 * 60 * 60 * 1000;

function sweep() {
  const now = Date.now();
  for (const [key, entry] of uploads) if (entry.expiresAt < now) uploads.delete(key);
  for (const [key, entry] of results) if (entry.expiresAt < now) results.delete(key);
}

export function cacheKey(parts: Array<string | number>): string {
  return createHash("sha256").update(parts.join("|")).digest("hex").slice(0, 32);
}

export function getUpload(key: string): string | undefined {
  sweep();
  const entry = uploads.get(key);
  if (!entry || entry.expiresAt < Date.now()) return undefined;
  return entry.value;
}

export function setUpload(key: string, value: string) {
  uploads.set(key, { value, expiresAt: Date.now() + DAY });
}

export function getResult(key: string) {
  sweep();
  return results.get(key);
}

export function setResult(key: string, value: { id: string; status: string; resultUrl: string | null }) {
  results.set(key, { ...value, expiresAt: Date.now() + DAY });
  idIndex.set(value.id, key);
}

export function clearFailedResult(id: string) {
  const key = idIndex.get(id);
  if (!key) return;
  if (results.get(key)?.id === id) results.delete(key);
  attemptKeys.delete(key);
  idIndex.delete(id);
}

/** Keep this key after a transport error; a retry must not create a second paid job. */
export function attemptKey(key: string): string {
  const existing = attemptKeys.get(key);
  if (existing) return existing;
  const fresh = randomUUID();
  attemptKeys.set(key, fresh);
  return fresh;
}

export function linkId(id: string, key: string) {
  idIndex.set(id, key);
}

export function keyForId(id: string): string | undefined {
  return idIndex.get(id);
}

/** Runs `factory` once per key, even if several requests arrive together. */
export async function once(key: string, factory: () => Promise<string>): Promise<string> {
  const running = inflight.get(key);
  if (running) return running;

  const promise = factory().finally(() => inflight.delete(key));
  inflight.set(key, promise);
  return promise;
}
