import Link from "next/link";
import { Card } from "../components/UI";
import Counter from "../components/Counter";
import LiveSurveillanceMatrix from "../components/LiveSurveillanceMatrix";
import { SERVICES, STATS, BRANDS } from "../lib/data";

export default function Home() {
  return (
    <>
      <section className="hero">
        <span className="tag">WEST BENGAL &amp; ALL INDIA SURVEILLANCE</span>
        <h1>
          We watch.
          <br />
          <em>You rest.</em>
        </h1>
        <p className="l">
          CCTV rental and permanent installation for elections, board &amp; university exams, factories, homes, and festival pujas. Authentic CP Plus, TrueView, NexusView, Hikvision, and Dahua systems.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
          <Link className="btn" href="/contact">
            Book Now
          </Link>
          <Link className="btn o" href="/services">
            Explore Services
          </Link>
          <Link className="btn o" href="/packages">
            Build Package &amp; Estimate →
          </Link>
        </div>
      </section>

      <div className="mq">
        <div>
          {Array(4)
            .fill("CP PLUS ◆ TRUEVIEW ◆ HIKVISION ◆ DAHUA ◆ ELECTION ALL INDIA ◆ EXAM WEBCASTING ◆ FACTORY NVR ◆ ")
            .join("")}
        </div>
      </div>

      <section style={{ minHeight: "auto", paddingTop: 40, paddingBottom: 40 }}>
        <h2>Live Surveillance Feeds &amp; Operations</h2>
        <p className="l">
          Simulated 15-second real-life CCTV feeds across polling booths, highway police nakas, board examination halls, festival puja pandals, and industrial complexes.
        </p>
        <LiveSurveillanceMatrix />
      </section>

      <section>
        <h2>What we do</h2>
        <div className="grid">
          {SERVICES.slice(0, 6).map((s, i) => (
            <Card key={s.t} cam={"CAM 0" + (i + 1)} t={s.t}>
              <p>{s.d}</p>
              <div style={{ marginTop: "auto", paddingTop: 16 }}>
                <Link
                  href={`/packages?service=${s.id}&mode=${s.defaultMode}&scale=${s.defaultScale}&rec=${encodeURIComponent(s.defaultSys)}&mp=${s.defaultMp}`}
                  style={{ fontSize: 13, fontWeight: 600, color: "var(--a)", textDecoration: "none" }}
                >
                  Configure {s.t.split(" ")[0]} Package →
                </Link>
              </div>
            </Card>
          ))}
        </div>
        <div style={{ marginTop: 24 }}>
          <Link className="btn" href="/services">
            View All Services &amp; System Recommendations →
          </Link>
        </div>
      </section>

      <section>
        <h2>
          Surveillance in numbers
        </h2>
        <div className="stats">
          {STATS.map(([n, s, l]) => (
            <div key={l}>
              <Counter n={n} s={s} />
              <span>{l}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 28 }}>
          <h3 style={{ fontSize: 16, marginBottom: 10, color: "var(--mut)" }}>Authorized Hardware Brands</h3>
          <div className="chips">
            {BRANDS.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
