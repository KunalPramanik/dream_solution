"use client";
import React, { useState } from "react";
import CameraModel3D from "./CameraModel3D";

const CAMERA_PARTS = [
  {
    id: "lens",
    step: "01",
    name: "Multi-Layer Glass Lens",
    detail: "Low-distortion optical glass captures clear faces and number plates across wide angles.",
    offset: -54,
  },
  {
    id: "sensor",
    step: "02",
    name: "CMOS Image Sensor",
    detail: "High-sensitivity 2MP to 8MP sensor balances bright daylight and dark doorways.",
    offset: -18,
  },
  {
    id: "ir",
    step: "03",
    name: "Infrared & Dual-Light Ring",
    detail: "Automatic IR illumination maintains clear perimeter visibility after sunset.",
    offset: 18,
  },
  {
    id: "housing",
    step: "04",
    name: "Brushed Graphite & Ceramic Housing",
    detail: "IP66/IP67 weather-sealed enclosure built for heat, dust, and monsoon rain.",
    offset: 54,
  },
];

export function CameraExplodedStory({ camera = null }) {
  const [exploded, setExploded] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [modelType, setModelType] = useState("ptz");
  const [resetCount, setResetCount] = useState(0);
  const [activePart, setActivePart] = useState("lens");

  const resolvedModel = camera?.type?.toLowerCase().includes("bullet")
    ? "bullet"
    : camera?.type?.toLowerCase().includes("dome") || camera?.type?.toLowerCase().includes("turret")
      ? "turret"
      : modelType;

  return (
    <div
      className="glass--strong"
      style={{
        padding: "clamp(20px, 3vw, 32px)",
        borderRadius: 16,
        border: "1px solid var(--color-border-subtle)",
        background: "var(--color-surface)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-primary)" }}>
            INSIDE THE CAMERA · ILLUSTRATIVE 3D MODEL
          </div>
          <h3 style={{ margin: "4px 0 0", fontSize: "clamp(20px, 2.4vw, 28px)", color: "var(--color-text)" }}>
            {camera?.name ? `${camera.name} — Optical Stack` : "Four layers engineered for clear footage"}
          </h3>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {!camera && (
            <div role="group" aria-label="Select 3D camera form factor" style={{ display: "inline-flex", gap: 6 }}>
              {[
                { id: "ptz", label: "PTZ" },
                { id: "bullet", label: "Bullet" },
                { id: "turret", label: "Turret" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setModelType(opt.id)}
                  className={resolvedModel === opt.id ? "btn" : "btn o"}
                  style={{ minHeight: 44, padding: "0 12px", fontSize: 13 }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            className={nightMode ? "btn" : "btn o"}
            style={{ minHeight: 44, padding: "0 14px", fontSize: 13 }}
            onClick={() => setNightMode((v) => !v)}
          >
            {nightMode ? "Daylight" : "Night IR"}
          </button>
          <button
            type="button"
            className={exploded ? "btn" : "btn o"}
            style={{ minHeight: 44, padding: "0 14px", fontSize: 13 }}
            onClick={() => setExploded((v) => !v)}
          >
            {exploded ? "Assemble 3D" : "Explode 3D"}
          </button>
          <button
            type="button"
            className="btn o"
            style={{ minHeight: 44, padding: "0 14px", fontSize: 13 }}
            onClick={() => setResetCount((c) => c + 1)}
          >
            Reset View
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
          gap: 24,
          alignItems: "center",
        }}
      >
        {/* Mesh-based 3D Exploded Camera Assembly */}
        <div
          aria-label="Interactive 3D exploded camera assembly"
          style={{
            minHeight: 280,
            borderRadius: 12,
            background: "var(--color-bg)",
            border: "1px solid var(--color-border-subtle)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <CameraModel3D
            model={resolvedModel}
            nightMode={nightMode}
            exploded={exploded}
            interactive
            height={280}
            resetViewToken={resetCount}
          />
          <span
            style={{
              position: "absolute",
              bottom: 8,
              left: 12,
              fontSize: 11,
              color: "var(--color-text-muted)",
              pointerEvents: "none",
            }}
          >
            Illustrative 3D model · Drag or use arrow keys to orbit
          </span>
        </div>

        {/* Part Explanations */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {CAMERA_PARTS.map((part) => {
            const isSelected = activePart === part.id;
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => setActivePart(part.id)}
                className="vf-focus"
                data-selected={isSelected ? "true" : "false"}
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: isSelected ? "var(--color-surface-2)" : "var(--color-bg)",
                  border: isSelected ? "1px solid var(--color-primary)" : "1px solid var(--color-border-subtle)",
                  cursor: "pointer",
                  minHeight: 44,
                  transition: "background 200ms var(--ease-standard), border-color 200ms var(--ease-standard)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "var(--color-primary)" }}>{part.step}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: "var(--color-text)" }}>{part.name}</span>
                </div>
                <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.45 }}>
                  {part.detail}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DayNightIllustration() {
  const [mode, setMode] = useState("day"); // "day" | "night"
  const isNight = mode === "night";

  return (
    <div
      className="glass--strong"
      style={{
        padding: "clamp(20px, 3vw, 32px)",
        borderRadius: 16,
        border: "1px solid var(--color-border-subtle)",
        background: "var(--color-surface)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-primary)" }}>
            DAY &amp; NIGHT COMPARISON
          </div>
          <h3 style={{ margin: "4px 0 0", fontSize: "clamp(20px, 2.4vw, 28px)", color: "var(--color-text)" }}>
            Daylight clarity and night vision coverage
          </h3>
        </div>

        <div role="group" aria-label="Lighting mode switch" style={{ display: "inline-flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => setMode("day")}
            className={mode === "day" ? "btn" : "btn o"}
            style={{ minHeight: 44, padding: "0 16px", fontSize: 14 }}
          >
            Daylight
          </button>
          <button
            type="button"
            onClick={() => setMode("night")}
            className={mode === "night" ? "btn" : "btn o"}
            style={{ minHeight: 44, padding: "0 16px", fontSize: 14 }}
          >
            Night Vision
          </button>
        </div>
      </div>

      {/* Courtyard Illustration */}
      <div
        style={{
          position: "relative",
          minHeight: 220,
          borderRadius: 12,
          overflow: "hidden",
          border: "1px solid var(--color-border-subtle)",
          background: isNight
            ? "linear-gradient(180deg, #0B1420 0%, #101C2C 100%)"
            : "linear-gradient(180deg, #DCE7F3 0%, #EEF2F5 100%)",
          transition: "background 300ms var(--ease-standard)",
          padding: 20,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Amber View Cone */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 24,
            left: 28,
            width: "70%",
            height: 170,
            background: isNight
              ? "linear-gradient(115deg, rgba(255, 176, 32, 0.28) 0%, rgba(255, 176, 32, 0.04) 75%, transparent 100%)"
              : "linear-gradient(115deg, rgba(31, 94, 255, 0.14) 0%, rgba(31, 94, 255, 0.02) 75%, transparent 100%)",
            clipPath: "polygon(0 10%, 100% 0, 100% 100%, 0 30%)",
            transition: "background 300ms var(--ease-standard)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              background: isNight ? "rgba(255, 176, 32, 0.2)" : "rgba(31, 94, 255, 0.12)",
              color: isNight ? "#FFB020" : "#1F5EFF",
            }}
          >
            {isNight ? "Night Vision (IR + Amber Cone)" : "Daylight Mode"}
          </span>
          <span style={{ fontSize: 12, color: isNight ? "#A9B8C8" : "#51657A" }}>Illustration — not real footage</span>
        </div>

        {/* Simple architectural blocks representing gate & entrance */}
        <div
          style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "flex-end", gap: 16, marginTop: 40 }}
        >
          <div
            style={{
              width: 64,
              height: 76,
              borderRadius: 6,
              background: isNight ? "#1E3048" : "#CBD5E1",
              border: "1px solid rgba(128,128,128,0.25)",
            }}
          />
          <div
            style={{
              flex: 1,
              height: 48,
              borderRadius: 6,
              background: isNight ? "#162436" : "#FFFFFF",
              border: "1px solid rgba(128,128,128,0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              color: isNight ? "#EEF2F5" : "#101C2C",
              fontWeight: 600,
            }}
          >
            {isNight ? "Entrance gate & driveway clearly illuminated" : "Natural colour detail across courtyard & gate"}
          </div>
        </div>
      </div>

      <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--color-text-muted)" }}>
        Illustration: simulated daylight vs. night-vision comparison to show camera coverage, not live or recorded
        footage.
      </p>
    </div>
  );
}

const CAMERA_TYPES = [
  {
    id: "dome",
    name: "Dome Camera",
    bestFor: "Shops, offices, classrooms, indoor lobbies",
    summary: "Compact ceiling-mount housing with wide-angle coverage and discreet appearance.",
  },
  {
    id: "bullet",
    name: "Bullet Camera",
    bestFor: "Gates, driveways, godowns, outdoor perimeters",
    summary: "Long-range weatherproof barrel with sunshield visor and focused night illumination.",
  },
  {
    id: "ptz",
    name: "PTZ Camera",
    bestFor: "Polling grounds, large yards, pandals, warehouses",
    summary: "Motorized 360-degree pan, tilt, and optical zoom to track wide outdoor areas.",
  },
];

export function CameraTypeViewer({ cameras = [] }) {
  const validCameras = Array.isArray(cameras)
    ? cameras.filter((c) => Array.isArray(c.photos) && c.photos.length > 0)
    : [];

  const [selected, setSelected] = useState("dome");
  const [nightMode, setNightMode] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [resetCount, setResetCount] = useState(0);

  // Hide cleanly when no real camera products with photos exist (AGENTS.md: Real cameras only)
  if (validCameras.length === 0) {
    return null;
  }

  const current = CAMERA_TYPES.find((c) => c.id === selected) || CAMERA_TYPES[0];
  const threeModel = selected === "dome" ? "turret" : selected;

  return (
    <div
      className="glass--strong"
      style={{
        padding: "clamp(20px, 3vw, 32px)",
        borderRadius: 16,
        border: "1px solid var(--color-border-subtle)",
        background: "var(--color-surface)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-primary)" }}>
            CAMERA TYPE VIEWER · ILLUSTRATIVE 3D MODEL
          </div>
          <h3 style={{ margin: "4px 0 0", fontSize: "clamp(20px, 2.4vw, 28px)", color: "var(--color-text)" }}>
            Inspect Dome, Bullet &amp; PTZ models
          </h3>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {CAMERA_TYPES.map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => setSelected(cam.id)}
              className={selected === cam.id ? "btn" : "btn o"}
              style={{ minHeight: 44, padding: "0 16px", fontSize: 14 }}
            >
              {cam.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setNightMode((v) => !v)}
            className={nightMode ? "btn" : "btn o"}
            style={{ minHeight: 44, padding: "0 14px", fontSize: 13 }}
          >
            {nightMode ? "Daylight" : "Night IR"}
          </button>
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={exploded ? "btn" : "btn o"}
            style={{ minHeight: 44, padding: "0 14px", fontSize: 13 }}
          >
            {exploded ? "Assemble" : "Explode 3D"}
          </button>
          <button
            type="button"
            onClick={() => setResetCount((c) => c + 1)}
            className="btn o"
            style={{ minHeight: 44, padding: "0 14px", fontSize: 13 }}
          >
            Reset View
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
          gap: 24,
          alignItems: "center",
        }}
      >
        {/* Native Three.js 3D Stage */}
        <div
          style={{
            minHeight: 260,
            borderRadius: 12,
            background: "var(--color-bg)",
            border: "1px solid var(--color-border-subtle)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <CameraModel3D
            model={threeModel}
            nightMode={nightMode}
            exploded={exploded}
            interactive
            height={260}
            resetViewToken={resetCount}
          />
          <span
            style={{
              position: "absolute",
              bottom: 8,
              left: 12,
              fontSize: 11,
              color: "var(--color-text-muted)",
              pointerEvents: "none",
            }}
          >
            Illustrative 3D model · Drag or use ← / → keys to orbit
          </span>
        </div>

        <div>
          <h4 style={{ margin: "0 0 8px", fontSize: 20, color: "var(--color-text)" }}>{current.name}</h4>
          <p style={{ margin: "0 0 12px", fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.55 }}>
            {current.summary}
          </p>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              background: "var(--color-bg)",
              border: "1px solid var(--color-border-subtle)",
              fontSize: 14,
              color: "var(--color-text)",
            }}
          >
            <strong>Best suited for:</strong> {current.bestFor}
          </div>
        </div>
      </div>
    </div>
  );
}
