import test from "node:test";
import assert from "node:assert/strict";

import { estimateChestCm, verdictFor, type Garment } from "../lib/sizing.ts";

const shirt: Garment = {
  id: "linen-shirt",
  title: "Linen camp shirt",
  brand: "Marlow",
  kind: "shirt",
  fit: "regular",
  ease: { min: 10, max: 16 },
  price: 89,
  currency: "USD",
  image: "/garments/linen-shirt.jpg",
  colour: "Salt white",
  sizeChart: [
    { size: "XS", chest: 94, waist: 88, length: 71 },
    { size: "S", chest: 99, waist: 93, length: 72 },
    { size: "M", chest: 104, waist: 98, length: 73 },
    { size: "L", chest: 111, waist: 105, length: 74 },
    { size: "XL", chest: 118, waist: 112, length: 75 },
  ],
};

const slimDress: Garment = {
  ...shirt,
  id: "knit-dress",
  kind: "dress",
  fit: "slim",
  ease: { min: 0, max: 5 },
  sizeChart: [
    { size: "XS", chest: 79, waist: 61, length: 118 },
    { size: "S", chest: 83, waist: 65, length: 119 },
    { size: "M", chest: 87, waist: 69, length: 120 },
    { size: "L", chest: 92, waist: 74, length: 121 },
    { size: "XL", chest: 98, waist: 80, length: 122 },
  ],
};

test("chest estimate lands in an adult range", () => {
  const chest = estimateChestCm(170, 65);
  assert.ok(chest > 86 && chest < 96, `unexpected chest ${chest}`);
  assert.ok(estimateChestCm(160, 55) < chest);
  assert.ok(estimateChestCm(185, 90) > chest);
});

test("a shopper whose usual size matches the chart gets true to size", () => {
  const verdict = verdictFor(shirt, { heightCm: 170, weightKg: 65, usualSize: "M" });
  assert.equal(verdict.recommendedSize, "M");
  assert.equal(verdict.advice, "true to size");
  assert.equal(verdict.steps, 0);
  assert.equal(verdict.confidence, "medium");
  assert.ok(verdict.easeCm >= 10 && verdict.easeCm <= 16);
  assert.ok(verdict.returnRisk <= 25);
});

test("one size off is called out and raises the return risk", () => {
  const verdict = verdictFor(shirt, { heightCm: 170, weightKg: 65, usualSize: "L" });
  assert.equal(verdict.advice, "size down one");
  assert.equal(verdict.steps, -1);
  assert.ok(verdict.returnRisk > 25, "risk should rise when the usual size is wrong");
});

test("a measured chest overrides the height/weight estimate", () => {
  const estimated = verdictFor(shirt, { heightCm: 170, weightKg: 65, usualSize: "M" });
  const measured = verdictFor(shirt, { heightCm: 170, weightKg: 65, usualSize: "M", chestCm: 97 });
  assert.notEqual(measured.bodyChestCm, estimated.bodyChestCm);
  assert.equal(measured.bodyChestCm, 97);
  assert.equal(measured.confidence, "high");
  assert.ok(measured.recommendedSize === "M" || measured.recommendedSize === "L");
});

test("a body larger than the whole chart is not silently given the top size", () => {
  const verdict = verdictFor(shirt, { heightCm: 195, weightKg: 130, usualSize: "XL", chestCm: 128 });
  assert.equal(verdict.advice, "outside the chart");
  assert.ok(verdict.warnings.some((line) => /runs small/i.test(line)));
  assert.equal(verdict.recommendedSize, "XL");
});

test("a slim piece pushes the same body up through the chart", () => {
  const verdict = verdictFor(slimDress, { heightCm: 170, weightKg: 65, usualSize: "M", chestCm: 95 });
  assert.equal(verdict.recommendedSize, "XL");
  assert.equal(verdict.advice, "size up two");
  assert.equal(verdict.steps, 2);
});

test("unknown usual size falls back to the middle of the chart", () => {
  const verdict = verdictFor(shirt, { heightCm: 170, weightKg: 65, usualSize: "XXXL" });
  assert.equal(verdict.usualSize, "M");
});

test("the verdict is always defensible: no NaN, risk inside 5-92", () => {
  const heights = [150, 165, 180, 200];
  const weights = [40, 60, 85, 140];
  for (const heightCm of heights) {
    for (const weightKg of weights) {
      const verdict = verdictFor(shirt, { heightCm, weightKg, usualSize: "M" });
      assert.ok(Number.isFinite(verdict.returnRisk));
      assert.ok(verdict.returnRisk >= 5 && verdict.returnRisk <= 92);
      assert.ok(verdict.reasons.length >= 2);
      assert.ok(verdict.bodyChestCm > 0);
    }
  }
});

test("shirt waist can drive size up even when the chest fits", () => {
  const verdict = verdictFor(shirt, { heightCm: 170, weightKg: 65, usualSize: "M", chestCm: 92, waistCm: 95 });
  assert.equal(verdict.recommendedSize, "L");
  assert.ok(verdict.reasons.some((reason) => reason === "Size M falls short at the waist."));
});

test("hips constrain dress sizing while shoulders only constrain outerwear with a chart", () => {
  const shopper = { heightCm: 170, weightKg: 65, usualSize: "M", chestCm: 85, waistCm: 68, hipCm: 95, shoulderCm: 50 };
  const dress = { ...slimDress, sizeChart: slimDress.sizeChart.map((row, index) => ({ ...row, hip: 84 + index * 4 })) };
  assert.equal(verdictFor(dress, shopper).recommendedSize, "L");
  assert.equal(verdictFor(dress, { ...shopper, hipCm: 125 }).advice, "outside the chart");
  const jacket: Garment = { ...shirt, kind: "jacket", sizeChart: shirt.sizeChart.map((row, index) => ({ ...row, shoulder: 42 + index * 3 })) };
  assert.equal(verdictFor(jacket, shopper).recommendedSize, "L");
  assert.equal(verdictFor(shirt, shopper).recommendedSize, "S");
});
