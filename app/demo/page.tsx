import Link from "next/link";

import { DemoVerdict } from "@/app/demo/DemoVerdict";
import { GARMENTS } from "@/lib/catalog";

const garment = (() => {
  const item = GARMENTS.find((candidate) => candidate.id === "linen-shirt");
  if (!item) throw new Error("The example garment is missing from the catalog.");
  return item;
})();

export default function DemoPage() {
  const liveEnabled = Boolean(process.env.CLOTHSY_API_KEY);
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">Fitwise <span>Example result</span></div>
        <div className="top-right">
          <Link className="chip" href="/turntable">3D fitting room</Link>
          <Link className="chip" href="/widget">Store widget</Link>
          <Link className="chip" href="/">Studio</Link>
        </div>
      </header>

      <section className="hero hero-compact">
        <div>
          <h1>See the result. Explore the size decision.</h1>
          <p>Clothsy AI generated this preview on 12 December 2026 from a synthetic adult model and the linen camp shirt. Change the sample measurements to see how the size guidance responds. Viewing this page uses no credit.</p>
        </div>
        <aside>
          <strong>About the size verdict</strong>
          The try-on image is a saved result and stays the same when the measurements change. The garment chart is illustrative, and the chest estimate is unvalidated.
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
          <p className="note" style={{ marginTop: 12 }}>The image is a saved Clothsy AI result. The size suggestion below updates locally without another API call. {liveEnabled ? "Use the live Studio for a new photo or garment." : "Live generation is available on a configured instance."}</p>
        </div>
        <DemoVerdict garment={garment} />
      </section>
    </main>
  );
}
