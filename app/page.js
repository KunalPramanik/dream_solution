import React from "react";
import Link from "next/link";
import SceneLoader from "../components/SceneLoader";
import HeroCameraScene from "../components/3d/HeroCameraScene";
import LiveSurveillanceMatrix from "../components/LiveSurveillanceMatrix";
import {
  HomeServiceSearchFilter,
  HomeFaqAccordion,
} from "../components/home/HomeInteractiveSections";
import {
  CameraExplodedStory,
  DayNightIllustration,
} from "../components/3d/ViewfinderShowcase";
import { CO } from "../lib/data";

const DEMO_FRAMES = [
  { name: "CAM 01 / ENTRANCE", status: "DEMO / SIMULATED", note: "Preview only · Not a customer connection" },
  { name: "CAM 02 / CORRIDOR", status: "DEMO / SIMULATED", note: "Preview only · Not a customer connection" },
  { name: "CAM 03 / PERIMETER", status: "DEMO / SIMULATED", note: "Preview only · Not a customer connection" },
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

export default function Home() {
  return (
    <>
      <SceneLoader />

      {/* Cinematic Hero (Figma Node 3:3446) */}
      <section
        className="hero"
        data-scene="showcase"
        style={{
          minHeight: "auto",
          paddingTop: "clamp(96px, 11vw, 132px)",
          paddingBottom: "clamp(48px, 6vw, 80px)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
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
              fontSize: "clamp(40px, 5.4vw, 76px)",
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
              fontSize: "clamp(15px, 1.3vw, 17px)",
              lineHeight: 1.45,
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

          <p style={{ margin: 0, fontSize: 12, fontWeight: 500, color: "var(--color-text-muted)", letterSpacing: "0.04em" }}>
            West Bengal &nbsp;/&nbsp; Pan-India operations
          </p>
        </div>

        {/* 3D Camera Scene with Perspective Tilt & Floating Glass Badge */}
        <div style={{ display: "flex", justifyContent: "center", width: "100%" }}>
          <HeroCameraScene />
        </div>
      </section>

      {/* Proprietorship Trust Strip (Figma Node 3:3513) */}
      <section
        className="ds-trust-band"
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "clamp(36px, 5vw, 64px) var(--site-pad-x)",
        }}
      >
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
              lineHeight: 1.45,
              maxWidth: 720,
            }}
          >
            A considered approach to security, supported by people on the ground. Administered by{" "}
            <b>{CO.owner}</b> ({CO.name}).
          </p>
        </div>
      </section>

      {/* 01 / FIND YOUR SOLUTION (Figma Node 3:3516) */}
      <section
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "clamp(48px, 6vw, 80px) var(--site-pad-x)",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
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

        <HomeServiceSearchFilter />
      </section>

      {/* 01B / HOW BOOKING WORKS (3-Step Sequence per INSTRUCTIONS.md §6) */}
      <section
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "0 var(--site-pad-x) clamp(48px, 6vw, 80px)",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <div
          className="glass--strong"
          style={{
            padding: "clamp(24px, 3vw, 36px)",
            borderRadius: 16,
            border: "1px solid var(--color-border-subtle)",
            background: "var(--color-surface)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginBottom: 24 }}>
            <div>
              <p className="ds-kicker" style={{ marginBottom: 6 }}>HOW BOOKING WORKS</p>
              <h2 style={{ margin: 0, fontSize: "clamp(24px, 3vw, 36px)", fontWeight: 600, color: "var(--color-text)" }}>
                Book a site visit in three simple steps.
              </h2>
            </div>
            <Link href="/booking" className="ds-btn-signal">
              Book a site visit
            </Link>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            {[
              {
                step: "01",
                title: "Choose place & cameras",
                desc: "Select rental or permanent setup, camera count (or \"Not sure\"), and optional 3D camera placement.",
              },
              {
                step: "02",
                title: "Share address & date",
                desc: "Enter your site location, preferred visit date, and contact number.",
              },
              {
                step: "03",
                title: "Get booking reference",
                desc: "Receive an instant BK- reference number while our team confirms your on-site visit.",
              },
            ].map((item) => (
              <div
                key={item.step}
                style={{
                  padding: 18,
                  borderRadius: 12,
                  background: "var(--color-bg)",
                  border: "1px solid var(--color-border-subtle)",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--color-primary)", marginBottom: 6 }}>
                  STEP {item.step}
                </div>
                <div style={{ fontSize: 17, fontWeight: 700, color: "var(--color-text)", marginBottom: 6 }}>
                  {item.title}
                </div>
                <p style={{ margin: 0, fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 / SEE THE PICTURE (Figma Node 3:3541) */}
      <section
        className="ds-section-band"
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "clamp(48px, 6vw, 80px) var(--site-pad-x)",
        }}
      >
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <p className="ds-kicker">02 / SEE THE PICTURE</p>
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
              Clarity in every frame.
            </h2>
            <p style={{ margin: 0, fontSize: 16, color: "var(--color-text-muted)" }}>
              A simulated view of the monitoring experience.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {DEMO_FRAMES.map((frame) => (
              <div key={frame.name} className="ds-demo-feed-card">
                <div style={{ fontSize: 11, fontWeight: 600, color: "#64ead3", display: "flex", alignItems: "center" }}>
                  <span className="ds-rec-dot" />
                  {frame.status}
                </div>
                <div style={{ fontSize: 28, color: "#315866", letterSpacing: "0.25em", userSelect: "none" }}>
                  ╱ ╱ ╱ ╱ ╱
                </div>
                <div style={{ marginTop: "auto" }}>
                  <div style={{ fontSize: 15, fontWeight: 500, color: "#eef8f9", marginBottom: 4 }}>
                    {frame.name}
                  </div>
                  <div style={{ fontSize: 11, color: "#a3bac3" }}>
                    {frame.note}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <LiveSurveillanceMatrix />
        </div>
      </section>

      {/* 03 / COMPARE APPROACHES (Figma Node 3:3561) */}
      <section
        data-scene="ambient"
        style={{
          minHeight: "auto",
          padding: "clamp(48px, 6vw, 80px) var(--site-pad-x)",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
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

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
          }}
        >
          {COMPARISON_CARDS.map((item) => (
            <div key={item.title} className="ds-figma-card glass--strong" data-scene-avoid>
              <h3 style={{ margin: 0, fontSize: 22, fontWeight: 600, color: "var(--color-text)" }}>
                {item.title}
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {item.points.map((pt) => (
                  <p key={pt} style={{ margin: 0, fontSize: 14, color: "var(--color-text-muted)" }}>
                    — &nbsp;{pt}
                  </p>
                ))}
              </div>
              <div style={{ marginTop: "auto", paddingTop: 6 }}>
                <Link
                  href={item.href}
                  className={item.highlighted ? "ds-btn-signal" : "ds-btn-glass"}
                >
                  Explore services ↗
                </Link>
              </div>
            </div>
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

      {/* 04 / GOOD TO KNOW (Figma Node 3:3586) */}
      <section
        className="ds-section-band"
        data-scene="quiet"
        style={{
          minHeight: "auto",
          padding: "clamp(48px, 6vw, 80px) var(--site-pad-x)",
        }}
      >
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 }}>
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
