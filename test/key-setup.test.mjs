import assert from "node:assert/strict";
import { mkdtemp, readFile, stat, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { saveKey } from "../scripts/key-setup.mjs";

test("local key save preserves other settings and restricts file permissions", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "fitwise-key-test-"));
  const destination = path.join(directory, ".env.local");
  try {
    await writeFile(destination, "CLOTHSY_TRYON_BASE=https://example.test/api/v1\nCLOTHSY_API_KEY=old-test-key-123456\n");
    await saveKey("clothsy_test_new_123456", destination);
    const content = await readFile(destination, "utf8");
    assert.match(content, /CLOTHSY_TRYON_BASE=https:\/\/example\.test\/api\/v1/);
    assert.match(content, /^CLOTHSY_API_KEY=clothsy_test_new_123456$/m);
    assert.equal(content.includes("old-test-key"), false);
    assert.equal((await stat(destination)).mode & 0o777, 0o600);
    await assert.rejects(saveKey("bad\nkey", destination));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
