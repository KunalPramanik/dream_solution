"use client";
import React, { useState, useEffect, useRef } from "react";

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
  // Hide cleanly when no real product photo/datasheet is supplied (AGENTS.md: Real cameras only)
  if (!camera || !Array.isArray(camera.photos) || camera.photos.length === 0) {
    return null;
  }

  const containerRef = useRef(null);
  const [separation, setSeparation] = useState(0); // 0..1
  const [activePart, setActivePart] = useState("lens");

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(0, Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.7)));
      // Separate up to midpoint, then re-assemble gently
      const curve = progress < 0.5 ? progress * 2 : (1 - progress) * 2;
      setSeparation(Number(curve.toFixed(2)));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      ref={containerRef}
      className="glass--strong"
      style={{
        padding: "clamp(20px, 3vw, 32px)",
        borderRadius: 16,
        border: "1px solid var(--color-border-subtle)",
        background: "var(--color-surface)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-primary)" }}>
            INSIDE THE CAMERA
          </div>
          <h3 style={{ margin: "4px 0 0", fontSize: "clamp(20px, 2.4vw, 28px)", color: "var(--color-text)" }}>
            Four layers engineered for clear footage
          </h3>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            className="btn o"
            style={{ minHeight: 44, padding: "0 14px", fontSize: 13 }}
            onClick={() => setSeparation((s) => (s > 0.5 ? 0 : 1))}
          >
            {separation > 0.5 ? "Assemble camera" : "Separate parts"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24, alignItems: "center" }}>
        {/* Layered Interactive Camera Assembly */}
        <div
          aria-label="Interactive camera assembly diagram"
          style={{
            minHeight: 240,
            borderRadius: 12,
            background: "var(--color-bg)",
            border: "1px solid var(--color-border-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
            perspective: 900,
            padding: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: Math.round(separation * 18), transition: "gap 240ms var(--ease-standard)" }}>
            {CAMERA_PARTS.map((part, idx) => {
              const isSelected = activePart === part.id;
              const sizes = [
                { w: 46, h: 46, r: "50%", bg: "linear-gradient(135deg, #1F5EFF, #101C2C)" },
                { w: 38, h: 52, r: "8px", bg: "linear-gradient(135deg, #435568, #18283D)" },
                { w: 54, h: 54, r: "50%", bg: "radial-gradient(circle, #FFB020 18%, #20334D 65%)" },
                { w: 68, h: 56, r: "14px", bg: "linear-gradient(135deg, #CBD5E1, #64748B)" },
              ][idx];
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setActivePart(part.id)}
                  aria-label={`Inspect ${part.name}`}
                  className="vf-focus"
                  data-selected={isSelected ? "true" : "false"}
                  style={{
                    width: sizes.w,
                    height: sizes.h,
                    borderRadius: sizes.r,
                    background: sizes.bg,
                    border: isSelected ? "2px solid var(--color-signal)" : "1px solid var(--color-border)",
                    cursor: "pointer",
                    transform: `translateX(${Math.round(part.offset * separation * 0.28)}px)`,
                    transition: "transform 280ms var(--ease-standard), border-color 200ms var(--ease-standard)",
                    minWidth: 44,
                    minHeight: 44,
                    boxShadow: "var(--shadow-1)",
                  }}
                />
              );
            })}
          </div>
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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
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

        <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
          <span style={{ fontSize: 12, color: isNight ? "#A9B8C8" : "#51657A" }}>
            Illustration — not real footage
          </span>
        </div>

        {/* Simple architectural blocks representing gate & entrance */}
        <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "flex-end", gap: 16, marginTop: 40 }}>
          <div style={{ width: 64, height: 76, borderRadius: 6, background: isNight ? "#1E3048" : "#CBD5E1", border: "1px solid rgba(128,128,128,0.25)" }} />
          <div style={{ flex: 1, height: 48, borderRadius: 6, background: isNight ? "#162436" : "#FFFFFF", border: "1px solid rgba(128,128,128,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: isNight ? "#EEF2F5" : "#101C2C", fontWeight: 600 }}>
            {isNight ? "Entrance gate & driveway clearly illuminated" : "Natural colour detail across courtyard & gate"}
          </div>
        </div>
      </div>

      <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--color-text-muted)" }}>
        Illustration: simulated daylight vs. night-vision comparison to show camera coverage, not live or recorded footage.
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
  // Hide cleanly when no real camera products with photos exist (AGENTS.md: Real cameras only)
  const validCameras = Array.isArray(cameras)
    ? cameras.filter((c) => Array.isArray(c.photos) && c.photos.length > 0)
    : [];
  if (validCameras.length === 0) {
    return null;
  }

  const [selected, setSelected] = useState(validCameras[0].id || "dome");
  const [yaw, setYaw] = useState(-18);
  const [pitch, setPitch] = useState(8);
  const dragRef = useRef({ active: false, x: 0, y: 0 });

  const current = CAMERA_TYPES.find((c) => c.id === selected) || CAMERA_TYPES[0];

  const handlePointerDown = (e) => {
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
    setYaw((prev) => Math.max(-75, Math.min(75, prev + dx * 0.6)));
    setPitch((prev) => Math.max(-35, Math.min(35, prev - dy * 0.4)));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-primary)" }}>
            CAMERA TYPE VIEWER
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
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24, alignItems: "center" }}>
        {/* Interactive Drag-to-Rotate 3D Stage */}
        <div
          role="region"
          aria-label={`${current.name} interactive 3D viewer. Drag or use arrow keys to rotate.`}
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setYaw((y) => Math.max(-75, y - 10));
            if (e.key === "ArrowRight") setYaw((y) => Math.min(75, y + 10));
          }}
          style={{
            minHeight: 220,
            borderRadius: 12,
            background: "var(--color-bg)",
            border: "1px solid var(--color-border-subtle)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            perspective: 900,
            cursor: "grab",
            userSelect: "none",
            touchAction: "pan-y",
            position: "relative",
          }}
        >
          <div
            style={{
              transform: `rotateX(${pitch}deg) rotateY(${yaw}deg)`,
              transformStyle: "preserve-3d",
              transition: dragRef.current.active ? "none" : "transform 220ms var(--ease-standard)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {selected === "dome" && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 112, height: 22, borderRadius: 999, background: "#435568", boxShadow: "var(--shadow-1)" }} />
                <div style={{ width: 96, height: 64, borderRadius: "0 0 56px 56px", background: "linear-gradient(145deg, #CBD5E1, #64748B)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#101C2C", border: "3px solid #FFB020" }} />
                </div>
              </div>
            )}
            {selected === "bullet" && (
              <div style={{ display: "flex", alignItems: "center" }}>
                <div style={{ width: 22, height: 52, borderRadius: 6, background: "#435568" }} />
                <div style={{ width: 124, height: 58, borderRadius: "8px 18px 18px 8px", background: "linear-gradient(180deg, #E2E8EE, #64748B)", borderTop: "6px solid #18283D", display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8 }}>
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#101C2C", border: "3px solid #FFB020" }} />
                </div>
              </div>
            )}
            {selected === "ptz" && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 88, height: 24, borderRadius: 8, background: "#435568" }} />
                <div style={{ width: 32, height: 26, background: "#94A3B8" }} />
                <div style={{ width: 92, height: 92, borderRadius: "50%", background: "linear-gradient(145deg, #E2E8EE, #475569)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow-2)" }}>
                  <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#101C2C", border: "3px solid #FFB020" }} />
                </div>
              </div>
            )}
          </div>
          <span style={{ position: "absolute", bottom: 10, fontSize: 12, color: "var(--color-text-muted)" }}>
            Drag or use ← / → keys to rotate ({Math.round(yaw)}°)
          </span>
        </div>

        <div>
          <h4 style={{ margin: "0 0 8px", fontSize: 20, color: "var(--color-text)" }}>{current.name}</h4>
          <p style={{ margin: "0 0 12px", fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.55 }}>
            {current.summary}
          </p>
          <div style={{ padding: "10px 14px", borderRadius: 10, background: "var(--color-bg)", border: "1px solid var(--color-border-subtle)", fontSize: 14, color: "var(--color-text)" }}>
            <strong>Best suited for:</strong> {current.bestFor}
          </div>
        </div>
      </div>
    </div>
  );
}
