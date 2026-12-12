"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { VerdictCard } from "./VerdictCard";
import { preparePhoto } from "@/lib/photo-client";
import type { Garment, Verdict } from "@/lib/sizing";

type Props = { garments: Garment[] };

type Phase = "idle" | "uploading" | "starting" | "waiting" | "done" | "error";

type TryOn = { id: string; status: string; resultUrl: string | null };

type Failure = { message: string; code?: string; retryAfter?: number };

const SIZES = ["XS", "S", "M", "L", "XL"];
const POLL_MS = 2500;
const GIVE_UP_MS = 4 * 60 * 1000;

export function Studio({ garments }: Props) {
  const [garmentId, setGarmentId] = useState(garments[0]?.id ?? "");
  const [photo, setPhoto] = useState<{ id: string; url: string } | null>(null);
  const [height, setHeight] = useState("170");
  const [weight, setWeight] = useState("65");
  const [usualSize, setUsualSize] = useState("M");
  const [chest, setChest] = useState("");
  const [consent, setConsent] = useState(false);

  const [phase, setPhase] = useState<Phase>("idle");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [tryon, setTryon] = useState<TryOn | null>(null);
  const [cached, setCached] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const fileRef = useRef<HTMLInputElement>(null);
  const pollFlag = useRef({ cancelled: false });
  const startedAt = useRef(0);

  const garment = useMemo(() => garments.find((g) => g.id === garmentId) ?? garments[0], [garmentId, garments]);

  const refreshCredits = useCallback(async () => {
    try {
      const res = await fetch("/api/account", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && typeof data.credits === "number") setCredits(data.credits);
    } catch {
      /* the chip simply stays empty */
    }
  }, []);

  useEffect(() => {
    refreshCredits();
    return () => {
      pollFlag.current.cancelled = true;
    };
  }, [refreshCredits]);

  useEffect(() => {
    if (phase !== "waiting" && phase !== "starting") return;
    startedAt.current = startedAt.current || Date.now();
    const timer = setInterval(() => {
      setElapsed(Math.round((Date.now() - startedAt.current) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  async function onFile(file: File) {
    if (!consent) return;
    setFailure(null);
    if (!/^image\/(jpeg|png)$/.test(file.type)) {
      setFailure({ message: "That file is not a JPEG or PNG. Phone screenshots are PNG, which is fine — HEIC is not.", code: "UNSUPPORTED_IMAGE" });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFailure({ message: "That photo is over 4 MB. Take it again at a smaller size, or screenshot it and crop.", code: "IMAGE_TOO_LARGE" });
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setPhoto((prev) => {
      if (prev) URL.revokeObjectURL(prev.url);
      return { id: "", url: localUrl };
    });
    setPhase("uploading");

    try {
      const prepared = await preparePhoto(file);
      const body = new FormData();
      body.append("file", prepared);
      body.append("consent", "true");
      const res = await fetch("/api/images", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        setPhase("idle");
        URL.revokeObjectURL(localUrl);
        setPhoto(null);
        setFailure({ message: data.error ?? "The photo could not be uploaded.", code: data.code, retryAfter: data.retryAfter });
        return;
      }
      setPhoto({ id: data.id, url: localUrl });
      setPhase("idle");
    } catch (error) {
      setPhase("idle");
      URL.revokeObjectURL(localUrl);
      setPhoto(null);
      setFailure({ message: error instanceof Error ? error.message : "The upload did not reach the server. Check your connection and try again.", code: "UPLOAD_FAILED" });
    }
  }

  async function run() {
    if (!photo?.id || !garment) return;

    setFailure(null);
    setTryon(null);
    setCached(false);
    setElapsed(0);
    startedAt.current = 0;
    pollFlag.current = { cancelled: false };
    setPhase("starting");

    const payload = {
      personImageId: photo.id,
      garmentId: garment.id,
      consent,
      shopper: {
        heightCm: Number(height),
        weightKg: Number(weight),
        usualSize,
        chestCm: chest.trim() ? Number(chest) : undefined,
      },
    };

    try {
      const res = await fetch("/api/tryons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setPhase("error");
        setFailure({ message: explain(data.code) ?? data.error ?? "The try-on could not be started.", code: data.code, retryAfter: data.retryAfter });
        return;
      }

      setVerdict(data.verdict ?? null);

      if (data.status === "success" && data.resultUrl) {
        setTryon({ id: data.id, status: "success", resultUrl: data.resultUrl });
        setCached(Boolean(data.cached));
        setPhase("done");
        refreshCredits();
        return;
      }

      setTryon({ id: data.id, status: "pending", resultUrl: null });
      setPhase("waiting");
      startedAt.current = Date.now();
      await poll(data.id);
    } catch {
      setPhase("error");
      setFailure({ message: "The request did not reach the server. Try again; the server reuses the same request key.", code: "NETWORK" });
    }
  }

  async function poll(id: string) {
    while (!pollFlag.current.cancelled) {
      await sleep(POLL_MS);

      if (Date.now() - startedAt.current > GIVE_UP_MS) {
        setPhase("error");
        setFailure({
          message: "This try-on is taking longer than four minutes. The credit is returned if it never finishes — press Try again to start a fresh one.",
          code: "TIMEOUT",
        });
        return;
      }

      let res: Response;
      try {
        res = await fetch(`/api/tryons/${id}`, { cache: "no-store" });
      } catch {
        continue;
      }

      const data = await res.json();

      if (res.status === 429) {
        await sleep((Number(data.retryAfter) || 3) * 1000);
        continue;
      }

      if (!res.ok) {
        setPhase("error");
        setFailure({ message: explain(data.code) ?? data.error ?? "Lost contact with the try-on.", code: data.code });
        return;
      }

      if (data.status === "success" && data.resultUrl) {
        setTryon({ id, status: "success", resultUrl: data.resultUrl });
        setPhase("done");
        refreshCredits();
        return;
      }

      if (data.status === "failed") {
        setPhase("error");
        setFailure({
          message: data.message ?? "That try-on did not finish. The credit has been returned.",
          code: "TRYON_FAILED",
        });
        refreshCredits();
        return;
      }
    }
  }

  const busy = phase === "starting" || phase === "waiting" || phase === "uploading";
  const ready = Boolean(photo?.id) && consent && !busy;
  const remaining = credits ?? null;

  return (
    <>
      <section className="board" aria-label="Fitting room">
        <div className="steps">
          <div className="step">
            <div className="step-label">
              <b>1</b> Your photo
            </div>
            <label className="consent" style={{ marginBottom: 12 }}>
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>I am an adult in this photo and agree to upload it to Clothsy AI for a virtual try-on.</span>
            </label>
            <p className="note" style={{ marginBottom: 12 }}>
              Read the <a href="/privacy">Fitwise privacy notice</a> before choosing a photo.
            </p>
            <div
              className="drop"
              role="button"
              tabIndex={0}
              aria-disabled={!consent}
              onClick={() => { if (consent) fileRef.current?.click(); }}
              onKeyDown={(event) => {
                if (consent && (event.key === "Enter" || event.key === " ")) fileRef.current?.click();
              }}
              aria-label={consent ? "Upload a full-length photo" : "Agree to photo processing before choosing a photo"}
            >
              {photo ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt="Your photo" />
                  <button
                    type="button"
                    className="drop-clear"
                    onClick={(event) => {
                      event.stopPropagation();
                      setPhoto(null);
                      setTryon(null);
                      setPhase("idle");
                    }}
                  >
                    Replace
                  </button>
                </>
              ) : (
                <div className="drop-hint">
                  <strong>{consent ? "Choose a photo" : "Agree above, then choose a photo"}</strong>
                  One adult, full length, facing the camera. JPEG or PNG, up to 4 MB.
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png"
              disabled={!consent}
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onFile(file);
                event.target.value = "";
              }}
            />
            {photo?.id ? <p className="note">Photo ready · {photo.id.slice(0, 12)}…</p> : null}
            {phase === "uploading" ? <p className="note">Uploading — free, no credit used.</p> : null}
          </div>

          <div className="step">
            <div className="step-label">
              <b>2</b> Your numbers
            </div>
            <div className="fields">
              <div className="field">
                <label htmlFor="height">Height (cm)</label>
                <input id="height" inputMode="numeric" value={height} onChange={(e) => setHeight(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="weight">Weight (kg)</label>
                <input id="weight" inputMode="numeric" value={weight} onChange={(e) => setWeight(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="usual">Usual size</label>
                <select id="usual" value={usualSize} onChange={(e) => setUsualSize(e.target.value)}>
                  {SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="chest">Chest (cm), optional</label>
                <input id="chest" inputMode="numeric" placeholder="measured" value={chest} onChange={(e) => setChest(e.target.value)} />
              </div>
            </div>
            <p className="note" style={{ marginTop: 10 }}>
              Without a tape measure, the chest is a rough estimate from height and weight. Measure it for a more reliable size suggestion.
            </p>
          </div>

          <div className="step">
            <div className="step-label">
              <b>3</b> The piece
            </div>
            <div className="rail">
              {garments.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="garment"
                  aria-pressed={item.id === garmentId}
                  onClick={() => setGarmentId(item.id)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.title} />
                  <span className="garment-meta">
                    <strong>{item.title}</strong>
                    <span>
                      {item.fit} · ${item.price}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="action">
            <div>
              <button className="primary" type="button" disabled={!ready} onClick={run}>
                {phase === "uploading"
                  ? "Uploading…"
                  : phase === "starting"
                    ? "Starting…"
                    : phase === "waiting"
                      ? "Working…"
                      : "See it on me"}
                <span className="cost">{remaining === null ? "1 credit" : `1 credit · ${remaining} left`}</span>
              </button>
              <p className="note" style={{ marginTop: 8 }}>
                One finished try-on costs one credit. A failure is refunded by the API.
              </p>
            </div>
          </div>
        </div>
      </section>

      {failure ? (
        <div className="alert" role="alert">
          <div>
            <strong>{failure.code === "INSUFFICIENT_CREDITS" ? "Out of credits" : "That did not work"}</strong>
            {failure.message}
            {failure.code ? <div className="note">code: {failure.code}</div> : null}
          </div>
          {failure.code !== "INSUFFICIENT_CREDITS" ? (
            <button type="button" onClick={run} disabled={!ready}>
              Try again
            </button>
          ) : null}
        </div>
      ) : null}

      {(phase === "starting" || phase === "waiting" || phase === "done") && verdict ? (
        <section className="board result" aria-label="Result">
          <div className="shots">
            <div className="shots-head">
              <h2>{garment?.title}</h2>
              <span className="pill">{garment?.brand}</span>
            </div>

            <div className="pair">
              <figure className="frame" style={{ margin: 0 }}>
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo.url} alt="You, before" />
                ) : null}
                <figcaption>Before</figcaption>
              </figure>

              <figure className="frame" style={{ margin: 0 }}>
                {tryon?.resultUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={tryon.resultUrl} alt={`AI-generated try-on of you wearing the ${garment?.title}`} />
                    <span className="ai-flag">AI-generated try-on</span>
                  </>
                ) : (
                  <div className="skeleton">
                    {phase === "starting" ? "Sending the photo…" : "Making the preview — most take under 30 s."}
                  </div>
                )}
                <figcaption>After · AI try-on</figcaption>
              </figure>
            </div>

            {phase !== "done" ? (
              <div className="progress">
                <div className="bar">
                  <i className="indet" />
                </div>
                <div className="progress-line">
                  <span>Clothsy is rendering the try-on</span>
                  <span>{elapsed}s</span>
                </div>
              </div>
            ) : (
              <p className="note" style={{ marginTop: 12 }}>
                {cached
                  ? "Served from the cache — this look was made before, so it cost no credit."
                  : "The preview is not a photograph: it is generated, and the label stays on it."}
              </p>
            )}
          </div>

          <VerdictCard verdict={verdict} garment={garment} />
        </section>
      ) : null}
    </>
  );
}

function explain(code?: string): string | null {
  switch (code) {
    case "PERSON_PHOTO_REJECTED":
      return "The service needs a clear photo of one adult, full length. Crop out anyone else and try again.";
    case "IMAGE_REJECTED":
      return "That photo cannot be used for a try-on — usually lighting or crop. A plain, well-lit, full-length shot works best.";
    case "GARMENT_REJECTED":
      return "This garment cannot be used for a try-on. Pick another piece.";
    case "RATE_LIMITED":
      return "Too many requests in a minute. Wait a few seconds and press Try again.";
    case "INSUFFICIENT_CREDITS":
      return "The key has no credits left, so no try-on was started.";
    case "INVALID_IMAGE_ID":
      return "The uploaded photo expired (ids last 24 hours). Upload it again.";
    case "UNAVAILABLE":
    case "UPSTREAM_TIMEOUT":
    case "NETWORK_ERROR":
      return "The try-on service did not answer. Try again in a moment.";
    default:
      return null;
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
