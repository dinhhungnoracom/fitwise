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
  hip?: number;
  /** Width from shoulder seam to shoulder seam, in cm. */
  shoulder?: number;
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
  waistCm?: number;
  hipCm?: number;
  shoulderCm?: number;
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

export const MEASUREMENTS = {
  chest: { input: "chestCm", label: "Chest", low: 50, high: 180, hint: "Around the fullest part of your chest." },
  waist: { input: "waistCm", label: "Waist", low: 45, high: 180, hint: "Around your natural waist." },
  hip: { input: "hipCm", label: "Hips", low: 55, high: 200, hint: "Around the fullest part of your hips." },
  shoulder: { input: "shoulderCm", label: "Shoulder width", low: 25, high: 75, hint: "Across your back, from shoulder tip to shoulder tip." },
} as const;

export type Dimension = keyof typeof MEASUREMENTS;
export type MeasurementInput = (typeof MEASUREMENTS)[Dimension]["input"];

const additionalEase: Record<Garment["kind"], Partial<Record<Exclude<Dimension, "chest">, number>>> = {
  shirt: { waist: 8 },
  jacket: { waist: 10, shoulder: 1 },
  overshirt: { waist: 12, shoulder: 1 },
  dress: { waist: 0, hip: 0 },
};

export function measurementRules(garment: Garment) {
  const minimums = { chest: garment.ease.min, ...additionalEase[garment.kind] };
  return (Object.keys(minimums) as Dimension[]).flatMap((dimension) => {
    const minimum = minimums[dimension];
    if (minimum === undefined || !garment.sizeChart.every((row) => Number.isFinite(row[dimension]))) return [];
    return [{ dimension, minimum, ...MEASUREMENTS[dimension] }];
  });
}

export function verdictFor(garment: Garment, shopper: Shopper): Verdict {
  const chart = garment.sizeChart;
  const usualIndex = indexOfSize(chart, shopper.usualSize);
  const measured = Number.isFinite(shopper.chestCm);
  const bodyChestCm = shopper.chestCm ?? estimateChestCm(shopper.heightCm, shopper.weightKg);
  const rules = measurementRules(garment);
  const checks = rules.flatMap((rule) => {
    const body = rule.dimension === "chest" ? bodyChestCm : shopper[rule.input];
    return body === undefined || !Number.isFinite(body) ? [] : [{ ...rule, body }];
  });
  const confidence: Verdict["confidence"] = measured
    ? "high"
    : shopper.heightCm > 120 && shopper.weightKg > 30
      ? "medium"
      : "low";
  const { min, max } = garment.ease;
  const clearance = (row: SizeRow, check: (typeof checks)[number]) =>
    round(row[check.dimension]! - check.body, 2);
  const misses = (row: SizeRow) => checks.filter((check) => clearance(row, check) < check.minimum);
  const fittingIndex = chart.findIndex((row) => misses(row).length === 0);
  const recommendedIndex = fittingIndex === -1 ? chart.length - 1 : fittingIndex;

  const recommended = chart[recommendedIndex];
  const easeCm = round(recommended.chest - bodyChestCm, 1);
  const steps = recommendedIndex - usualIndex;

  const advice: Advice = fittingIndex === -1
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

  const sizeLabel = fittingIndex === -1 ? `Largest size ${recommended.size}` : `Size ${recommended.size}`;
  for (const check of checks) {
    const room = clearance(recommended, check);
    const bodyLabel = check.dimension === "chest" && !measured ? "estimated" : "measured";
    const difference = room >= 0 ? `${room} cm of room` : `${Math.abs(room)} cm smaller than your measurement`;
    reasons.push(`${check.label}: ${check.body} cm (${bodyLabel}). ${sizeLabel} has ${difference}. Minimum room: ${check.minimum} cm.`);
  }

  if (fittingIndex === -1) {
    reasons.push(`Size ${recommended.size} is the largest size on this chart.`);
    warnings.push(`This piece runs small for your ${misses(recommended).map((check) => check.label.toLowerCase()).join(", ")}. No size on this chart meets every checked measurement.`);
  } else if (recommendedIndex > 0) {
    const smaller = chart[recommendedIndex - 1];
    reasons.push(`Size ${smaller.size} falls short at the ${misses(smaller).map((check) => check.label.toLowerCase()).join(", ")}.`);
  } else {
    reasons.push(`Size ${recommended.size} is the smallest size on this chart.`);
  }

  const skipped = rules.filter((rule) => rule.dimension !== "chest" && shopper[rule.input] === undefined);
  if (skipped.length) {
    warnings.push(`Add ${skipped.map((rule) => rule.label.toLowerCase()).join(", ")} to check those areas too.`);
  }

  if (!measured) {
    warnings.push("The chest number is estimated from height and weight. Enter a measured chest for a sharper verdict.");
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
