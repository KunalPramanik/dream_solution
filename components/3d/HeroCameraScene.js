"use client";
import React, { useState } from "react";
import { DepthTilt, FocusMarks, ViewConeSweep } from "../motion/MotionKit";

/**
 * Hero Camera Stage (Clear Glass + Viewfinder)
 * - Displays a real camera product photo layered in depth when supplied from the database.
 * - Tilts smoothly toward pointer/finger via DepthTilt.
 * - Soft amber view cone sweeps behind it, with animated FocusMarks closing in.
 * - Never renders drawn/SVG/stock camera shapes when no real photo exists.
 */
export default function HeroCameraScene({ heroPhoto = null, heroLabel = null }) {
  const [focused, setFocused] = useState(false);

  return (
    <DepthTilt
      maxTilt={8}
      style={{
        width: "100%",
        maxWidth: 480,
        margin: "0 auto",
      }}
    >
      <div
        className="ds-glass-panel"
        onMouseEnter={() => setFocused(true)}
        onMouseLeave={() => setFocused(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        tabIndex={0}
        aria-label={heroLabel ? `${heroLabel} — Clear Glass viewfinder stage` : "Clear Glass viewfinder stage"}
        style={{
          position: "relative",
          minHeight: 330,
          borderRadius: "var(--radius-card, 20px)",
          padding: "clamp(20px, 3vw, 28px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          outline: "none",
        }}
      >
        {/* Soft amber view cone sweeping behind the camera/aperture */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            opacity: 0.75,
          }}
        >
          <ViewConeSweep angle={68} size={280} active />
        </div>

        <FocusMarks active={focused} style={{ width: "100%", padding: 14, position: "relative", zIndex: 1 }}>
          {heroPhoto ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <img
                src={heroPhoto}
                alt={heroLabel || "CCTV camera hardware"}
                loading="eager"
                style={{
                  width: "100%",
                  maxWidth: 320,
                  maxHeight: 220,
                  objectFit: "contain",
                  display: "block",
                  filter: "drop-shadow(0 18px 30px rgba(16, 28, 44, 0.24))",
                }}
              />
              {heroLabel && (
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "var(--color-text)",
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border-subtle)",
                    padding: "6px 14px",
                    borderRadius: 999,
                  }}
                >
                  {heroLabel}
                </span>
              )}
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
                minHeight: 220,
                textAlign: "center",
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  width: 112,
                  height: 112,
                  borderRadius: "50%",
                  border: "1.5px solid var(--color-primary)",
                  background: "var(--color-surface)",
                  boxShadow: "var(--shadow-card)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    border: "2px solid var(--color-signal)",
                  }}
                />
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--color-text)" }}>
                Viewfinder Survey Ready
              </div>
              <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-muted)", maxWidth: 280, lineHeight: 1.45 }}>
                Book an on-site visit for camera placement, cabling, and NVR configuration.
              </p>
            </div>
          )}
        </FocusMarks>
      </div>
    </DepthTilt>
  );
}
