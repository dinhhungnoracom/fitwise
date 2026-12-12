/**
 * The size-verdict engine.
 *
 * Deliberately not a model: it is a transparent rule over the garment's own
 * size chart and the shopper's body. Every number that goes into the verdict is
 * shown in the UI, and the approximation is labelled as one.
 */

export type SizeRow = {
  size: string;
  /** Garment chest circumference, in cm, measured flat and doubled. */
  chest: number;
  /** Garment waist circumference, in cm. */
  waist: number;
  /** Garment length, in cm. */
  length: number;
};

export type Garment = {
  id: string;
  title: string;
  brand: string;
  kind: "jacket" | "shirt" | "dress" | "overshirt";
  /** How the piece is cut, which sets the ease it expects. */
  fit: "slim" | "regular" | "relaxed";
  ease: { min: number; max: number };
  /** What the piece costs, for the return-risk framing. */
  price: number;
  currency: "USD";
  /** Path under /public. */
  image: string;
  /** Colourway, shown under the title. */
  colour: string;
  sizeChart: SizeRow[];
};

export type Shopper = {
  heightCm: number;
  weightKg: number;
  usualSize: string;
  /** Optional: measured chest, which overrides the estimate. */
  chestCm?: number;
};

export type Advice =
  | "true to size"
  | "size up one"
  | "size down one"
  | "size up two"
  | "size down two"
  | "outside the chart";

export type Verdict = {
  recommendedSize: string;
  usualSize: string;
  advice: Advice;
  /** Signed steps from the usual size: +1 means one size up. */
  steps: number;
  confidence: "high" | "medium" | "low";
  bodyChestCm: number;
  easeCm: number;
  /** 0-100 heuristic fit mismatch score, not a measured return probability. */
  returnRisk: number;
  reasons: string[];
  warnings: string[];
};

/**
 * Body chest from height and weight, in cm.
 *
 * An unvalidated height-and-weight heuristic. A measured chest is preferred.
 */
export function estimateChestCm(heightCm: number, weightKg: number): number {
  return round(0.52 * heightCm + 0.42 * weightKg - 25, 1);
}

/** Same idea for the waist, used by the reason lines on trousers-less charts. */
export function estimateWaistCm(heightCm: number, weightKg: number): number {
  return round(0.4 * heightCm + 0.4 * weightKg - 16, 1);
}

export function verdictFor(garment: Garment, shopper: Shopper): Verdict {
  const chart = garment.sizeChart;
  const usualIndex = indexOfSize(chart, shopper.usualSize);
  const measured = typeof shopper.chestCm === "number" && shopper.chestCm > 40;
  const bodyChestCm = measured
    ? round(shopper.chestCm as number, 1)
    : estimateChestCm(shopper.heightCm, shopper.weightKg);

  const confidence: Verdict["confidence"] = measured
    ? "high"
    : shopper.heightCm > 120 && shopper.weightKg > 30
      ? "medium"
      : "low";

  const { min, max } = garment.ease;

  // Sizes that physically fit: enough room to move, not so much that it hangs.
  const fitting = chart.filter((row) => row.chest - bodyChestCm >= min);

  let recommendedIndex: number;
  if (fitting.length === 0) {
    recommendedIndex = chart.length - 1;
  } else {
    // The smallest size that clears the minimum ease is the intended fit.
    recommendedIndex = chart.indexOf(fitting[0]);
  }

  const recommended = chart[recommendedIndex];
  const easeCm = round(recommended.chest - bodyChestCm, 1);
  const steps = recommendedIndex - usualIndex;

  const advice: Advice = fitting.length === 0
    ? "outside the chart"
    : steps === 0
      ? "true to size"
      : steps === 1
        ? "size up one"
        : steps === -1
          ? "size down one"
          : steps >= 2
            ? "size up two"
            : "size down two";

  const reasons: string[] = [];
  const warnings: string[] = [];

  reasons.push(
    measured
      ? `Your chest is ${bodyChestCm} cm as measured, ${easeCm > 0 ? `${easeCm} cm of room` : `${Math.abs(easeCm)} cm short`} in a size ${recommended.size}.`
      : `Your chest works out to about ${bodyChestCm} cm from ${shopper.heightCm} cm and ${shopper.weightKg} kg, which leaves ${easeCm} cm in a size ${recommended.size}.`,
  );

  reasons.push(
    `This ${garment.fit} cut is drafted with ${min}–${max} cm of ease, and size ${recommended.size} gives ${easeCm} cm.`,
  );

  if (advice !== "true to size" && advice !== "outside the chart") {
    const usual = chart[usualIndex];
    const usualEase = round(usual.chest - bodyChestCm, 1);
    reasons.push(
      `Your usual ${usual.size} gives ${usualEase} cm — ${usualEase < min ? "tighter than this cut expects" : "more room than this cut needs"}.`,
    );
  }

  if (fitting.length > 1) {
    const nextUp = chart[recommendedIndex + 1];
    if (nextUp) {
      reasons.push(`Size ${nextUp.size} would add ${round(nextUp.chest - recommended.chest, 1)} cm more, which is past this cut's ${max} cm ceiling.`);
    }
  }

  if (fitting.length === 0) {
    warnings.push(
      `Even the largest size (${chart[chart.length - 1].size}) is narrower than this cut's ${min} cm minimum for you. This piece runs small.`,
    );
  }

  if (!measured) {
    warnings.push("The chest number is estimated from height and weight. Enter a measured chest for a sharper verdict.");
  }

  if (chart.length > 0 && (usualIndex < 0 || usualIndex > chart.length - 1)) {
    warnings.push("Your usual size is not on this chart, so it was matched to the closest one.");
  }

  const returnRisk = riskScore({ steps, fit: garment.fit, easeCm, min, max, advice });

  return {
    recommendedSize: recommended.size,
    usualSize: chart[usualIndex]?.size ?? shopper.usualSize,
    advice,
    steps,
    confidence,
    bodyChestCm,
    easeCm,
    returnRisk,
    reasons,
    warnings,
  };
}

function riskScore(a: {
  steps: number;
  fit: Garment["fit"];
  easeCm: number;
  min: number;
  max: number;
  advice: Advice;
}): number {
  const { steps, fit, easeCm, min, max, advice } = a;

  // Heuristic score only; it is not calibrated to real purchase or return data.
  let risk = 16 + Math.abs(steps) * 19;

  if (advice === "outside the chart") risk = 74;

  if (easeCm < min) risk += 12;
  if (easeCm > max) risk += 6;
  if (fit === "slim") risk += 6;

  return Math.max(5, Math.min(92, Math.round(risk)));
}

function indexOfSize(chart: SizeRow[], size: string): number {
  const exact = chart.findIndex((row) => row.size.toLowerCase() === String(size).toLowerCase());
  if (exact >= 0) return exact;
  const middle = Math.floor(chart.length / 2);
  return middle >= 0 ? middle : 0;
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"] as const;
