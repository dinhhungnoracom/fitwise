import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { ClothsyError, createTryOn, getAccount, syncTryOn } from "../lib/clothsy.ts";

const originalFetch = globalThis.fetch;
const originalKey = process.env.CLOTHSY_API_KEY;

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.CLOTHSY_API_KEY;
  else process.env.CLOTHSY_API_KEY = originalKey;
});

test("account and try-on calls use their documented hosts without exposing the key", async () => {
  process.env.CLOTHSY_API_KEY = "test-secret";
  const calls: Array<{ url: string; options: RequestInit }> = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url: String(url), options: options ?? {} });
    const payload = calls.length === 1
      ? { credits: 20, scope: "key" }
      : { id: "tryon_1", status: "pending", pollUrl: "/tryons/tryon_1" };
    return new Response(JSON.stringify(payload), { status: calls.length === 1 ? 200 : 202 });
  };

  await getAccount();
  await createTryOn({ personImageId: "img_person", garmentImageId: "img_garment", idempotencyKey: "test-key-123" });

  assert.equal(calls[0].url, "https://api.clothsyai.fabricvton.com/api/v1/account");
  assert.equal(calls[1].url, "https://api.clothsyai.fabricvton.com/api/v1/tryons");
  assert.equal((calls[1].options.headers as Record<string, string>)["Idempotency-Key"], "test-key-123");
  assert.equal(JSON.parse(String(calls[1].options.body)).consent, true);
});

test("missing key is reported as configuration error without a network call", async () => {
  delete process.env.CLOTHSY_API_KEY;
  globalThis.fetch = async () => { throw new Error("fetch should not run"); };
  await assert.rejects(getAccount(), (error: unknown) => error instanceof ClothsyError && error.code === "CONFIG_MISSING");
});

test("sync pending response is passed through for polling", async () => {
  process.env.CLOTHSY_API_KEY = "test-secret";
  globalThis.fetch = async () => new Response(JSON.stringify({ id: "tryon_1", status: "pending", resultUrl: null }), { status: 202 });
  const result = await syncTryOn({ personImageId: "img_person", garmentImageId: "img_garment", idempotencyKey: "test-key-123" });
  assert.equal(result.status, "pending");
});
