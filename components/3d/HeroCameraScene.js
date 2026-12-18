"use client";
import React, { useState } from "react";
import { DepthTilt, FocusMarks, ViewConeSweep } from "../motion/MotionKit";
import CameraModel3D from "./CameraModel3D";

const MODES = [
  {
    id: "bullet-studio",
    label: "Bullet Studio",
    type: "image",
    src: "/assets/showcase/bullet-lens-studio.jpg",
    spec: "IP67 Anodized Chassis · Multi-Element Optical Glass",
  },
  {
    id: "dome-studio",
    label: "PTZ Dome Array",
    type: "image",
    src: "/assets/showcase/ptz-dome-studio.jpg",
    spec: "360° Smoked Glass Dome · High-Compliance Optics",
  },
  {
    id: "orbit-ptz",
    label: "3D PTZ Orbit",
    type: "3d",
    model: "ptz",
    spec: "Interactive Three.js · Drag to Orbit",
  },
  {
    id: "orbit-bullet",
    label: "3D Bullet Orbit",
    type: "3d",
    model: "bullet",
    spec: "Interactive Three.js · Beveled Glass Plinth",
  },
];

/**
 * Hero Camera Studio (Photorealistic 3D Parallax + Interactive Three.js Orbit)
 * - Opens on photorealistic studio hardware framed in 3D DepthTilt & liquid glass.
 * - Lets visitors switch between Bullet Studio, PTZ Dome Array, and live 3D WebGL Orbit/Explode.
 */
export default function HeroCameraScene({ heroPhoto = null, heroLabel = null }) {
  const [focused, setFocused] = useState(false);
  const [selectedMode, setSelectedMode] = useState("bullet-studio");
  const [nightMode, setNightMode] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [viewDbPhoto, setViewDbPhoto] = useState(false);

  const activeMeta = MODES.find((m) => m.id === selectedMode) || MODES[0];
  const is3D = !viewDbPhoto && activeMeta.type === "3d";

  return (
    <DepthTilt maxTilt={6} style={{ width: "100%", maxWidth: 560, margin: "0 auto" }}>
      <div
        className="ds-glass-panel ds-hero-stage"
        onMouseEnter={() => setFocused(true)}
        onMouseLeave={() => setFocused(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          position: "relative",
          borderRadius: "var(--radius-card, 20px)",
          padding: "clamp(16px, 2.5vw, 24px)",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          overflow: "hidden",
        }}
      >
        {/* Top Studio Control Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
            position: "relative",
            zIndex: 2,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: nightMode ? "var(--color-danger)" : "var(--color-success)",
                display: "inline-block",
              }}
            />
            <span
              className="ds-kicker"
              style={{ margin: 0, fontSize: 11, letterSpacing: "0.1em", color: "var(--color-text-muted)" }}
            >
              {nightMode ? "OPTICAL IR · NIGHT MODE" : is3D ? "3D HARDWARE STUDIO · DRAG TO ORBIT" : "OPTICAL HARDWARE STUDIO"}
            </span>
          </div>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setNightMode((v) => !v)}
              aria-pressed={nightMode}
              style={{
                minHeight: 34,
                padding: "0 11px",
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
                  minHeight: 34,
                  padding: "0 11px",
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
                  minHeight: 34,
                  padding: "0 11px",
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

        {/* Viewport Stage */}
        <div
          style={{
            position: "relative",
            borderRadius: 14,
            background:
              "radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.14) 0%, rgba(196, 164, 112, 0.08) 42%, var(--color-bg) 82%)",
            border: "1px solid var(--color-border-subtle)",
            minHeight: 310,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 10,
              left: 12,
              zIndex: 3,
              padding: "4px 9px",
              borderRadius: 6,
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#F0EEE7",
              background: "rgba(10, 16, 20, 0.72)",
              border: "1px solid rgba(196, 164, 112, 0.35)",
              backdropFilter: "blur(8px)",
            }}
          >
            4K UHD · IP67 · DUAL-LIGHT IR
          </div>

          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
              opacity: nightMode ? 0.65 : 0.25,
              zIndex: 2,
            }}
          >
            <ViewConeSweep angle={64} size={280} active />
          </div>

          <FocusMarks active={focused} style={{ width: "100%", padding: is3D ? 8 : 0, position: "relative", zIndex: 1 }}>
            {viewDbPhoto && heroPhoto ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 16 }}>
                <img
                  src={heroPhoto}
                  alt={heroLabel || "CCTV camera hardware"}
                  loading="eager"
                  style={{
                    width: "100%",
                    maxWidth: 340,
                    maxHeight: 240,
                    objectFit: "contain",
                    display: "block",
                  }}
                />
                {heroLabel && (
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)" }}>{heroLabel}</span>
                )}
              </div>
            ) : is3D ? (
              <CameraModel3D
                model={activeMeta.model}
                nightMode={nightMode}
                exploded={exploded}
                interactive
                height={300}
              />
            ) : (
              <div style={{ position: "relative", width: "100%", height: 310, overflow: "hidden" }}>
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
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: nightMode
                      ? "radial-gradient(circle at 60% 45%, rgba(239, 68, 68, 0.18), rgba(10, 16, 20, 0.45))"
                      : "linear-gradient(180deg, transparent 58%, rgba(10, 16, 20, 0.55) 100%)",
                    pointerEvents: "none",
                  }}
                />
              </div>
            )}
          </FocusMarks>
        </div>

        {/* Bottom Hardware Selector & Spec Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
            position: "relative",
            zIndex: 2,
          }}
        >
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="tablist" aria-label="CCTV Studio Views">
            {MODES.map((m) => {
              const active = selectedMode === m.id && !viewDbPhoto;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setViewDbPhoto(false);
                    setSelectedMode(m.id);
                  }}
                  style={{
                    minHeight: 34,
                    padding: "0 11px",
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    border: active ? "1px solid var(--color-primary)" : "1px solid var(--color-border-subtle)",
                    background: active ? "var(--color-primary)" : "var(--color-surface)",
                    color: active ? "var(--color-on-primary)" : "var(--color-text)",
                    transition: "all 180ms ease",
                  }}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
          <span style={{ fontSize: 11.5, color: "var(--color-text-muted)", fontWeight: 500 }}>
            {activeMeta.spec}
          </span>
        </div>
      </div>
    </DepthTilt>
  );
}
