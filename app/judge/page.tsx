"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import { GarmentPicker } from "@/app/components/GarmentPicker";
import { TryOnComparison } from "@/app/components/TryOnComparison";
import { DemoVerdict } from "@/app/demo/DemoVerdict";
import { modelPhoto, selectedGarment } from "@/lib/catalog";

async function request(body: object) {
  const response = await fetch("/api/judge", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body), signal: AbortSignal.timeout(95000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

export default function JudgePage() {
  const [item, setItem] = useState(selectedGarment(undefined));
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");

  async function run(form: FormData) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setResult("");
    try {
      const code = String(form.get("code") ?? "").trim();
      const { id, ticket } = await request({ action: "start", garmentId: item.id, code, consent: form.has("consent") });
      for (let i = 0; i < 60; i++) {
        await new Promise(resolve => setTimeout(resolve, 3000));
        const data = await request({ action: "poll", code, id, ticket });
        if (data.status === "success" && data.resultUrl) {
          setResult(data.resultUrl);
          return;
        }
        if (data.status === "failed") throw new Error("Clothsy could not finish this try-on.");
      }
      throw new Error("The try-on is taking longer than expected.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Try-on unavailable.");
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }

  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">Fitwise <span>Live judging</span></div>
        <Link className="chip" href={`/demo?garment=${item.id}`}>Free saved examples</Link>
      </header>
      <section className="hero hero-compact">
        <div><h1>Try a piece live</h1>
          <p>Pick a garment, then generate a new Clothsy AI image with a synthetic adult model. No personal photo is needed.</p>
        </div>
        <aside><strong>HackTheFashion Global ’26</strong>
          Judges share 12 attempts until January 29, 2027 at 23:45 UTC. Each submission reserves one attempt, even if rendering fails. Explore saved examples without using an attempt.
        </aside>
      </section>
      <div className="demo-pieces">
        <GarmentPicker garment={item} disabled={busy} onSelect={next => {
          setItem(next); setResult(""); setError("");
        }} />
      </div>
      <section className="board result">
        <div className="shots">
          <div className="shots-head"><h2>{item.title}</h2><span className="pill">{item.brand}</span></div>
          {result ? <TryOnComparison before={modelPhoto(item)} after={result} garment={item.title} demo /> :
            <img src={modelPhoto(item)} alt="Synthetic adult model before the try-on" style={{ width: "100%", maxHeight: 380, objectFit: "contain" }} />}
          {result && <p role="status" className="note">Live Clothsy AI result. Drag across the photo to compare.</p>}
          <form onSubmit={event => { event.preventDefault(); void run(new FormData(event.currentTarget)); }}>
            <div className="field">
              <label htmlFor="access">Private judging code</label>
              <input name="code" id="access" type="password" autoComplete="off" required disabled={busy} />
            </div>
            <label className="consent" style={{ marginBlock: 16 }}>
              <input name="consent" type="checkbox" required disabled={busy} />
              Use this synthetic model and garment for one live Clothsy AI attempt.
            </label>
            <button className="primary" type="submit" disabled={busy}>{busy ? "Generating try-on…" : "Try it on"}</button>
            {error && <p className="warn" role="alert">{error}</p>}
          </form>
        </div>
        <DemoVerdict key={item.id} garment={item} />
      </section>
    </main>
  );
}
