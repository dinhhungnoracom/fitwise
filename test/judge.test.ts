import test from "node:test";
import assert from "node:assert/strict";
import { CLOSING, LIMIT, matches, pollTicket, PREFIX, reserve } from "../lib/judge.ts";

test("judging ends at the revised January 29 23:45 UTC deadline and a ticket is scoped to one job", () => {
  assert.equal(new Date(CLOSING).toISOString(), "2027-01-29T23:45:00.000Z");
  const code = "0123456789abcdefghij";
  assert.ok(matches(code, code));
  for (const bad of ["", null, {}, "x".repeat(20)]) assert.ok(!matches(bad, code));
  assert.ok(!matches(pollTicket("a", code), pollTicket("b", code)));
});

test("a single test run leaves twelve shared slots and no further calls", async () => {
  const slots = new Set<string>();
  const claim = () => reserve(new Set(slots), async path => {
    assert.ok(!slots.has(path));
    slots.add(path);
  });
  assert.equal(await claim(), 1);
  for (let i=0; i<12; i++) assert.equal(await claim(), i+2);
  assert.equal(await claim(), null);
  assert.equal(slots.size, LIMIT);
});

test("a concurrent reservation conflict or unavailable storage fails closed", async () => {
  const slots = new Set<string>();
  const claim = () => reserve(new Set<string>(), async path => {
    if (slots.has(path)) throw new Error("conflict");
    slots.add(path);
  });
  const results = await Promise.allSettled([claim(),claim()]);
  assert.equal(results.filter(r => r.status === "fulfilled").length, 1);
  assert.ok(slots.has(PREFIX + "1"));
  await assert.rejects(reserve(slots, async () => { throw new Error("offline"); }));
});
