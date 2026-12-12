import { MEASUREMENTS, type Shopper } from "./sizing";

export function sanitiseShopper(input: unknown): Shopper | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;

  const heightCm = Number(raw.heightCm);
  const weightKg = Number(raw.weightKg);
  const usualSize = typeof raw.usualSize === "string" ? raw.usualSize.slice(0, 8) : "";

  if (!Number.isFinite(heightCm) || heightCm < 120 || heightCm > 230) return null;
  if (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 250) return null;
  if (!usualSize) return null;

  const shopper: Shopper = { heightCm, weightKg, usualSize };
  for (const { input, low, high } of Object.values(MEASUREMENTS)) {
    const value = raw[input];
    if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) continue;
    if (typeof value !== "number" && typeof value !== "string") return null;
    const cm = Number(value);
    if (!Number.isFinite(cm) || cm < low || cm > high) return null;
    shopper[input] = cm;
  }
  return shopper;
}
