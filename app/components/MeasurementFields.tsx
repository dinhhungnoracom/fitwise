"use client";

import { useId } from "react";
import { measurementRules, type Garment, type MeasurementInput, type Shopper, type Verdict } from "@/lib/sizing";

export type MeasurementValues = Partial<Record<MeasurementInput, string>>;
type Rule = ReturnType<typeof measurementRules>[number];

function outOfRange(value: string, { low, high }: Rule) {
  const cm = Number(value);
  return value.trim() !== "" && (!Number.isFinite(cm) || cm < low || cm > high);
}

export function readMeasurements(garment: Garment, values: MeasurementValues) {
  const result: Pick<Shopper, MeasurementInput> = {};
  for (const rule of measurementRules(garment)) {
    const value = values[rule.input]?.trim();
    if (!value) continue;
    if (outOfRange(value, rule)) return null;
    result[rule.input] = Number(value);
  }
  return result;
}

export function MeasurementFields({ garment, values, onChange }: {
  garment: Garment;
  values: MeasurementValues;
  onChange: (values: MeasurementValues) => void;
}) {
  const id = useId();
  return (
    <fieldset className="measurement-fields">
      <legend>Measurements for {garment.title}</legend>
      <div className="fields">
        {measurementRules(garment).map((rule) => {
          const value = values[rule.input] ?? "";
          const invalid = outOfRange(value, rule);
          const fieldId = `${id}-${rule.dimension}`;
          return (
            <div className="field" key={rule.dimension}>
              <label htmlFor={fieldId}>{rule.label} (cm)</label>
              <input
                id={fieldId}
                inputMode="decimal"
                placeholder="Optional"
                value={value}
                aria-invalid={invalid || undefined}
                aria-describedby={`${fieldId}-hint`}
                onChange={(event) => onChange({ ...values, [rule.input]: event.target.value })}
              />
              <small id={`${fieldId}-hint`}>{invalid ? `Enter a value from ${rule.low} to ${rule.high} cm.` : rule.hint}</small>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SizePreview({ verdict }: { verdict: Verdict | null }) {
  if (!verdict) return null;
  return (
    <details className="how measurement-preview">
      <summary>
        {verdict.advice === "outside the chart" ? "No size meets the checked measurements" : `Suggested size ${verdict.recommendedSize}`}
      </summary>
      <ul className="reasons">{verdict.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>
      {verdict.warnings.map((warning) => <p key={warning}>{warning}</p>)}
    </details>
  );
}
