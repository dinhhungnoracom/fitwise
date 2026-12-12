import Link from "next/link";

import { Studio } from "./components/Studio";
import { GARMENTS } from "@/lib/catalog";

export default function Home() {
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">
          Fitwise <span>try-on + size verdict</span>
        </div>
        <div className="top-right">
          <span className="chip">
            <span className="dot" /> Try-on by Clothsy AI
          </span>
          <Link className="chip" href="/widget">
            Store widget →
          </Link>
        </div>
      </header>

      <section className="hero">
        <div>
          <h1>
            See it on you.
            <br />
            Then <em>know the size.</em>
          </h1>
          <p>
            Upload one photo, pick a piece. Fitwise renders the try-on, then answers the question a mirror cannot:
            take your usual size, or go up one — decided from the garment&apos;s own measurements, with the numbers
            shown.
          </p>
        </div>
        <aside>
          <strong>Most returns are a sizing guess.</strong>
          A try-on shows you the garment. It still does not tell you whether the medium you always buy is the medium
          this brand cut, so you order both. Fitwise closes that half of the loop instead of stopping at a picture.
        </aside>
      </section>

      <Studio garments={GARMENTS} />

      <section className="grid-2">
        <div className="card">
          <h3>The verdict is arithmetic, and you can check it</h3>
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
          <h3>Credits and repeat requests</h3>
          <ul>
            <li>Uploading is free; only a finished try-on costs a credit, and a failure is refunded upstream.</li>
            <li>Results are cached per photo and garment in server memory. A cold start clears that cache.</li>
            <li>The credit count in the button is read from the API, not hardcoded.</li>
            <li>
              Retryable API errors use the same idempotency key to avoid creating another job.
            </li>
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
