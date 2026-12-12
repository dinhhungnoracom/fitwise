import assert from "node:assert/strict";
import { test } from "node:test";

import { attemptKey, clearFailedResult, getResult, setResult } from "../lib/cache.ts";

test("failed try-on clears its pair and rotates the next idempotency key", () => {
  const pair = "test-failed-pair";
  const firstKey = attemptKey(pair);
  assert.equal(attemptKey(pair), firstKey);

  setResult(pair, { id: "tryon_failed_1", status: "pending", resultUrl: null });
  clearFailedResult("tryon_failed_1");

  assert.equal(getResult(pair), undefined);
  assert.notEqual(attemptKey(pair), firstKey);
});
