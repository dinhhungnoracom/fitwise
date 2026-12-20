import Link from "next/link";

import { GarmentPicker } from "@/app/components/GarmentPicker";
import { TryOnComparison } from "@/app/components/TryOnComparison";
import { DemoVerdict } from "@/app/demo/DemoVerdict";
import { modelPhoto, savedTryOn, selectedGarment } from "@/lib/catalog";

export default async function DemoPage({ searchParams }: {
  searchParams: Promise<{ garment?: string | string[] }>;
}) {
  const garment = selectedGarment((await searchParams).garment);
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">Fitwise <span>Example result</span></div>
        <div className="top-right">
          <Link className="chip" href={`/widget?garment=${garment.id}`}>Store widget</Link>
          <Link className="chip" href="/">Studio</Link>
        </div>
      </header>

      <section className="hero hero-compact">
        <div>
          <h1>See the result. Explore the size decision.</h1>
          <p>See how the {garment.title.toLowerCase()} looks on a synthetic adult model. Change the sample measurements to see how the size guidance responds. Viewing this page uses no credit.</p>
        </div>
        <aside>
          <strong>About the size verdict</strong>
          The try-on image is a saved result and stays the same when the measurements change. The garment chart is illustrative, and the chest estimate is unvalidated.
        </aside>
      </section>

      <div className="demo-pieces"><GarmentPicker garment={garment} /></div>

      <section className="board result" aria-label="Example try-on result">
        <div className="shots">
          <div className="shots-head"><h2>{garment.title}</h2><span className="pill">{garment.brand}</span></div>
          <TryOnComparison before={modelPhoto(garment)} key={garment.id} after={savedTryOn(garment)} garment={garment.title} demo />
          <p className="note comparison-note">Drag to compare the original with the saved AI-generated try-on.</p>
        </div>
        <DemoVerdict key={garment.id} garment={garment} />
      </section>
    </main>
  );
}
