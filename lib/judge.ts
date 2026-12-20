import { createHmac, timingSafeEqual } from "node:crypto";

// One production smoke test plus twelve shared judging attempts.
export const LIMIT = 13;
export const CLOSING = Date.parse("2027-01-09T00:00:00Z");
export const PREFIX = "fitwise/hackthefashion-26/attempt-";

export function matches(value: unknown, expected: string) {
  if (typeof value !== "string" || expected.length < 20) return false;
  const input = Buffer.from(value);
  const secret = Buffer.from(expected);
  return input.length === secret.length && timingSafeEqual(input, secret);
}

export function pollTicket(job: string, secret: string) {
  return createHmac("sha256", secret).update("fitwise-judge:" + job).digest("base64url");
}

// The list is only a hint. The store must atomically reject a second write
// to the same pathname. Never refund on timeout: the API may have accepted it.
export async function reserve(occupied: Set<string>, writeOnce: (path: string) => Promise<void>) {
  for (let index = 1; index <= LIMIT; index++) {
    const path = PREFIX + index;
    if (occupied.has(path)) continue;
    await writeOnce(path);
    return index;
  }
  return null;
}
