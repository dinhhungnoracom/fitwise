import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createHash } from "node:crypto";
import { collection, modelPhoto, GARMENTS, savedTryOn, selectedGarment } from "../lib/catalog.ts";

test("legacy demo and malformed selections use the linen example", () => {
  for (const value of [undefined, "unknown", ["knit-dress", "linen-shirt"]]) {
    assert.equal(savedTryOn(selectedGarment(value)), "/demo/tryon-v2-linen.jpg");
  }
});

test("each garment has its own product image, saved result and chart", () => {
  const files = new Set<string>();
  for (const item of GARMENTS) {
    assert.equal(selectedGarment(item.id), item);
    assert.ok(readFileSync(new URL(`../public/thumbs/${item.id}.webp`, import.meta.url)).length > 0);
    assert.ok(item.sizeChart.some(row => row.size === "M"));
    for (const path of [item.image, savedTryOn(item)]) {
      const bytes = readFileSync(new URL("../public" + path, import.meta.url));
      assert.equal(bytes.readUInt16BE(0), 0xffd8, path);
      const content = createHash("sha256").update(bytes).digest("hex");
      assert.ok(!files.has(content), path);
      files.add(content);
    }
  }
});

test("20 garments per collection use the corresponding synthetic model", () => {
  for (const group of ["Women", "Men"]) {
    const items = GARMENTS.filter(item => collection(item) === group);
    assert.equal(items.length, 20);
    for (const item of items) {
      assert.equal(modelPhoto(item), group === "Men" ? "/demo/model-male.jpg" : "/demo/model-v2.png");
      assert.ok(item.sizeChart.every(row => !!row.hip === (item.kind === "dress")));
    }
  }
});
