"use client";

import { useState } from "react";

import { VerdictCard } from "@/app/components/VerdictCard";
import { verdictFor, type Garment } from "@/lib/sizing";

export function DemoVerdict({ garment }: { garment: Garment }) {
  const [usualSize, setUsualSize] = useState("M");
  const [chestCm, setChestCm] = useState("100");
  const chest = Number(chestCm);
  const validChest = Number.isFinite(chest) && chest >= 60 && chest <= 160;
  const verdict = verdictFor(garment, {
    heightCm: 170,
    weightKg: 65,
    usualSize,
    chestCm: validChest ? chest : 100,
  });

  return (
    <div className="demo-decision">
      <div className="demo-controls">
        <p className="verdict-kicker">Try the size logic</p>
        <p className="note">Adjust a sample adult&apos;s measurements. The saved try-on image does not change.</p>
        <div className="fields">
          <div className="field">
            <label htmlFor="demo-chest">Measured chest (cm)</label>
            <input
              id="demo-chest"
              type="number"
              inputMode="decimal"
              min="60"
              max="160"
              value={chestCm}
              onChange={(event) => setChestCm(event.target.value)}
              aria-invalid={!validChest}
              aria-describedby={!validChest ? "demo-chest-error" : undefined}
            />
          </div>
          <div className="field">
            <label htmlFor="demo-usual">Usual size</label>
            <select id="demo-usual" value={usualSize} onChange={(event) => setUsualSize(event.target.value)}>
              {garment.sizeChart.map((row) => <option key={row.size} value={row.size}>{row.size}</option>)}
            </select>
          </div>
        </div>
        {!validChest ? <p id="demo-chest-error" className="warn" role="alert">Enter a chest measurement from 60 to 160 cm.</p> : null}
      </div>
      {validChest ? <VerdictCard verdict={verdict} garment={garment} /> : null}
    </div>
  );
}
