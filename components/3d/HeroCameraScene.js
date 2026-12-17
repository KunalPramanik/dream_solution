"use client";
import React, { useState } from "react";
import { FocusMarks, ViewConeSweep } from "../motion/MotionKit";
import CameraModel3D from "./CameraModel3D";

const MODELS = [
  { id: "ptz", label: "PTZ Dome", spec: "360° Pan-Tilt · Smoked Optical Dome" },
  { id: "bullet", label: "Bullet", spec: "IP67 Weather-Sealed · Dual-Light IR" },
  { id: "turret", label: "Turret", spec: "Low-Profile Collar · Wide Dynamic Lens" },
];

/**
 * Hero Camera Studio (Cinematic Futurism + Optical Atelier Glass)
 * - Renders interactive Three.js PBR 3D CCTV hardware (PTZ, Bullet, Turret) by default.
 * - Supports pointer drag orbit, Night IR mode, and 3D Exploded Optical Layer view.
 * - When a real DB camera photo is supplied, offers a seamless Photo / 3D Studio toggle.
 */
export default function HeroCameraScene({ heroPhoto = null, heroLabel = null }) {
  const [focused, setFocused] = useState(false);
  const [selectedModel, setSelectedModel] = useState("ptz");
  const [nightMode, setNightMode] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [viewPhoto, setViewPhoto] = useState(false);

  const activeMeta = MODELS.find((m) => m.id === selectedModel) || MODELS[0];

  return (
    <div style={{ width: "100%", maxWidth: 540, margin: "0 auto" }}>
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
        {/* Top Optical Studio Header */}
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
              {nightMode ? "OPTICAL IR · NIGHT MODE" : "3D HARDWARE STUDIO · DRAG TO ORBIT"}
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
            <button
              type="button"
              onClick={() => {
                setViewPhoto(false);
                setExploded((v) => !v);
              }}
              aria-pressed={exploded && !viewPhoto}
              style={{
                minHeight: 34,
                padding: "0 11px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                border: "1px solid var(--color-border-strong)",
                background: exploded && !viewPhoto ? "var(--color-primary)" : "var(--color-surface)",
                color: exploded && !viewPhoto ? "var(--color-on-primary)" : "var(--color-text)",
              }}
            >
              {exploded && !viewPhoto ? "Assemble" : "Explode 3D"}
            </button>
            {heroPhoto && (
              <button
                type="button"
                onClick={() => setViewPhoto((v) => !v)}
                aria-pressed={viewPhoto}
                style={{
                  minHeight: 34,
                  padding: "0 11px",
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  border: "1px solid var(--color-border-strong)",
                  background: viewPhoto ? "var(--color-primary)" : "var(--color-surface)",
                  color: viewPhoto ? "var(--color-on-primary)" : "var(--color-text)",
                }}
              >
                {viewPhoto ? "3D View" : "Photo"}
              </button>
            )}
          </div>
        </div>

        {/* 3D Viewport / Photo Stage */}
        <div
          style={{
            position: "relative",
            borderRadius: 14,
            background: "radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.12) 0%, rgba(196, 164, 112, 0.08) 38%, var(--color-bg) 78%)",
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
              zIndex: 2,
              padding: "4px 9px",
              borderRadius: 6,
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "var(--color-text-muted)",
              background: "var(--color-surface)",
              border: "1px solid var(--color-border-subtle)",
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
              opacity: nightMode ? 0.85 : 0.45,
            }}
          >
            <ViewConeSweep angle={64} size={280} active />
          </div>

          <FocusMarks active={focused} style={{ width: "100%", padding: 8, position: "relative", zIndex: 1 }}>
            {viewPhoto && heroPhoto ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 16 }}>
                <img
                  src={heroPhoto}
                  alt={heroLabel || "CCTV camera hardware"}
                  loading="eager"
                  style={{
                    width: "100%",
                    maxWidth: 320,
                    maxHeight: 230,
                    objectFit: "contain",
                    display: "block",
                  }}
                />
                {heroLabel && (
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)" }}>{heroLabel}</span>
                )}
              </div>
            ) : (
              <CameraModel3D
                model={selectedModel}
                nightMode={nightMode}
                exploded={exploded}
                interactive
                height={300}
              />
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
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="tablist" aria-label="3D CCTV Camera Models">
            {MODELS.map((m) => {
              const active = selectedModel === m.id && !viewPhoto;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setViewPhoto(false);
                    setSelectedModel(m.id);
                  }}
                  style={{
                    minHeight: 36,
                    padding: "0 14px",
                    borderRadius: 8,
                    fontSize: 13,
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
          <span style={{ fontSize: 12, color: "var(--color-text-muted)", fontWeight: 500 }}>
            {activeMeta.spec}
          </span>
        </div>
      </div>
    </div>
  );
}
