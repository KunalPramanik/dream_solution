"use client";
import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

const HeroSpatialCarousel3D = dynamic(() => import("./HeroSpatialCarousel3D"), {
  ssr: false,
  loading: () => (
    <div className="art-hero-canvas" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ fontSize: 12, color: "var(--art-hero-muted)" }}>Initialising optical studio…</span>
    </div>
  ),
});

const MODES = [
  { id: "ptz", label: "PTZ 360°" },
  { id: "bullet", label: "Bullet Pro" },
  { id: "turret", label: "Turret 4K" },
];

/**
 * Crystal Optics signature hero — reference-led cinematic composition:
 * deep emerald optical stage, lime orbit rings, large camera render,
 * editorial headline and a compact capability rail.
 */
export default function HeroCameraScene({ heroPhoto = null, heroLabel = null }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [nightMode, setNightMode] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [viewDbPhoto, setViewDbPhoto] = useState(false);

  const activeMeta = MODES[selectedIdx] || MODES[0];

  const stepMode = (delta) => {
    setViewDbPhoto(false);
    setSelectedIdx((i) => (i + delta + MODES.length) % MODES.length);
  };

  const selectModeIdx = (idx) => {
    setViewDbPhoto(false);
    setSelectedIdx(idx);
  };

  const capabilities = [
    {
      icon: (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          aria-hidden="true"
        >
          <path d="M12 3 5 6v5c0 4.5 2.9 8.6 7 10 4.1-1.4 7-5.5 7-10V6l-7-3Z" />
          <path d="m9 12 2.2 2.2L15.5 10" />
        </svg>
      ),
      title: "24/7 Monitoring Support",
      sub: "Help & field response",
    },
    {
      icon: (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          aria-hidden="true"
        >
          <rect x="3" y="7" width="18" height="12" rx="2" />
          <path d="M7 7V5.5A1.5 1.5 0 0 1 8.5 4h7A1.5 1.5 0 0 1 17 5.5V7M7 12h.01M10.5 12h6" />
        </svg>
      ),
      title: "4G & NVR Architecture",
      sub: "Local + remote recording",
    },
    {
      icon: (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3.2" />
          <path d="M4 8.5h16M4 15.5h16M8.5 4v16M15.5 4v16" />
        </svg>
      ),
      title: "Authorized Hardware",
      sub: "Genuine brands & warranty",
    },
    {
      icon: (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5 19.5c.8-3.5 3.5-5.2 7-5.2s6.2 1.7 7 5.2" />
        </svg>
      ),
      title: "On-Site Field Engineers",
      sub: "Survey, install, maintain",
    },
  ];

  return (
    <section className="art-hero" data-scene="showcase" aria-label="Crystal Optics surveillance hero">
      <div className="art-hero-inner">
        <div className="art-hero-copy">
          <span className="art-pill">
            <i className="art-pill-dot" aria-hidden="true" />
            Crystal Optics · Surveillance Systems
          </span>

          <h1>
            Advanced CCTV
            <br />
            for a <span className="art-accent">Safer</span> World.
          </h1>

          <p className="art-hero-lede">
            Smart surveillance, trusted security and field-engineered CCTV — rental, installation and election
            webcasting across West Bengal and pan-India.
          </p>

          <div className="art-hero-actions">
            <Link href="/services" className="ds-btn-signal art-btn-lg">
              Explore Solutions
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link href="/booking" className="ds-btn-glass art-btn-lg">
              Book a Site Visit
            </Link>
            <Link href="/packages" className="art-link-arrow">
              Plan my cameras
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>

          <ul className="art-hero-note">
            <li>Proprietor-led field engineering</li>
            <li>GST-billed rentals</li>
            <li>West Bengal + pan-India</li>
          </ul>
        </div>

        <div className="art-hero-stage">
          <div className="art-hero-stage-tag">
            <i aria-hidden="true" />
            {viewDbPhoto ? "Catalog photo" : `0${selectedIdx + 1} / ${activeMeta.label}`}
          </div>

          <div className="art-hero-stage-controls">
            <button
              type="button"
              className="art-icon-btn"
              onClick={() => setNightMode((v) => !v)}
              aria-pressed={nightMode}
              aria-label="Toggle night vision lighting"
              title={nightMode ? "Daylight" : "Night IR"}
            >
              {nightMode ? "DAY" : "IR"}
            </button>
            <button
              type="button"
              className="art-icon-btn"
              onClick={() => {
                setViewDbPhoto(false);
                setExploded((v) => !v);
              }}
              aria-pressed={exploded}
              aria-label="Toggle exploded camera view"
              title={exploded ? "Assemble" : "Explode 3D"}
            >
              {exploded ? "ASM" : "EXP"}
            </button>
            {heroPhoto && (
              <button
                type="button"
                className="art-icon-btn"
                onClick={() => setViewDbPhoto((v) => !v)}
                aria-pressed={viewDbPhoto}
                aria-label="Toggle catalog photo"
                title="Catalog photo"
              >
                IMG
              </button>
            )}
          </div>

          <span className="art-orbit art-orbit--a" aria-hidden="true" />
          <span className="art-orbit art-orbit--b" aria-hidden="true" />

          <div className="art-hero-canvas">
            {viewDbPhoto && heroPhoto ? (
              <img src={heroPhoto} alt={heroLabel || "CCTV camera hardware"} loading="eager" />
            ) : (
              <HeroSpatialCarousel3D activeIndex={selectedIdx} nightMode={nightMode} exploded={exploded} height={460} />
            )}
          </div>

          <p className="art-hero-stage-drag">Drag to orbit · arrow keys</p>

          <div className="art-hero-switcher" role="tablist" aria-label="CCTV hardware switcher">
            <button
              type="button"
              className="art-switch-arrow"
              aria-label="Previous hardware view"
              onClick={() => stepMode(-1)}
            >
              ‹
            </button>
            {MODES.map((mode, idx) => (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={selectedIdx === idx && !viewDbPhoto}
                aria-label={mode.label}
                className={selectedIdx === idx && !viewDbPhoto ? "is-active" : ""}
                onClick={() => selectModeIdx(idx)}
              >
                {String(idx + 1).padStart(2, "0")}
              </button>
            ))}
            <button
              type="button"
              className="art-switch-arrow"
              aria-label="Next hardware view"
              onClick={() => stepMode(1)}
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <div className="art-capability-bar">
        {capabilities.map((item) => (
          <div className="art-capability" key={item.title}>
            <span className="art-capability-icon" aria-hidden="true">
              {item.icon}
            </span>
            <div>
              <strong>{item.title}</strong>
              <span>{item.sub}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
