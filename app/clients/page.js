import { Head } from "../../components/UI";
import Link from "next/link";
import { CLIENTS } from "../../lib/data";

export const metadata = {
  title: "Clients & Sectors – M/S Dream Solutions",
  description:
    "Organizations, government bodies, factories, exam centers, and communities served by M/S Dream Solutions.",
};

export default function ClientsPage() {
  return (
    <main className="art-page">
      <div className="art-page-inner">
        <header className="art-page-hero art-page-hero--coverage">
          <div className="art-page-hero-inner">
            <div className="art-page-hero-copy">
              <div className="art-page-hero-kicker">
                <span className="art-index">11</span>CLIENTS / SECTORS
              </div>
              <h1>Built on trusted relationships.</h1>
              <p className="art-page-hero-lede">
                Supported institutional and government sectors across election offices, examination boards,
                universities, factories, residential complexes and community committees.
              </p>
              <div className="art-page-hero-actions">
                <Link className="ds-btn-signal art-btn-lg" href="/contact">
                  Start a conversation
                </Link>
                <Link className="ds-btn-glass art-btn-lg" href="/requests">
                  Submit institutional request
                </Link>
              </div>
            </div>
            <div className="art-page-hero-visual">
              <div className="art-hero-visual--coverage">
                {CLIENTS.slice(0, 6).map((item, i) => (
                  <div className="art-zone-tile" key={item}>
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    <strong>{item}</strong>
                    <span>Verified sector scope</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </header>
        <section className="art-section">
          <div className="art-section-head">
            <div>
              <div className="art-eyebrow">Supported sectors</div>
              <h2 className="art-section-title">No fabricated logos. Real operating contexts.</h2>
            </div>
          </div>
          <div className="art-sector-grid">
            {CLIENTS.map((item, i) => (
              <div className="art-sector-item" key={item}>
                <i>{String(i + 1).padStart(2, "0")}</i>
                {item}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
