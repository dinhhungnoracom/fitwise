import Link from "next/link";

import { TryOnComparison } from "@/app/components/TryOnComparison";
import { DemoVerdict } from "@/app/demo/DemoVerdict";
import { GARMENTS } from "@/lib/catalog";

const garment = (() => {
  const item = GARMENTS.find((candidate) => candidate.id === "linen-shirt");
  if (!item) throw new Error("The example garment is missing from the catalog.");
  return item;
})();

export default function DemoPage() {
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">Fitwise <span>Example result</span></div>
        <div className="top-right">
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
          <TryOnComparison before="/demo/model-v2.png" after="/demo/tryon-v2-linen.jpg" garment={garment.title} demo />
          <p className="note comparison-note">Drag to compare the original with the saved AI-generated try-on.</p>
        </div>
        <DemoVerdict garment={garment} />
      </section>
    </main>
  );
}
