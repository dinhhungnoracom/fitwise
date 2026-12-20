import Link from "next/link";

import { selectedGarment } from "@/lib/catalog";
import { WidgetDemo } from "./WidgetDemo";

export default async function WidgetPage({ searchParams }: {
  searchParams: Promise<{ garment?: string | string[] }>;
}) {
  const garment = selectedGarment((await searchParams).garment);
  const liveEnabled = Boolean(process.env.CLOTHSY_API_KEY);
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">
          Fitwise <span>Store widget</span>
        </div>
        <div className="top-right">
          <Link className="chip" href={`/demo?garment=${garment.id}`}>
            Saved example
          </Link>
          <Link className="chip" href="/">
            Studio
          </Link>
        </div>
      </header>

      <section className="hero hero-compact">
        <div>
          <h1>{liveEnabled ? "Try on the piece from its product page" : "A fitting room on the product page"}</h1>
          <p>
            {liveEnabled
              ? "This store demo pairs the garment preview with a size suggestion. Choose a piece and try it on below."
              : "Explore how a virtual fitting room could sit beside the product's size choices. The saved example shows a real Clothsy AI result and adjustable size guidance."}
          </p>
        </div>
        <aside>
          <strong>{liveEnabled ? "No photo to hand?" : "Credit-free preview"}</strong>
          {liveEnabled ? "Leave the uploader empty to use the synthetic adult model." : "Open the saved example to inspect a generated result without uploading a photo."}
        </aside>
      </section>

      <WidgetDemo selected={garment} liveEnabled={liveEnabled} />

      <footer>
        <span>Fitwise store widget · Try-on by Clothsy AI</span>
        <span>For an uploaded photo, read the <Link href="/privacy">Fitwise privacy notice</Link>.</span>
      </footer>
    </main>
  );
}
