"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";

import { TryOnComparison } from "@/app/components/TryOnComparison";
import { MeasurementFields, readMeasurements, SizePreview, type MeasurementValues } from "@/app/components/MeasurementFields";
import { verdictFor, type Garment } from "@/lib/sizing";
import { preparePhoto } from "@/lib/photo-client";

const SIZES = ["XS", "S", "M", "L", "XL"];

type State =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "done"; url: string; cached: boolean; demoPhoto: boolean }
  | { kind: "error"; message: string; code?: string };

export function WidgetDemo({ garments, liveEnabled }: { garments: Garment[]; liveEnabled: boolean }) {
  const [garmentId, setGarmentId] = useState(garments[1]?.id ?? garments[0].id);
  const [size, setSize] = useState("M");
  const [measurements, setMeasurements] = useState<MeasurementValues>({});
  const [photoId, setPhotoId] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [state, setState] = useState<State>({ kind: "idle" });
  const running = useRef(false);

  const garment = useMemo(() => garments.find((g) => g.id === garmentId) ?? garments[0], [garmentId, garments]);
  const measured = readMeasurements(garment, measurements);
  const shopper = { heightCm: 170, weightKg: 65, usualSize: size, ...measured };
  const verdict = measured ? verdictFor(garment, shopper) : null;


  async function upload(file: File) {
    if (!consent || uploading || running.current) return;
    setState({ kind: "idle" });
    setPhotoId(null);
    setUploading(true);
    const url = URL.createObjectURL(file);
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(url);
    try {
      const prepared = await preparePhoto(file);
      const body = new FormData();
      body.append("file", prepared);
      body.append("consent", "true");
      const res = await fetch("/api/images", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw data;
      setPhotoId(data.id);
    } catch (error) {
      const data = error as { error?: string; code?: string };
      setPhotoId(null);
      URL.revokeObjectURL(url);
      setPhotoUrl(null);
      setState({ kind: "error", message: data?.error ?? (error instanceof Error ? error.message : "Upload failed."), code: data?.code });
    } finally {
      setUploading(false);
    }
  }

  async function tryOn() {
    if (running.current || !consent || uploading || !measured) return;
    running.current = true;
    setState({ kind: "working" });
    try {
      const res = await fetch("/api/widget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          garmentId: garment.id,
          personImageId: photoId ?? undefined,
          consent,
          shopper,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setState({ kind: "error", message: data.error ?? "The widget call failed.", code: data.code });
        return;
      }
      let result = data;
      if (result.status === "pending" && result.id) {
        const deadline = Date.now() + 4 * 60 * 1000;
        while (result.status === "pending" && Date.now() < deadline) {
          await new Promise((resolve) => setTimeout(resolve, 2500));
          let pollRes: Response;
          try {
            pollRes = await fetch(`/api/tryons/${encodeURIComponent(result.id)}`, { cache: "no-store" });
          } catch {
            continue;
          }
          const next = await pollRes.json();
          if (pollRes.status === 429) {
            await new Promise((resolve) => setTimeout(resolve, (Number(next.retryAfter) || 3) * 1000));
            continue;
          }
          if (!pollRes.ok) throw next;
          result = next;
        }
      }
      if (result.status !== "success" || !result.resultUrl) {
        setState({
          kind: "error",
          message: result.message ?? (result.status === "pending" ? "The try-on is taking longer than expected. Please try again." : "The try-on failed. Please try again."),
          code: result.code ?? result.status,
        });
        return;
      }

      setState({
        kind: "done",
        url: result.resultUrl,
        cached: Boolean(data.cached),
        demoPhoto: Boolean(data.demoPhoto),
      });
    } catch (error) {
      const data = error as { error?: string; code?: string };
      setState({ kind: "error", message: data?.error ?? "The request did not reach the server.", code: data?.code ?? "NETWORK" });
    } finally {
      running.current = false;
    }
  }

  return (
    <section className="shop">
      <div>
        <div className="product-shot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={garment.image} alt={garment.title} />
        </div>
        <div className="rail" style={{ marginTop: 14 }}>
          {garments.map((item) => (
            <button
              key={item.id}
              type="button"
              className="garment"
              aria-pressed={item.id === garmentId}
              disabled={state.kind === "working"}
              onClick={() => {
                if (item.id === garmentId) return;
                setGarmentId(item.id);
                setState({ kind: "idle" });
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.title} />
              <span className="garment-meta">
                <strong>{item.title}</strong>
                <span>
                  {item.brand} · ${item.price}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="pdp">
        <p className="brandline">{garment.brand}</p>
        <h2>{garment.title}</h2>
        <p className="note">{garment.colour} · {garment.fit} cut</p>
        <p className="price">${garment.price}</p>

        <div>
          <p className="note" style={{ margin: 0 }}>
            Your usual size
          </p>
          <div className="sizes">
            {SIZES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={option === size}
                onClick={() => setSize(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <MeasurementFields garment={garment} values={measurements} onChange={setMeasurements} />
        <p className="note">Without a chest measurement, this widget uses a sample estimate from 170 cm and 65 kg.</p>
        <SizePreview verdict={verdict} />

        {liveEnabled ? (
          <>
            <label className="consent" style={{ marginTop: 18, marginBottom: 10 }}>
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
              <span>I confirm the photo is of an adult who agreed to this virtual try-on, or I will use the synthetic demo image.</span>
            </label>
            <p className="note" style={{ marginBottom: 14 }}>Read the <a href="/privacy">Fitwise privacy notice</a> before choosing a photo.</p>

            <div className="widget-upload">
              <label htmlFor="widget-photo">Your photo (optional)</label>
              <input
                id="widget-photo"
                name="photo"
                type="file"
                accept="image/jpeg,image/png"
                disabled={!consent || uploading || state.kind === "working"}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) upload(file);
                }}
              />
              <span className="note">Leave empty to use the synthetic adult demo image.</span>
              {uploading ? <span className="note" role="status">Uploading photo…</span> : null}
            </div>

            <form action="/api/widget" method="POST" onSubmit={(event) => { event.preventDefault(); void tryOn(); }}>
              <button className="primary" type="submit" disabled={!consent || state.kind === "working" || uploading || !measured}>
                {state.kind === "working" ? "Making the try-on…" : "Try it on"}
                <span className="cost">1 credit</span>
              </button>
            </form>
          </>
        ) : (
          <div className="preview-widget-note">
            <p>This preview has no live API key. Explore the saved Clothsy AI result and change the sample size measurements without using a credit.</p>
            <Link className="hero-action" href="/demo">View the example</Link>
          </div>
        )}

        {state.kind === "error" ? (
          <p className="warn" role="alert" style={{ marginTop: 12 }}>
            {state.message}
            {state.code ? <span className="note"> · {state.code}</span> : null}
          </p>
        ) : null}

        <div className="widget-out">
          {state.kind === "done" ? (
            <div style={{ display: "grid", gap: 12 }}>
              <TryOnComparison
                before={photoUrl ?? "/demo/model-v2.png"}
                after={state.url}
                garment={garment.title}
                demo={state.demoPhoto}
              />
              <p className="note comparison-note">Drag to compare the original with the AI-generated try-on.</p>

              <p className="note">
                {verdict?.advice === "outside the chart"
                  ? "No size meets the checked measurements."
                  : verdict && <>Suggested size <b>{verdict.recommendedSize}</b> · {verdict.advice}</>}
              </p>
              <p className="note">
                {state.demoPhoto ? "Demo model (synthetic). " : ""}
                {state.cached ? "Served from this server's cache." : "A successful try-on uses one credit."}
              </p>
            </div>
          ) : (
            <div>
              {liveEnabled ? <p className="note">
                Click Try it on to generate a preview and size verdict. If rendering continues after the first response,
                this page checks until the result is ready.
              </p> : <p className="note">The live widget is shown on an instance configured with a server-side Clothsy API key.</p>}
              {photoUrl ? <p className="note">Using your photo.</p> : null}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
