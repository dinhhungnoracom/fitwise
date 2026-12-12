import Link from "next/link";

import { VerdictCard } from "@/app/components/VerdictCard";
import { GARMENTS } from "@/lib/catalog";
import { verdictFor } from "@/lib/sizing";

const garment = (() => {
  const item = GARMENTS.find((candidate) => candidate.id === "linen-shirt");
  if (!item) throw new Error("The example garment is missing from the catalog.");
  return item;
})();

const verdict = verdictFor(garment, { heightCm: 170, weightKg: 65, usualSize: "M" });

export default function DemoPage() {
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">Fitwise <span>example result</span></div>
        <div className="top-right">
          <Link className="chip" href="/widget">Live widget →</Link>
          <Link className="chip" href="/">Studio →</Link>
        </div>
      </header>

      <section className="hero">
        <div>
          <h1>See a finished <em>try-on.</em></h1>
          <p>This example was generated with Clothsy AI on 12 December 2026 from a synthetic adult model and the linen camp shirt. Viewing it does not call the API or use a credit.</p>
        </div>
        <aside>
          <strong>About the size verdict</strong>
          The example uses 170 cm, 65 kg and usual size M. The garment chart is illustrative, and the chest estimate is unvalidated.
        </aside>
      </section>

      <section className="board result" aria-label="Example try-on result">
        <div className="shots">
          <div className="shots-head"><h2>{garment.title}</h2><span className="pill">{garment.brand}</span></div>
          <div className="pair demo-pair">
            <figure className="frame" style={{ margin: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/demo/model-v2.png" alt="Synthetic adult model before the try-on" width="1024" height="1536" />
              <figcaption>Before · synthetic model</figcaption>
            </figure>
            <figure className="frame" style={{ margin: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/demo/tryon-v2-linen.jpg" alt="AI-generated try-on of the linen camp shirt" width="1024" height="1536" />
              <span className="ai-flag">AI-generated try-on</span>
              <figcaption>After · Clothsy AI</figcaption>
            </figure>
          </div>
          <p className="note" style={{ marginTop: 12 }}>This is a saved example. Try the live widget to use another garment or your own photo.</p>
        </div>
        <VerdictCard verdict={verdict} garment={garment} />
      </section>
    </main>
  );
}
