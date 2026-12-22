import React from "react";
import Link from "next/link";
import SceneLoader from "../components/SceneLoader";
import HeroCameraScene from "../components/3d/HeroCameraScene";
import HomeHeroCopy from "../components/home/HomeHeroCopy";
import HowItWorksSection from "../components/home/HowItWorksSection";
import {
  HomeServiceSearchFilter,
  HomeFaqAccordion,
} from "../components/home/HomeInteractiveSections";
import {
  CameraExplodedStory,
  DayNightIllustration,
} from "../components/3d/ViewfinderShowcase";
import SurveillanceHub3D from "../components/3d/SurveillanceHub3D";
import { Reveal, BentoGlassCard } from "../components/motion/MotionKit";
import { listCameras } from "../lib/catalog/camera-catalog";
import { CO } from "../lib/data";

const DEPLOYMENT_COVERAGE = [
  {
    code: "01 / COMMERCIAL & RETAIL",
    title: "Shops, offices & architectural spaces",
    desc: "Structured indoor dome and outdoor bullet camera layouts with clean NVR cabling and local recording.",
    href: "/business-security",
    image: "/assets/showcase/arch-interior.jpg",
  },
  {
    code: "02 / ELECTION & EXAM VENUES",
    title: "Temporary high-compliance command",
    desc: "Rapid deployment, on-site technicians, and power-backed recording for booths, centres, and public halls.",
    href: "/election-cctv",
    image: "/assets/showcase/command-vault.jpg",
  },
  {
    code: "03 / LIVE TELEMETRY & HOME",
    title: "Residences, Puja & remote monitoring",
    desc: "Weather-sealed night-vision coverage, short-term rental packages, and real-time operational oversight.",
    href: "/home-security",
    image: "/assets/showcase/portal-3d-hud.jpg",
  },
];

const COMPARISON_CARDS = [
  {
    title: "Permanent systems",
    points: ["Fixed monitoring needs", "System configuration", "Technical support"],
    href: "/services",
    highlighted: false,
  },
  {
    title: "Venue deployment",
    points: ["Election / exam context", "Venue coordination", "Equipment manifest"],
    href: "/services",
    highlighted: true,
  },
  {
    title: "Rental configuration",
    points: ["Temporary requirements", "Hardware selection", "Readiness evaluation"],
    href: "/services",
    highlighted: false,
  },
];

export default async function Home() {
  let heroPhoto = null;
  let heroLabel = null;
  try {
    const cameras = await listCameras();
    const featured = cameras.find((cam) => Array.isArray(cam.photos) && cam.photos.length > 0);
    if (featured) {
      heroPhoto = featured.photos[0];
      heroLabel = `${featured.brand} ${featured.name}`.trim();
    }
  } catch {
    // Database may be unreachable during static build; fallback to abstract Viewfinder stage
  }

  return (
    <>
      <SceneLoader />

      {/* Clear Glass Hero */}
      <section
        className="hero"
        data-scene="showcase"
        style={{
          minHeight: "auto",
          paddingTop: "clamp(96px, 11vw, 132px)",
          paddingBottom: "clamp(48px, 6vw, 80px)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
          gap: "clamp(28px, 4vw, 48px)",
          alignItems: "center",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <HomeHeroCopy />

        {/* Interactive Clear Glass Stage (real camera photo when supplied, abstract Viewfinder otherwise) */}
        <div style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <HeroCameraScene heroPhoto={heroPhoto} heroLabel={heroLabel} />
        </div>
      </section>

      {/* Proprietorship Trust Strip */}
      <section
        className="ds-trust-band"
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "clamp(36px, 5vw, 64px) var(--site-pad-x)",
        }}
      >
        <Reveal>
          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              display: "flex",
              flexWrap: "wrap",
              gap: "clamp(16px, 3vw, 48px)",
              alignItems: "center",
            }}
          >
            <div style={{ minWidth: 240, maxWidth: 320 }}>
              <p className="ds-kicker" style={{ lineHeight: 1.45 }}>
                A PROPRIETORSHIP.
                <br />
                A PERSONAL COMMITMENT.
              </p>
            </div>
            <p
              style={{
                margin: 0,
                fontSize: "clamp(16px, 1.5vw, 18px)",
                fontWeight: 500,
                color: "var(--color-text)",
                lineHeight: 1.5,
                maxWidth: 720,
              }}
            >
              A considered approach to security, supported by people on the ground. Administered by{" "}
              <b>{CO.owner}</b> ({CO.name}).
            </p>
          </div>
        </Reveal>
      </section>

      {/* 01 / FIND YOUR SOLUTION */}
      <section
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "clamp(48px, 6vw, 80px) var(--site-pad-x)",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <Reveal>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 28 }}>
            <p className="ds-kicker">01 / FIND YOUR SOLUTION</p>
            <h2
              style={{
                margin: 0,
                fontSize: "clamp(30px, 4vw, 52px)",
                fontWeight: 600,
                textTransform: "none",
                lineHeight: 1.2,
                color: "var(--color-text)",
              }}
            >
              Built around your environment.
            </h2>
            <p style={{ margin: 0, fontSize: 16, color: "var(--color-text-muted)" }}>
              Explore the service areas in the supplied inventory.
            </p>
          </div>
        </Reveal>

        <HomeServiceSearchFilter />
      </section>

      {/* 01B / HOW IT WORKS (3-Step Scroll Line + Moving Marker) */}
      <HowItWorksSection />

      {/* 02 / DEPLOYMENT COVERAGE */}
      <section
        className="ds-section-band"
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "clamp(48px, 6vw, 80px) var(--site-pad-x)",
        }}
      >
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", flexDirection: "column", gap: 28 }}>
          <Reveal>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <p className="ds-kicker">02 / DEPLOYMENT COVERAGE</p>
              <h2
                style={{
                  margin: 0,
                  fontSize: "clamp(30px, 4vw, 52px)",
                  fontWeight: 600,
                  textTransform: "none",
                  lineHeight: 1.2,
                  color: "var(--color-text)",
                }}
              >
                Clarity for every site type.
              </h2>
              <p style={{ margin: 0, fontSize: 16, color: "var(--color-text-muted)", maxWidth: 680 }}>
                Every deployment is surveyed on site before installation so blind spots, cable runs, and storage are planned accurately.
              </p>
            </div>
          </Reveal>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 20,
            }}
          >
            {DEPLOYMENT_COVERAGE.map((item, idx) => (
              <BentoGlassCard key={item.code} delay={idx * 70} className="glass--strong" data-scene-avoid>
                <div
                  style={{
                    borderRadius: 12,
                    overflow: "hidden",
                    height: 164,
                    border: "1px solid var(--color-border-subtle)",
                    marginBottom: 4,
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </div>
                <span className="ds-kicker" style={{ color: "var(--color-primary)" }}>
                  {item.code}
                </span>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "var(--color-text)" }}>
                  {item.title}
                </h3>
                <p style={{ margin: 0, fontSize: 16, color: "var(--color-text-muted)", lineHeight: 1.55 }}>
                  {item.desc}
                </p>
                <div style={{ marginTop: "auto", paddingTop: 10 }}>
                  <Link href={item.href} className="ds-btn-glass" style={{ minHeight: 44 }}>
                    Explore details
                  </Link>
                </div>
              </BentoGlassCard>
            ))}
          </div>

          {/* Live 3D Surveillance Network Visualization */}
          <div
            className="glass--strong"
            style={{
              marginTop: 28,
              padding: "clamp(20px, 3vw, 32px)",
              borderRadius: 18,
              border: "1px solid var(--color-border-subtle)",
              background: "var(--color-surface)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
              gap: 24,
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <span className="ds-kicker" style={{ color: "var(--color-primary)" }}>
                02B / COVERAGE ARCHITECTURE
              </span>
              <h3 style={{ margin: 0, fontSize: "clamp(22px, 2.8vw, 32px)", color: "var(--color-text)" }}>
                Connected Perimeter &amp; Command Radar
              </h3>
              <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.6, color: "var(--color-text-muted)" }}>
                Multi-camera nodes link directly into NVR/PoE storage and live command monitoring so every entry gate, corridor, and perimeter zone stays synchronized.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
                <Link href="/services" className="ds-btn-signal" style={{ minHeight: 44 }}>
                  Explore Coverage Services
                </Link>
                <Link href="/booking" className="ds-btn-glass" style={{ minHeight: 44 }}>
                  Book Site Survey
                </Link>
              </div>
            </div>
            <div
              style={{
                height: 260,
                borderRadius: 14,
                background: "var(--color-bg)",
                border: "1px solid var(--color-border-subtle)",
                overflow: "hidden",
              }}
            >
              <SurveillanceHub3D />
            </div>
          </div>
        </div>
      </section>

      {/* 03 / COMPARE APPROACHES */}
      <section
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "clamp(48px, 6vw, 80px) var(--site-pad-x)",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <Reveal>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 28 }}>
            <p className="ds-kicker">03 / COMPARE APPROACHES</p>
            <h2
              style={{
                margin: 0,
                fontSize: "clamp(30px, 4vw, 52px)",
                fontWeight: 600,
                textTransform: "none",
                lineHeight: 1.2,
                color: "var(--color-text)",
              }}
            >
              The right fit. Not more complexity.
            </h2>
          </div>
        </Reveal>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 20,
          }}
        >
          {COMPARISON_CARDS.map((item, idx) => (
            <BentoGlassCard key={item.title} delay={idx * 70} className="glass--strong" data-scene-avoid>
              <h3 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: "var(--color-text)" }}>
                {item.title}
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {item.points.map((pt) => (
                  <p key={pt} style={{ margin: 0, fontSize: 16, color: "var(--color-text-muted)" }}>
                    — &nbsp;{pt}
                  </p>
                ))}
              </div>
              <div style={{ marginTop: "auto", paddingTop: 6 }}>
                <Link
                  href={item.href}
                  className={item.highlighted ? "ds-btn-signal" : "ds-btn-glass"}
                >
                  Explore services
                </Link>
              </div>
            </BentoGlassCard>
          ))}
        </div>
      </section>

      {/* 03B / CAMERA ENGINEERING & DAY/NIGHT ILLUSTRATION */}
      <section
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "0 var(--site-pad-x) clamp(48px, 6vw, 80px)",
          maxWidth: 1440,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <CameraExplodedStory />
        <DayNightIllustration />
      </section>

      {/* 04 / GOOD TO KNOW */}
      <section
        className="ds-section-band"
        data-scene="quiet"
        style={{
          minHeight: "auto",
          padding: "clamp(48px, 6vw, 80px) var(--site-pad-x)",
        }}
      >
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 }}>
          <Reveal>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <p className="ds-kicker">04 / GOOD TO KNOW</p>
              <h2
                style={{
                  margin: 0,
                  fontSize: "clamp(30px, 4vw, 52px)",
                  fontWeight: 600,
                  textTransform: "none",
                  lineHeight: 1.2,
                  color: "var(--color-text)",
                }}
              >
                A clearer starting point.
              </h2>
            </div>
          </Reveal>

          <HomeFaqAccordion />
        </div>
      </section>

      {/* Brand Partners Ticker */}
      <div className="mq" style={{ margin: 0 }}>
        <div>
          {Array(4)
            .fill("CP PLUS ◆ TRUEVIEW ◆ HIKVISION ◆ DAHUA ◆ ELECTION ALL INDIA ◆ EXAM WEBCASTING ◆ FACTORY NVR ◆ ")
            .join("")}
        </div>
      </div>
    </>
  );
}
