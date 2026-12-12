import Link from "next/link";

import { Studio } from "./components/Studio";
import { GARMENTS } from "@/lib/catalog";

export default function Home() {
  const liveEnabled = Boolean(process.env.CLOTHSY_API_KEY);
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">Fitwise <span>Try-on and size verdict</span></div>
        <div className="top-right">
          <Link className="chip" href="/turntable">3D fitting room</Link>
          <Link className="chip" href="/widget">
            Store widget
          </Link>
          <Link className="chip" href="/demo">Saved example</Link>
        </div>
      </header>

      <section className="hero hero-studio">
        <div className="hero-copy">
          <h1>Try it on<br />Check the size</h1>
          <p>
            See an AI try-on beside a size suggestion drawn from the garment&apos;s measurements. Every recommendation shows its numbers.
          </p>
          <div className="hero-actions">
            <a className="hero-action" href={liveEnabled ? "#fitting-room" : "/demo"}>{liveEnabled ? "Start a try-on" : "Explore the demo"}</a>
            <Link className="hero-secondary" href="/demo">View saved result</Link>
          </div>
        </div>
        <figure className="hero-proof">
          <div className="proof-images">
            <div><img src="/demo/model-v2.png" alt="Synthetic adult model before trying on the linen camp shirt" width="1024" height="1536" /><span>Before</span></div>
            <div><img src="/demo/tryon-v2-linen.jpg" alt="AI-generated try-on of the linen camp shirt on the synthetic model" width="1024" height="1536" /><span>AI try-on</span></div>
          </div>
          <figcaption><span>Linen camp shirt · saved example</span><strong>Size M <i aria-hidden="true" /> 13.3 cm ease</strong></figcaption>
        </figure>
      </section>

      {liveEnabled ? (
        <Studio garments={GARMENTS} />
      ) : (
        <section className="board preview-notice" id="fitting-room">
          <div>
            <p className="verdict-kicker">Judge preview</p>
            <h2>Explore a real Clothsy AI result</h2>
            <p>The saved try-on and adjustable size suggestion are available without a key or a photo. Live generation is available when this app is configured with a server-side Clothsy API key.</p>
          </div>
          <Link className="hero-action" href="/demo">Open the example</Link>
        </section>
      )}

      <section className="grid-2">
        <div className="card">
          <h2>How the size is chosen</h2>
          <ul>
            <li>Each demo piece carries an illustrative size chart, in centimetres.</li>
            <li>
              The app picks the smallest size that leaves the ease the cut is drafted for — a relaxed jacket wants
              12–18 cm over the chest, a knit dress 0–5 cm.
            </li>
            <li>Your chest overrides the estimate whenever you type one in.</li>
            <li>Every reason line shows the numbers behind the pick, including when the piece simply runs small.</li>
          </ul>
        </div>
        <div className="card">
          <h2>Credits and repeat requests</h2>
          <ul>
            <li>Uploading a photo is free. A successful try-on uses one credit.</li>
            <li>Repeating the same photo and piece reuses the result while it is cached on this server.</li>
            <li>On a configured live instance, the button shows the current Clothsy AI credit balance.</li>
            <li>Clothsy AI returns the credit when a try-on fails.</li>
          </ul>
        </div>
      </section>

      <footer>
        <span>Fitwise — a hackathon build for HackTheFashion Global &apos;26.</span>
        <span>Clothsy AI may retain uploaded photos for up to 35 days. Image IDs expire after 24 hours. No account, no tracking pixels.</span>
      </footer>
    </main>
  );
}
