import React from "react";
import Link from "next/link";
import SceneLoader from "../components/SceneLoader";
import { Card } from "../components/UI";
import Counter from "../components/Counter";
import LiveSurveillanceMatrix from "../components/LiveSurveillanceMatrix";
import {
  HomeServiceSearchFilter,
  HomeFaqAccordion,
} from "../components/home/HomeInteractiveSections";
import { SERVICES, STATS, BRANDS, CO } from "../lib/data";

export default function Home() {
  return (
    <>
      <SceneLoader />
      {/* Hero Section */}
      <section className="hero" data-scene="showcase">
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12, flexWrap: "wrap" }}>
          <span className="tag">WEST BENGAL &amp; PAN-INDIA SURVEILLANCE</span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: 4,
              background: "rgba(37, 211, 102, 0.15)",
              color: "var(--success)",
              border: "1px solid var(--success)",
            }}
          >
            ✓ VERIFIED PROPRIETORSHIP
          </span>
        </div>

        <h1>
          We watch.
          <br />
          <em>You rest.</em>
        </h1>
        <p className="l" style={{ maxWidth: 680 }}>
          High-definition CCTV rental and permanent security installation across West Bengal: election webcasting, university examination centers, industrial factories, and festival pandals. Operated under official administration of <b>{CO.owner}</b>.
        </p>

        {/* Dual Primary Action CTAs */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 14 }}>
          <Link className="btn" href="/packages" style={{ minHeight: 46, padding: "0 22px" }}>
            Get Instant Estimate →
          </Link>
          <Link className="btn o" href="/booking" style={{ minHeight: 46, padding: "0 22px" }}>
            Book Site Visit
          </Link>
          <Link className="btn o" href="/services" style={{ minHeight: 46, padding: "0 20px" }}>
            Explore Services
          </Link>
        </div>

        {/* Real Trust Strip (Glassdoor-Style Verified Metrics from DB/Config) */}
        <div
          className="hero-trust-strip"
          style={{
            marginTop: 36,
            padding: "16px 20px",
            background: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(8px)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 16,
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Registered Entity
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>{CO.name}</div>
            <div style={{ fontSize: 11, color: "var(--primary)" }}>{CO.owner} (Proprietor)</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Operational Reach
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>23 Districts of WB</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Pan-India Election Reserves</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Hardware Fleet
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>1,200+ Active Units</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>CP Plus • TrueView • Hikvision</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Compliance Standards
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text)" }}>WBFS &amp; ISO 18004</div>
            <div style={{ fontSize: 11, color: "var(--success)" }}>Field QR Duty Badges</div>
          </div>
        </div>
      </section>

      {/* Ticker marquee */}
      <div className="mq">
        <div>
          {Array(4)
            .fill("CP PLUS ◆ TRUEVIEW ◆ HIKVISION ◆ DAHUA ◆ ELECTION ALL INDIA ◆ EXAM WEBCASTING ◆ FACTORY NVR ◆ ")
            .join("")}
        </div>
      </div>

      {/* Glassdoor-Style Service & Package Search Filter */}
      <section data-scene="ambient" style={{ minHeight: "auto", paddingTop: 32, paddingBottom: 16 }}>
        <HomeServiceSearchFilter />
      </section>

      {/* Live Surveillance Operations */}
      <section data-scene="ambient" style={{ minHeight: "auto", paddingTop: 20, paddingBottom: 40 }}>
        <h2>Live Surveillance Operations &amp; Feeds</h2>
        <p className="l">
          Simulated real-time CCTV operations across polling booths, highway nakas, university exam centers, and industrial yards.
        </p>
        <LiveSurveillanceMatrix />
      </section>

      {/* Compare Core Packages Cards */}
      <section data-scene="ambient" style={{ minHeight: "auto", paddingTop: 20, paddingBottom: 40 }}>
        <h2>Compare Popular Surveillance Solutions</h2>
        <p className="l">
          Transparent, pre-configured packages tailored for high-stakes government operations, heavy industry, and small businesses.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
          {/* Card 1: Election & Exam */}
          <div
            className="glass--strong"
            data-scene-avoid
            style={{
              padding: 24,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span
              style={{
                alignSelf: "flex-start",
                fontSize: 11,
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: 4,
                background: "rgba(11, 95, 209, 0.15)",
                color: "var(--color-primary)",
                marginBottom: 12,
              }}
            >
              GOVT &amp; INSTITUTIONAL SLA
            </span>
            <h3 style={{ margin: "0 0 8px", fontSize: 18, color: "var(--color-text)", fontWeight: 600 }}>
              Election &amp; Board Exam Webcasting
            </h3>
            <p style={{ fontSize: 14, color: "var(--color-text-muted)", margin: "0 0 16px", lineHeight: 1.6 }}>
              High-throughput 4G dual-carrier streaming with dual-disk NVR local redundancy and battery backup for continuous auditing.
            </p>
            <ul style={{ fontSize: 14, color: "var(--color-text)", paddingLeft: 18, lineHeight: 1.8, margin: "0 0 20px" }}>
              <li>16 to 64 IP cameras (4MP / 5MP)</li>
              <li>Multi-SIM 4G carrier failover router</li>
              <li>Official QR verified on-site operator</li>
              <li>24/7 strongroom custody compliance</li>
            </ul>
            <div style={{ marginTop: "auto" }}>
              <Link
                href="/packages?service=election-surveillance&mode=Rent&scale=Bulk"
                className="btn"
                style={{ width: "100%", justifyContent: "center" }}
              >
                Configure Election Setup →
              </Link>
            </div>
          </div>

          {/* Card 2: Factory & Industrial */}
          <div
            className="glass--strong"
            data-scene-avoid
            style={{
              padding: 24,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span
              style={{
                alignSelf: "flex-start",
                fontSize: 11,
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: 4,
                background: "rgba(10, 124, 116, 0.15)",
                color: "var(--color-accent)",
                marginBottom: 12,
              }}
            >
              INDUSTRIAL GRADE
            </span>
            <h3 style={{ margin: "0 0 8px", fontSize: 18, color: "var(--color-text)", fontWeight: 600 }}>
              Heavy Factory &amp; Warehouse Security
            </h3>
            <p style={{ fontSize: 14, color: "var(--color-text-muted)", margin: "0 0 16px", lineHeight: 1.6 }}>
              Weatherproof IP67 bullet cameras with night-vision infrared, automated thermal tripwire, and multi-channel central monitoring.
            </p>
            <ul style={{ fontSize: 14, color: "var(--color-text)", paddingLeft: 18, lineHeight: 1.8, margin: "0 0 20px" }}>
              <li>8 to 32 IP67 weatherproof cameras</li>
              <li>Surveillance-grade 2TB/4TB WD Purple HDD</li>
              <li>Heavy-duty junction boxes &amp; conduits</li>
              <li>Quarterly maintenance SLA included</li>
            </ul>
            <div style={{ marginTop: "auto" }}>
              <Link
                href="/packages?service=factory-industrial&mode=Permanent"
                className="btn o"
                style={{ width: "100%", justifyContent: "center" }}
              >
                Estimate Industrial Setup →
              </Link>
            </div>
          </div>

          {/* Card 3: Residential & Commercial */}
          <div
            className="glass--strong"
            data-scene-avoid
            style={{
              padding: 24,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span
              style={{
                alignSelf: "flex-start",
                fontSize: 11,
                fontWeight: 700,
                padding: "3px 8px",
                borderRadius: 4,
                background: "rgba(138, 83, 0, 0.15)",
                color: "var(--color-warning)",
                marginBottom: 12,
              }}
            >
              RESIDENTIAL &amp; RETAIL
            </span>
            <h3 style={{ margin: "0 0 8px", fontSize: 18, color: "var(--color-text)", fontWeight: 600 }}>
              Smart Home &amp; Shop Package
            </h3>
            <p style={{ fontSize: 14, color: "var(--color-text-muted)", margin: "0 0 16px", lineHeight: 1.6 }}>
              Compact dome and bullet surveillance with instant mobile smartphone live alerts, two-way audio, and clean concealed wiring.
            </p>
            <ul style={{ fontSize: 14, color: "var(--color-text)", paddingLeft: 18, lineHeight: 1.8, margin: "0 0 20px" }}>
              <li>2 to 4 Ultra HD cameras (CP Plus / TrueView)</li>
              <li>Direct mobile app streaming (Android / iOS)</li>
              <li>Motion detection push notifications</li>
              <li>Full warranty &amp; prompt technician support</li>
            </ul>
            <div style={{ marginTop: "auto" }}>
              <Link
                href="/packages?service=home-installation&mode=Permanent"
                className="btn o"
                style={{ width: "100%", justifyContent: "center" }}
              >
                Estimate Home Package →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works 4-Step Pipeline per 06 §3.3-C */}
      <section data-scene="ambient" style={{ minHeight: "auto", paddingTop: 20, paddingBottom: 40 }}>
        <h2>How It Works: Seamless 4-Step Deployment</h2>
        <p className="l">
          From first estimate to active surveillance feeds and 24/7 operational support.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          {[
            {
              step: "01",
              title: "Online Estimate",
              desc: "Select camera megapixels, brand, and rental days with instant transparent GST pricing.",
            },
            {
              step: "02",
              title: "Site Survey & Route",
              desc: "Our field engineers survey entry gates, blind spots, and cable routes at the venue.",
            },
            {
              step: "03",
              title: "Rapid Commissioning",
              desc: "Camera mounting, power backup wiring, live stream aiming, and recording verification.",
            },
            {
              step: "04",
              title: "24/7 Watch & Handover",
              desc: "Continuous monitoring, encrypted custody, and QR verified pass technicians on call.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="glass--strong"
              data-scene-avoid
              style={{
                padding: 24,
              }}
            >
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: "var(--color-primary)",
                  fontFamily: "var(--font-mono)",
                  marginBottom: 8,
                }}
              >
                {item.step}
              </div>
              <h3 className="step-title" style={{ fontSize: 18, fontWeight: 600, color: "var(--color-text)", marginBottom: 8 }}>
                {item.title}
              </h3>
              <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6, margin: 0 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Services Grid */}
      <section data-scene="ambient">
        <h2>What we do</h2>
        <div className="grid">
          {SERVICES.slice(0, 6).map((s, i) => (
            <Card key={s.t} cam={"CAM 0" + (i + 1)} t={s.t}>
              <p>{s.d}</p>
              <div style={{ marginTop: "auto", paddingTop: 16 }}>
                <Link
                  href={`/packages?service=${s.id}&mode=${s.defaultMode}&scale=${s.defaultScale}&rec=${encodeURIComponent(s.defaultSys)}&mp=${s.defaultMp}`}
                  style={{ fontSize: 14, fontWeight: 600, color: "var(--color-primary)", textDecoration: "none" }}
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

      {/* Verified Numbers & Brands */}
      <section data-scene="ambient">
        <h2>Surveillance in numbers</h2>
        <div className="stats">
          {STATS.map(([n, s, l]) => (
            <div key={l}>
              <Counter n={n} s={s} />
              <span>{l}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 28 }}>
          <h3 style={{ fontSize: 16, marginBottom: 10, color: "var(--color-text-muted)" }}>Authorized Hardware Brands</h3>
          <div className="chips">
            {BRANDS.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section data-scene="quiet" style={{ paddingTop: 20, paddingBottom: 60 }}>
        <h2 style={{ textAlign: "center" }}>Frequently Asked Questions</h2>
        <p className="l" style={{ textAlign: "center", marginBottom: 32 }}>
          Clear answers about rental periods, deposits, election webcasting, and technician verification.
        </p>
        <HomeFaqAccordion />
      </section>
    </>
  );
}
