import React from "react";
import Link from "next/link";
import SceneLoader from "../components/SceneLoader";
import HeroCameraScene from "../components/3d/HeroCameraScene";
import HowItWorksSection from "../components/home/HowItWorksSection";
import {
  HomeServiceSearchFilter,
  HomeFaqAccordion,
} from "../components/home/HomeInteractiveSections";
import {
  CameraExplodedStory,
  DayNightIllustration,
} from "../components/3d/ViewfinderShowcase";
import { Reveal } from "../components/motion/MotionKit";
import { GlassPanel } from "../components/ui/index";
import { listCameras } from "../lib/catalog/camera-catalog";
import { CO } from "../lib/data";

const DEPLOYMENT_COVERAGE = [
  {
    code: "01 / COMMERCIAL & RETAIL",
    title: "Shops, offices & warehouses",
    desc: "Structured indoor dome and outdoor bullet camera layouts with clean NVR cabling and local recording.",
    href: "/services",
  },
  {
    code: "02 / ELECTION & EXAM VENUES",
    title: "Temporary high-compliance setups",
    desc: "Rapid deployment, on-site technicians, and power-backed recording for booths, centres, and public halls.",
    href: "/services",
  },
  {
    code: "03 / HOME & EVENTS",
    title: "Residences, Puja & festivals",
    desc: "Weather-sealed night-vision coverage and short-term rental packages installed and removed on schedule.",
    href: "/packages",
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
        <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
          <p className="ds-kicker">SECURITY, SEEN DIFFERENTLY</p>

          <h1
            className="ds-hero-title-anim"
            style={{
              margin: 0,
              fontSize: "clamp(38px, 5.2vw, 72px)",
              fontWeight: 600,
              lineHeight: 1.12,
              textTransform: "none",
              color: "var(--color-text)",
              letterSpacing: "-0.02em",
            }}
          >
            Every angle.
            <br />
            Under control.
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: "clamp(16px, 1.3vw, 18px)",
              lineHeight: 1.5,
              color: "var(--color-text-muted)",
              maxWidth: 560,
            }}
          >
            Surveillance, deployment and technical support. One connected view from planning to operations.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 4 }}>
            <Link href="/booking" className="ds-btn-signal">
              Book a site visit
            </Link>
            <Link href="/packages" className="ds-btn-glass">
              Plan my cameras
            </Link>
          </div>

          <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "var(--color-text-muted)", letterSpacing: "0.04em" }}>
            West Bengal &nbsp;/&nbsp; Pan-India operations
          </p>
        </div>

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
              <Reveal key={item.code} delay={idx * 70}>
                <GlassPanel className="glass--strong" data-scene-avoid style={{ padding: 24, height: "100%", display: "flex", flexDirection: "column", gap: 12 }}>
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
                </GlassPanel>
              </Reveal>
            ))}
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
            <Reveal key={item.title} delay={idx * 70}>
              <GlassPanel className="glass--strong" data-scene-avoid style={{ padding: 24, height: "100%", display: "flex", flexDirection: "column", gap: 16 }}>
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
              </GlassPanel>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 03B / CAMERA ENGINEERING & DAY/NIGHT ILLUSTRATION (auto-hidden when real photos absent) */}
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
