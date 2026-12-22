"use client";
import React, { useState } from "react";
import Link from "next/link";
import { DepthTilt, FocusMarks } from "../motion/MotionKit";
import CameraModel3D from "./CameraModel3D";

const MODES = [
  {
    id: "orbit-ptz",
    index: "01",
    wordmark: "3D PTZ",
    label: "3D PTZ Orbit",
    category: "INTERACTIVE 3D",
    type: "3d",
    model: "ptz",
    src: "/assets/showcase/ptz-dome-studio.jpg",
    glow: "radial-gradient(circle at 50% 48%, rgba(199, 255, 69, 0.14) 0%, rgba(16, 59, 43, 0.28) 44%, var(--color-bg) 78%)",
    specs: [
      { title: "Interactive 3D Gimbal", sub: "DRAG TO ORBIT · 360°" },
      { title: "Exploded Optical View", sub: "4-LAYER HARDWARE STACK" },
      { title: "Night IR Simulation", sub: "LIVE LED & SCAN CONE" },
    ],
  },
  {
    id: "orbit-bullet",
    index: "02",
    wordmark: "3D BULLET",
    label: "3D Bullet Orbit",
    category: "INTERACTIVE 3D",
    type: "3d",
    model: "bullet",
    src: "/assets/showcase/bullet-lens-studio.jpg",
    glow: "radial-gradient(circle at 50% 48%, rgba(241, 138, 101, 0.16) 0%, rgba(16, 59, 43, 0.26) 44%, var(--color-bg) 78%)",
    specs: [
      { title: "Beveled Glass Plinth", sub: "STUDIO TURNTABLE" },
      { title: "Separable Hood & Lens", sub: "EXPLODE 3D INSPECTION" },
      { title: "Wall & Pole Bracket", sub: "SITE-SURVEY READY" },
    ],
  },
  {
    id: "bullet-studio",
    index: "03",
    wordmark: "BULLET",
    label: "Bullet Studio",
    category: "OUTDOOR · IP67",
    type: "image",
    src: "/assets/showcase/bullet-lens-studio.jpg",
    glow: "radial-gradient(circle at 50% 48%, rgba(16, 59, 43, 0.26) 0%, rgba(56, 189, 248, 0.1) 42%, var(--color-bg) 78%)",
    specs: [
      { title: "Multi-Layer Glass Lens", sub: "LOW-DISTORTION OPTICS" },
      { title: "Dual-Light Night IR", sub: "PERIMETER VISIBILITY" },
      { title: "Anodized IP67 Chassis", sub: "MONSOON & DUST SEALED" },
    ],
  },
  {
    id: "dome-studio",
    index: "04",
    wordmark: "PTZ DOME",
    label: "PTZ Dome Array",
    category: "360° COVERAGE",
    type: "image",
    src: "/assets/showcase/ptz-dome-studio.jpg",
    glow: "radial-gradient(circle at 50% 48%, rgba(199, 255, 69, 0.12) 0%, rgba(16, 59, 43, 0.24) 44%, var(--color-bg) 78%)",
    specs: [
      { title: "Smoked Optical Dome", sub: "DISCREET CEILING MOUNT" },
      { title: "Wide Dynamic Range", sub: "ENTRANCE GLARE BALANCE" },
      { title: "NVR & PoE Ready", sub: "SINGLE-CABLE DEPLOYMENT" },
    ],
  },
];

/**
 * Hero Camera Studio — Depth-Layered 3D Showcase
 * Adapted from video_20261219_133340.mp4:
 * - Giant condensed display wordmark layered behind the central camera stage
 * - Flanking depth-blurred secondary hardware previews in Z-space
 * - Right-side frosted glass Engineering Spec Stack
 * - Bottom circular thumbnail switcher + arrows + Night IR / Explode 3D + Quote CTA
 */
export default function HeroCameraScene({ heroPhoto = null, heroLabel = null }) {
  const [focused, setFocused] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [transitionDir, setTransitionDir] = useState("next");
  const [nightMode, setNightMode] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [viewDbPhoto, setViewDbPhoto] = useState(false);

  const activeMeta = MODES[selectedIdx] || MODES[0];
  const prevMeta = MODES[(selectedIdx - 1 + MODES.length) % MODES.length];
  const nextMeta = MODES[(selectedIdx + 1) % MODES.length];
  const is3D = !viewDbPhoto && activeMeta.type === "3d";

  const stepMode = (delta) => {
    setViewDbPhoto(false);
    setTransitionDir(delta >= 0 ? "next" : "prev");
    setSelectedIdx((i) => (i + delta + MODES.length) % MODES.length);
  };

  const selectModeIdx = (idx) => {
    setViewDbPhoto(false);
    setTransitionDir(idx >= selectedIdx ? "next" : "prev");
    setSelectedIdx(idx);
  };

  const readinessPct = Math.min(100, 45 + (selectedIdx > 0 ? 20 : 0) + (nightMode ? 18 : 0) + (exploded ? 17 : 0));

  return (
    <DepthTilt maxTilt={5} style={{ width: "100%", maxWidth: 640, margin: "0 auto" }}>
      <div
        className="ds-glass-panel ds-hero-stage"
        onMouseEnter={() => setFocused(true)}
        onMouseLeave={() => setFocused(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          position: "relative",
          borderRadius: "var(--radius-card, 20px)",
          padding: "clamp(14px, 2.2vw, 22px)",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          overflow: "hidden",
          background: activeMeta.glow,
          transition: "background 420ms ease",
        }}
      >
        {/* Top Studio Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
            position: "relative",
            zIndex: 3,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "5px 11px",
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.08em",
                background: "var(--color-surface)",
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
                gap: 6,
                padding: "4px 9px",
                borderRadius: 999,
                fontSize: 10,
                fontWeight: 700,
                background: "var(--color-surface)",
                border: "1px solid var(--color-border-subtle)",
                color: "var(--color-text-muted)",
              }}
            >
              <span>READY {readinessPct}%</span>
              <span style={{ width: 34, height: 4, borderRadius: 999, background: "var(--color-surface-2)", overflow: "hidden", display: "inline-block" }}>
                <span style={{ width: `${readinessPct}%`, height: "100%", background: "var(--color-primary)", display: "block", transition: "width 280ms ease" }} />
              </span>
            </span>
          </div>

          {is3D && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                padding: "4px 8px",
                borderRadius: 999,
                background: "var(--color-surface-2)",
                color: "var(--color-text-muted)",
                border: "1px solid var(--color-border-subtle)",
              }}
            >
              Illustrative 3D Model
            </span>
          )}

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setNightMode((v) => !v)}
              aria-pressed={nightMode}
              style={{
                minHeight: 44,
                padding: "0 12px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                border: "1px solid var(--color-border-strong)",
                background: nightMode ? "var(--color-primary)" : "var(--color-surface)",
                color: nightMode ? "var(--color-on-primary)" : "var(--color-text)",
              }}
            >
              {nightMode ? "Daylight" : "Night IR"}
            </button>
            {is3D && (
              <button
                type="button"
                onClick={() => setExploded((v) => !v)}
                aria-pressed={exploded}
                style={{
                  minHeight: 44,
                  padding: "0 12px",
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  border: "1px solid var(--color-border-strong)",
                  background: exploded ? "var(--color-primary)" : "var(--color-surface)",
                  color: exploded ? "var(--color-on-primary)" : "var(--color-text)",
                }}
              >
                {exploded ? "Assemble" : "Explode 3D"}
              </button>
            )}
            {heroPhoto && (
              <button
                type="button"
                onClick={() => setViewDbPhoto((v) => !v)}
                aria-pressed={viewDbPhoto}
                style={{
                  minHeight: 44,
                  padding: "0 12px",
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  border: "1px solid var(--color-border-strong)",
                  background: viewDbPhoto ? "var(--color-primary)" : "var(--color-surface)",
                  color: viewDbPhoto ? "var(--color-on-primary)" : "var(--color-text)",
                }}
              >
                {viewDbPhoto ? "Studio" : "Catalog Photo"}
              </button>
            )}
          </div>
        </div>

        {/* Depth-Layered Stage + Right Spec Stack */}
        <div
          className="ds-hero-stage-grid"
          style={{
            position: "relative",
            borderRadius: 16,
            border: "1px solid var(--color-border-subtle)",
            background: "rgba(10, 16, 20, 0.22)",
            minHeight: 320,
            padding: 12,
            overflow: "hidden",
          }}
        >
          {/* Giant Background Display Wordmark behind camera */}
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
              fontSize: "clamp(48px, 8vw, 92px)",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: "var(--color-text)",
              opacity: 0.09,
              userSelect: "none",
              pointerEvents: "none",
              zIndex: 0,
              whiteSpace: "nowrap",
            }}
          >
            {activeMeta.wordmark}
          </div>

          {/* Flanking Depth-Blurred Secondary Preview (Left) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: -18,
              bottom: 18,
              width: 72,
              height: 72,
              borderRadius: 14,
              overflow: "hidden",
              opacity: 0.28,
              filter: "blur(2px)",
              transform: "perspective(500px) rotateY(22deg) scale(0.88)",
              pointerEvents: "none",
              zIndex: 0,
            }}
          >
            <img src={prevMeta.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>

          {/* Flanking Depth-Blurred Secondary Preview (Right) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              right: "38%",
              top: 16,
              width: 64,
              height: 64,
              borderRadius: 14,
              overflow: "hidden",
              opacity: 0.22,
              filter: "blur(2px)",
              transform: "perspective(500px) rotateY(-18deg) scale(0.85)",
              pointerEvents: "none",
              zIndex: 0,
            }}
          >
            <img src={nextMeta.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>

          {/* Central Camera Showcase */}
          <FocusMarks active={focused} style={{ width: "100%", position: "relative", zIndex: 2 }}>
            <div
              key={`${activeMeta.id}-${transitionDir}`}
              className={transitionDir === "next" ? "ds-stage-sweep-next" : "ds-stage-sweep-prev"}
            >
            {viewDbPhoto && heroPhoto ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: 8 }}>
                <img
                  src={heroPhoto}
                  alt={heroLabel || "CCTV camera hardware"}
                  loading="eager"
                  style={{ width: "100%", maxHeight: 230, objectFit: "contain", display: "block" }}
                />
                {heroLabel && (
                  <span style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text)" }}>{heroLabel}</span>
                )}
              </div>
            ) : is3D ? (
              <CameraModel3D
                model={activeMeta.model}
                nightMode={nightMode}
                exploded={exploded}
                interactive
                height={280}
              />
            ) : (
              <div
                style={{
                  position: "relative",
                  borderRadius: 12,
                  overflow: "hidden",
                  height: 270,
                  border: "1px solid var(--color-border-subtle)",
                }}
              >
                <img
                  src={activeMeta.src}
                  alt={activeMeta.label}
                  loading="eager"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                    transform: focused ? "scale(1.04)" : "scale(1.0)",
                    filter: nightMode ? "contrast(1.12) saturate(0.75) hue-rotate(-18deg)" : "contrast(1.04)",
                    transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1), filter 300ms ease",
                  }}
                />
              </div>
            )}
            </div>
          </FocusMarks>

          {/* Right-Side Frosted Glass Engineering Spec Stack (video reference) */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, position: "relative", zIndex: 2 }}>
            <div
              style={{
                padding: "8px 10px",
                borderRadius: 10,
                background: "var(--color-surface)",
                border: "1px solid var(--color-border-subtle)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  padding: "3px 7px",
                  borderRadius: 6,
                  background: "var(--color-primary)",
                  color: "var(--color-on-primary)",
                }}
              >
                {activeMeta.index}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--color-text)", lineHeight: 1.2 }}>
                  {activeMeta.label}
                </div>
                <div style={{ fontSize: 10, fontWeight: 600, color: "var(--color-text-muted)" }}>
                  {activeMeta.category}
                </div>
              </div>
            </div>

            {activeMeta.specs.map((sp, spIdx) => (
              <div
                key={`${activeMeta.id}-${sp.title}`}
                className="ds-spec-enter"
                style={{
                  animationDelay: `${spIdx * 55}ms`,
                  padding: "8px 10px",
                  borderRadius: 10,
                  background: "var(--color-glass)",
                  border: "1px solid var(--color-border-subtle)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--color-text)", lineHeight: 1.25 }}>
                  {sp.title}
                </div>
                <div style={{ fontSize: 10, fontWeight: 600, color: "var(--color-text-muted)", marginTop: 2 }}>
                  {sp.sub}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Circular Switcher + Direct Quote CTA */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
            position: "relative",
            zIndex: 3,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }} role="tablist" aria-label="CCTV Hardware Switcher">
            <button
              type="button"
              aria-label="Previous hardware view"
              onClick={() => stepMode(-1)}
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                border: "1px solid var(--color-border-subtle)",
                background: "var(--color-surface)",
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
                    transform: active ? "scale(1.08)" : undefined,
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
                background: "var(--color-surface)",
                color: "var(--color-text)",
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              ›
            </button>
          </div>

          <Link
            href="/booking"
            className="ds-btn-signal"
            style={{ minHeight: 44, padding: "0 16px", fontSize: 12, borderRadius: 999 }}
          >
            Request a quote →
          </Link>
        </div>
      </div>
    </DepthTilt>
  );
}
