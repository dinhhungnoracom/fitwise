import type { Shopper } from "./sizing";

export function sanitiseShopper(input: unknown): Shopper | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;

  const heightCm = Number(raw.heightCm);
  const weightKg = Number(raw.weightKg);
  const usualSize = typeof raw.usualSize === "string" ? raw.usualSize.slice(0, 8) : "";
  const chestCm = raw.chestCm === undefined || raw.chestCm === null || raw.chestCm === "" ? undefined : Number(raw.chestCm);

  if (!Number.isFinite(heightCm) || heightCm < 120 || heightCm > 230) return null;
  if (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 250) return null;
  if (!usualSize) return null;
  if (chestCm !== undefined && (!Number.isFinite(chestCm) || chestCm < 50 || chestCm > 180)) return null;

  return { heightCm, weightKg, usualSize, chestCm };
}
