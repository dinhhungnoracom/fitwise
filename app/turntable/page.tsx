import Link from "next/link";
import { Turntable } from "./Turntable";
import "./turntable.css";

export default function TurntablePage() {
  return <main className="wrap">
    <header className="top">
      <div className="wordmark">Fitwise <span>Fitting room</span></div>
      <nav className="top-right"><Link className="chip" href="/">Studio</Link><Link className="chip" href="/demo">Photo try-on</Link></nav>
    </header>
    <Turntable />
  </main>;
}
