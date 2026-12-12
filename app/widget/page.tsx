import Link from "next/link";

import { GARMENTS } from "@/lib/catalog";
import { WidgetDemo } from "./WidgetDemo";

export default function WidgetPage() {
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">
          Fitwise <span>Store widget</span>
        </div>
        <div className="top-right">
          <Link className="chip" href="/demo">
            Saved example
          </Link>
          <Link className="chip" href="/">
            Studio
          </Link>
        </div>
      </header>

      <section className="hero hero-compact">
        <div>
          <h1>Try on the piece from its product page</h1>
          <p>
            This store demo pairs the garment preview with a size suggestion. Choose a piece and try it on below.
          </p>
        </div>
        <aside>
          <strong>No photo to hand?</strong>
          Leave the uploader empty to use the synthetic adult model.
        </aside>
      </section>

      <WidgetDemo garments={GARMENTS} />

      <footer>
        <span>Fitwise store widget · Try-on by Clothsy AI</span>
        <span>For an uploaded photo, read the <Link href="/privacy">Fitwise privacy notice</Link>.</span>
      </footer>
    </main>
  );
}
