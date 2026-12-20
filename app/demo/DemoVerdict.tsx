"use client";

import { useState } from "react";

import { MeasurementFields, readMeasurements, type MeasurementValues } from "@/app/components/MeasurementFields";
import { VerdictCard } from "@/app/components/VerdictCard";
import { verdictFor, type Garment } from "@/lib/sizing";

export function DemoVerdict({ garment }: { garment: Garment }) {
  const [usualSize, setUsualSize] = useState("M");
  const [measurements, setMeasurements] = useState<MeasurementValues>({});
  const measured = readMeasurements(garment, measurements);
  const verdict = measured && verdictFor(garment, { heightCm: 170, weightKg: 65, usualSize, ...measured });

  return (
    <div className="demo-decision">
      <div className="demo-controls">
        <p className="verdict-kicker">Try the size logic</p>
        <p className="note">Leave chest blank to use a rough estimate from 170 cm and 65 kg, or enter a measured value. Changing measurements does not regenerate the image.</p>
        <div className="fields">
          <div className="field">
            <label htmlFor="demo-usual">Usual size</label>
            <select id="demo-usual" value={usualSize} onChange={(event) => setUsualSize(event.target.value)}>
              {garment.sizeChart.map((row) => <option key={row.size} value={row.size}>{row.size}</option>)}
            </select>
          </div>
        </div>
        <MeasurementFields garment={garment} values={measurements} onChange={setMeasurements} />
      </div>
      {verdict && <VerdictCard verdict={verdict} garment={garment} />}
    </div>
  );
}
