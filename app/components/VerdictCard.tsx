"use client";

import type { Garment, Verdict } from "@/lib/sizing";

const HEADLINE: Record<Verdict["advice"], { lead: string; tail: string }> = {
  "true to size": { lead: "Take your", tail: "usual size" },
  "size up one": { lead: "Go one", tail: "size up" },
  "size down one": { lead: "Go one", tail: "size down" },
  "size up two": { lead: "Go two", tail: "sizes up" },
  "size down two": { lead: "Go two", tail: "sizes down" },
  "outside the chart": { lead: "No size", tail: "fits this chart" },
};

export function VerdictCard({ verdict, garment }: { verdict: Verdict; garment?: Garment }) {
  const headline = HEADLINE[verdict.advice];
  const risk = verdict.returnRisk;
  const tone = risk >= 55 ? "high" : risk >= 30 ? "mid" : "";

  return (
    <div className="verdict">
      <p className="verdict-kicker">Size verdict · {garment?.brand ?? "this piece"}</p>

      <h3 className="verdict-word">
        {headline.lead} <span>{headline.tail}</span>
      </h3>

      {verdict.advice !== "outside the chart" && (
        <div className="size-row">
          <div className="size-badge" aria-hidden="true">{verdict.recommendedSize}</div>
          <div className="size-copy">
            <b>Size {verdict.recommendedSize}</b> meets the checked measurements on this chart. Your usual size is{" "}
            <b>{verdict.usualSize}</b>.
          </div>
        </div>
      )}

      <div className="risk">
        <div className="risk-top">
          <span>Fit mismatch score for your usual size</span>
          <span>{risk}/100</span>
        </div>
        <div className="risk-track" role="img" aria-label={`Fit mismatch score ${risk} out of 100`}>
          <i className={tone} style={{ width: `${risk}%` }} />
        </div>
      </div>

      <ul className="reasons">
        {verdict.reasons.map((reason) => (
          <li key={reason}>
            <span>{reason}</span>
          </li>
        ))}
      </ul>

      {verdict.warnings.map((warning) => (
        <p className="warn" key={warning}>
          {warning}
        </p>
      ))}

      <details className="how">
        <summary>How this verdict is computed</summary>
        <p>
          Fitwise picks the smallest size with enough room at each checked measurement. It estimates your chest
          from height and weight when you leave it blank. Other areas are checked when you enter them.
          The charts and fit mismatch score are illustrative.
        </p>
      </details>
    </div>
  );
}
