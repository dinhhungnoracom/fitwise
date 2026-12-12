import Link from "next/link";

import { GARMENTS } from "@/lib/catalog";
import { WidgetDemo } from "./WidgetDemo";

export default function WidgetPage() {
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">
          Fitwise <span>store widget</span>
        </div>
        <div className="top-right">
          <Link className="chip" href="/demo">
            Saved example →
          </Link>
          <span className="chip">
            <span className="dot" /> one request, one try-on
          </span>
          <Link className="chip" href="/">
            ← Studio
          </Link>
        </div>
      </header>

      <section className="hero" style={{ paddingBottom: 8 }}>
        <div>
          <h1 style={{ fontSize: "clamp(30px, 3.6vw, 44px)" }}>
            The same try-on, <em>behind a buy button.</em>
          </h1>
          <p>
            A shop cannot do a three-step upload flow next to &ldquo;Add to cart&rdquo;. This page calls the widget
            route instead: one request starts a try-on and returns the size verdict. The page checks for the image if
            rendering continues.
          </p>
        </div>
        <aside>
          <strong>No photo to hand?</strong>
          Leave the uploader empty and the demo uses a synthetic model shot, so you can click through the whole flow in
          one tap.
        </aside>
      </section>

      <WidgetDemo garments={GARMENTS} />

      <footer>
        <span>Widget route: POST /api/widget → Clothsy /tryons/sync.</span>
        <span>Same key, same cache, same credit budget as the studio.</span>
      </footer>
    </main>
  );
}
