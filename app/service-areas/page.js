import Link from "next/link";
import { Head, Card } from "../../components/UI";
import { CO } from "../../lib/data";

export const metadata = {
  title: "Service Areas – West Bengal & Pan-India Operations | M/S Dream Solutions",
  description:
    "District-by-district CCTV installation and rental coverage across Purba Bardhaman, Kolkata, Howrah, Hooghly, Durgapur, Siliguri, and pan-India election/exam deployments.",
};

const COVERAGE_ZONES = [
  {
    code: "HQ · PURBA BARDHAMAN",
    title: "Purbasthali, Kalna, Katwa & Bardhaman",
    detail:
      "Same-day site surveys, permanent home/shop wiring, and rapid technician dispatch from our Purbasthali headquarters.",
  },
  {
    code: "SOUTH BENGAL",
    title: "Kolkata, Howrah, Hooghly, Nadia & 24 Parganas",
    detail: "Commercial showrooms, offices, factories, Puja pandals, and residential apartment CCTV installations.",
  },
  {
    code: "INDUSTRIAL BELT",
    title: "Durgapur, Asansol, Paschim Bardhaman & Bankura",
    detail: "Heavy-duty IP67 outdoor bullet arrays, warehouse NVR racks, and perimeter night-vision monitoring.",
  },
  {
    code: "NORTH BENGAL & PAN-INDIA",
    title: "Siliguri, Malda, Murshidabad & Multi-State Projects",
    detail:
      "Dedicated mobile engineering crews for Parliamentary/Assembly elections, university exams, and large institutional venues.",
  },
];

export default function ServiceAreasPage() {
  return (
    <main className="art-page">
      <div className="art-page-inner">
        <header className="art-page-hero art-page-hero--coverage">
          <div className="art-page-hero-inner">
            <div className="art-page-hero-copy">
              <div className="art-page-hero-kicker">
                <span className="art-index">13</span>SERVICE AREAS
              </div>
              <h1>Local accountability. Pan-India reach.</h1>
              <p className="art-page-hero-lede">
                Headquartered in Purbasthali, with coverage across West Bengal and pan-India election and examination
                deployments.
              </p>
              <div className="art-page-hero-actions">
                <Link className="ds-btn-signal art-btn-lg" href="/booking">
                  Check site availability
                </Link>
                <Link className="ds-btn-glass art-btn-lg" href="/packages">
                  Estimate setup
                </Link>
              </div>
            </div>
            <div className="art-page-hero-visual">
              <div className="art-hero-visual--coverage">
                {COVERAGE_ZONES.map((zone, i) => (
                  <div className="art-zone-tile" key={zone.code}>
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    <strong>{zone.title}</strong>
                    <span>{zone.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </header>
        <section className="art-section">
          <div className="art-zone-list">
            {COVERAGE_ZONES.map((zone, i) => (
              <article className="art-zone-row" key={zone.code}>
                <div className="art-zone-num">{String(i + 1).padStart(2, "0")}</div>
                <div>
                  <div className="art-zone-kicker">{zone.code}</div>
                  <h3>{zone.title}</h3>
                </div>
                <p>{zone.detail}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
