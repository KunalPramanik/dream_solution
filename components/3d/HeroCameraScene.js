"use client";
import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

const HeroSpatialCarousel3D = dynamic(() => import("./HeroSpatialCarousel3D"), {
  ssr: false,
  loading: () => (
    <div style={{ height: 420, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>Initializing 3D Optical Studio…</span>
    </div>
  ),
});

const MODES = [
  {
    id: "orbit-ptz",
    index: "01",
    wordmark: "PTZ 360°",
    label: "3D PTZ Dome",
    category: "MOTORIZED OPTICS",
    model: "ptz",
    src: "/assets/showcase/ptz-dome-studio.jpg",
    glow: "radial-gradient(ellipse 75% 65% at 50% 48%, rgba(226, 193, 133, 0.14) 0%, rgba(155, 214, 255, 0.06) 42%, var(--color-bg) 82%)",
    specs: [
      { title: "360° Motorized Gimbal", sub: "DRAG OR ARROW KEYS TO ORBIT" },
      { title: "Crystal Smoked Dome", sub: "STUDIO CLEARCOAT OPTICS" },
      { title: "Exploded 4-Layer Stack", sub: "IR RING · BARREL · HOUSING" },
    ],
  },
  {
    id: "orbit-bullet",
    index: "02",
    wordmark: "BULLET PRO",
    label: "3D IP67 Bullet",
    category: "OUTDOOR PERIMETER",
    model: "bullet",
    src: "/assets/showcase/bullet-lens-studio.jpg",
    glow: "radial-gradient(ellipse 75% 65% at 50% 48%, rgba(155, 214, 255, 0.14) 0%, rgba(226, 193, 133, 0.07) 42%, var(--color-bg) 82%)",
    specs: [
      { title: "Anodized IP67 Barrel", sub: "MONSOON & DUST SEALED" },
      { title: "Dual-Light Optical Halo", sub: "NIGHT IR ILLUMINATION" },
      { title: "Wall & Pole Knuckle", sub: "SITE-SURVEY READY" },
    ],
  },
  {
    id: "orbit-turret",
    index: "03",
    wordmark: "TURRET 4K",
    label: "3D Eyeball Turret",
    category: "ARCHITECTURAL DOME",
    model: "turret",
    src: "/assets/showcase/ptz-dome-studio.jpg",
    glow: "radial-gradient(ellipse 75% 65% at 50% 48%, rgba(244, 246, 248, 0.10) 0%, rgba(226, 193, 133, 0.08) 42%, var(--color-bg) 82%)",
    specs: [
      { title: "Zero-Glare Eyeball", sub: "RECESSED IR ARRAY" },
      { title: "Wide Dynamic Range", sub: "ENTRANCE CONTRAST BALANCE" },
      { title: "Single-Cable PoE", sub: "CLEAN NVR DEPLOYMENT" },
    ],
  },
];

/**
 * Hero Camera Studio — Full-Bleed 3D Spatial Showcase
 * Mirrors the uploaded reference video composition:
 * - Seamless edge-to-edge studio backdrop (no boxy container border)
 * - Giant condensed display wordmark behind 3 simultaneous WebGL 3D cameras
 * - Floating frosted-glass spec pills + circular bottom switcher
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

  const readinessPct = Math.min(100, 48 + (selectedIdx > 0 ? 18 : 0) + (nightMode ? 17 : 0) + (exploded ? 17 : 0));

  return (
    <div
      className="ds-hero-stage ds-spatial-hero"
      style={{
        position: "relative",
        width: "100%",
        minHeight: "clamp(520px, 76vh, 690px)",
        padding: "clamp(84px, 8vw, 102px) var(--site-pad-x) clamp(20px, 2.5vw, 30px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        background: activeMeta.glow,
        transition: "background 480ms ease",
      }}
    >
      {/* Top Floating Glass HUD Row */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 12,
          position: "relative",
          zIndex: 4,
          maxWidth: 1440,
          width: "100%",
          margin: "0 auto",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span
            className="ds-glass-pill"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              minHeight: 36,
              padding: "0 14px",
              borderRadius: 999,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              background: "var(--color-glass)",
              backdropFilter: "blur(var(--glass-blur, 20px))",
              border: "1px solid var(--color-border-subtle)",
              color: "var(--color-text)",
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: nightMode ? "var(--color-danger)" : "var(--color-success)",
              }}
            />
            {nightMode ? "NIGHT IR ACTIVE" : `${activeMeta.index} · ${activeMeta.category}`}
          </span>

          <span
            aria-label={`Studio inspection readiness ${readinessPct}%`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              minHeight: 36,
              padding: "0 12px",
              borderRadius: 999,
              fontSize: 10,
              fontWeight: 700,
              background: "var(--color-glass)",
              backdropFilter: "blur(var(--glass-blur, 20px))",
              border: "1px solid var(--color-border-subtle)",
              color: "var(--color-text-muted)",
            }}
          >
            <span>READY {readinessPct}%</span>
            <span style={{ width: 38, height: 4, borderRadius: 999, background: "var(--color-surface-2)", overflow: "hidden", display: "inline-block" }}>
              <span style={{ width: `${readinessPct}%`, height: "100%", background: "var(--color-accent)", display: "block", transition: "width 280ms ease" }} />
            </span>
          </span>

          <span
            style={{
              fontSize: 10,
              fontWeight: 600,
              padding: "5px 10px",
              borderRadius: 999,
              background: "var(--color-glass)",
              color: "var(--color-text-muted)",
              border: "1px solid var(--color-border-subtle)",
            }}
          >
            Illustrative 3D Model
          </span>
        </div>

        {/* Top-Right Studio Controls + Floating Spec Stack */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setNightMode((v) => !v)}
              aria-pressed={nightMode}
              style={{
                minHeight: 44,
                padding: "0 14px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                border: "1px solid var(--color-border-subtle)",
                background: nightMode ? "var(--color-primary)" : "var(--color-glass)",
                color: nightMode ? "var(--color-on-primary)" : "var(--color-text)",
                backdropFilter: "blur(var(--glass-blur, 20px))",
              }}
            >
              {nightMode ? "Daylight" : "Night IR"}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewDbPhoto(false);
                setExploded((v) => !v);
              }}
              aria-pressed={exploded}
              style={{
                minHeight: 44,
                padding: "0 14px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                border: "1px solid var(--color-border-subtle)",
                background: exploded ? "var(--color-primary)" : "var(--color-glass)",
                color: exploded ? "var(--color-on-primary)" : "var(--color-text)",
                backdropFilter: "blur(var(--glass-blur, 20px))",
              }}
            >
              {exploded ? "Assemble" : "Explode 3D"}
            </button>
            {heroPhoto && (
              <button
                type="button"
                onClick={() => setViewDbPhoto((v) => !v)}
                aria-pressed={viewDbPhoto}
                style={{
                  minHeight: 44,
                  padding: "0 14px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  border: "1px solid var(--color-border-subtle)",
                  background: viewDbPhoto ? "var(--color-primary)" : "var(--color-glass)",
                  color: viewDbPhoto ? "var(--color-on-primary)" : "var(--color-text)",
                  backdropFilter: "blur(var(--glass-blur, 20px))",
                }}
              >
                {viewDbPhoto ? "3D Studio" : "Catalog Photo"}
              </button>
            )}
          </div>

          <div className="ds-spatial-specs">
            {activeMeta.specs.map((sp, spIdx) => (
              <div
                key={`${activeMeta.id}-${sp.title}`}
                className="ds-spec-enter"
                style={{
                  animationDelay: `${spIdx * 55}ms`,
                  padding: "8px 12px",
                  borderRadius: 12,
                  background: "var(--color-glass)",
                  border: "1px solid var(--color-border-subtle)",
                  backdropFilter: "blur(var(--glass-blur, 20px))",
                  minWidth: 205,
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text)", lineHeight: 1.25 }}>
                  {sp.title}
                </div>
                <div style={{ fontSize: 10, fontWeight: 600, color: "var(--color-text-muted)", marginTop: 2 }}>
                  {sp.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Central Full-Bleed 3D Stage + Giant Background Wordmark */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 1440,
          margin: "0 auto",
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 330,
        }}
      >
        <div
          key={`wm-${activeMeta.id}`}
          className="ds-wordmark-enter"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-display)",
            fontSize: "clamp(64px, 14vw, 188px)",
            fontWeight: 800,
            letterSpacing: "-0.04em",
            color: "var(--color-text)",
            opacity: 0.08,
            userSelect: "none",
            pointerEvents: "none",
            zIndex: 0,
            whiteSpace: "nowrap",
          }}
        >
          {activeMeta.wordmark}
        </div>

        <div style={{ width: "100%", position: "relative", zIndex: 2 }}>
          {viewDbPhoto && heroPhoto ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: 16 }}>
              <img
                src={heroPhoto}
                alt={heroLabel || "CCTV camera hardware"}
                loading="eager"
                style={{ width: "100%", maxHeight: 360, objectFit: "contain", display: "block" }}
              />
              {heroLabel && (
                <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)" }}>{heroLabel}</span>
              )}
            </div>
          ) : (
            <HeroSpatialCarousel3D
              activeIndex={selectedIdx}
              nightMode={nightMode}
              exploded={exploded}
              height={360}
            />
          )}
        </div>
      </div>

      {/* Bottom Floating Studio Footer: Headline + Circular Switcher + Quote CTA */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: 16,
          position: "relative",
          zIndex: 4,
          maxWidth: 1440,
          width: "100%",
          margin: "0 auto",
        }}
      >
        <div style={{ maxWidth: 420 }}>
          <h1
            style={{
              margin: 0,
              fontSize: "clamp(28px, 3.6vw, 46px)",
              fontWeight: 700,
              letterSpacing: "-0.025em",
              lineHeight: 1.05,
              color: "var(--color-text)",
            }}
          >
            Every angle. Under control.
          </h1>
          <p style={{ margin: "8px 0 0", fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
            CCTV rental, installation &amp; election webcasting across West Bengal and pan-India.
          </p>
        </div>

        {/* Bottom Circular Thumbnail Switcher */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }} role="tablist" aria-label="CCTV Hardware Switcher">
          <button
            type="button"
            aria-label="Previous hardware view"
            onClick={() => stepMode(-1)}
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              border: "1px solid var(--color-border-subtle)",
              background: "var(--color-glass)",
              backdropFilter: "blur(var(--glass-blur, 20px))",
              color: "var(--color-text)",
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            ‹
          </button>
          {MODES.map((m, idx) => {
            const active = selectedIdx === idx && !viewDbPhoto;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                className="ds-hero-thumb"
                aria-selected={active}
                aria-label={m.label}
                onClick={() => selectModeIdx(idx)}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  padding: 2,
                  overflow: "hidden",
                  cursor: "pointer",
                  border: active ? "2px solid var(--color-primary)" : "1px solid var(--color-border-subtle)",
                  background: "var(--color-surface)",
                  transform: active ? "scale(1.1)" : undefined,
                }}
              >
                <img
                  src={m.src}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%", display: "block" }}
                />
              </button>
            );
          })}
          <button
            type="button"
            aria-label="Next hardware view"
            onClick={() => stepMode(1)}
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              border: "1px solid var(--color-border-subtle)",
              background: "var(--color-glass)",
              backdropFilter: "blur(var(--glass-blur, 20px))",
              color: "var(--color-text)",
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            ›
          </button>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link
            href="/packages"
            className="ds-btn-glass"
            style={{ minHeight: 44, padding: "0 18px", fontSize: 13, borderRadius: 999 }}
          >
            Plan cameras
          </Link>
          <Link
            href="/booking"
            className="ds-btn-signal"
            style={{ minHeight: 44, padding: "0 20px", fontSize: 13, borderRadius: 999 }}
          >
            Request a quote →
          </Link>
        </div>
      </div>
    </div>
  );
}
