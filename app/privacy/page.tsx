import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="wrap">
      <header className="top">
        <div className="wordmark">Fitwise <span>photo privacy</span></div>
        <div className="top-right">
          <Link className="chip" href="/">Studio →</Link>
          <Link className="chip" href="/widget">Store widget →</Link>
        </div>
      </header>

      <section className="hero">
        <div>
          <h1>Your photo, <em>your choice.</em></h1>
          <p>Fitwise is a local hackathon prototype. This notice describes what happens when you use its live try-on.</p>
        </div>
        <aside>
          <strong>Consent comes first</strong>
          Your photo is sent only after you confirm consent and choose a file. The saved example uses a synthetic adult model and does not upload your photo.
        </aside>
      </section>

      <section className="grid-2" aria-label="Photo handling">
        <div className="card">
          <h2>When you upload</h2>
          <p>Your browser makes a JPEG upload copy no larger than 1600 pixels on its longest side. This removes camera metadata such as location. The photo then passes through Fitwise&apos;s server to Clothsy AI to generate the virtual try-on.</p>
          <p>Fitwise does not save your photo as a file or create a shopper account. Its server keeps only temporary image IDs and result links in memory so repeat requests can be reused.</p>
        </div>
        <div className="card">
          <h2>How long it lasts</h2>
          <p>Clothsy AI says photos uploaded through its API are deleted within 35 days. The upload ID and try-on result link expire after about 24 hours. Fitwise&apos;s in-memory IDs and links disappear when its server restarts.</p>
          <p>A completed try-on is an AI-generated preview. Fit and colour can differ from the real garment.</p>
        </div>
      </section>

      <footer>
        <span>Read Clothsy AI&apos;s <a href="https://clothsyai.fabricvton.com/docs/api/images">API image-handling guide</a>.</span>
        <span>For a request about data held by Clothsy AI, email <a href="mailto:support@fabricvton.com">support@fabricvton.com</a>.</span>
      </footer>
    </main>
  );
}
