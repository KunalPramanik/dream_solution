"use client";
import React, { useState } from "react";
import { GlassPanel } from "../ui/index";
import { FocusMarks, useMotionQuality } from "../motion/MotionKit";

const CAMERA_TYPES = [
  { id: "dome", label: "Dome", code: "DM" },
  { id: "bullet", label: "Bullet", code: "BL" },
  { id: "ptz", label: "PTZ", code: "PZ" },
  { id: "wifi", label: "Wi-Fi", code: "WF" },
];

const SPACE_PRESETS = {
  home: {
    label: "Home",
    rooms: [
      { name: "Main Gate", x: 10, y: 12, w: 34, h: 30 },
      { name: "Living Room", x: 46, y: 12, w: 44, h: 42 },
      { name: "Driveway / Yard", x: 10, y: 46, w: 34, h: 42 },
      { name: "Back Entry", x: 46, y: 58, w: 44, h: 30 },
    ],
  },
  shop: {
    label: "Shop",
    rooms: [
      { name: "Front Shutter", x: 8, y: 10, w: 84, h: 24 },
      { name: "Cash Counter", x: 10, y: 38, w: 36, h: 48 },
      { name: "Display Aisle", x: 50, y: 38, w: 40, h: 48 },
    ],
  },
  office: {
    label: "Office",
    rooms: [
      { name: "Reception", x: 8, y: 10, w: 38, h: 38 },
      { name: "Workstations", x: 50, y: 10, w: 42, h: 50 },
      { name: "Server / Corridor", x: 8, y: 52, w: 38, h: 36 },
      { name: "Conference", x: 50, y: 64, w: 42, h: 24 },
    ],
  },
  warehouse: {
    label: "Warehouse",
    rooms: [
      { name: "Loading Bay", x: 8, y: 10, w: 84, h: 24 },
      { name: "Storage Zone A", x: 8, y: 38, w: 40, h: 48 },
      { name: "Storage Zone B", x: 52, y: 38, w: 40, h: 48 },
    ],
  },
};

export default function CameraFloorPlanner({ value, onChange }) {
  const plan = value || { spaceType: "home", cameras: [] };
  const { reduced } = useMotionQuality();
  const [viewMode, setViewMode] = useState("3d"); // "3d" | "2d"
  const [activeType, setActiveType] = useState("dome");
  const [selectedCamId, setSelectedCamId] = useState(null);
  const [sweepingId, setSweepingId] = useState(null);

  const space = SPACE_PRESETS[plan.spaceType] || SPACE_PRESETS.home;
  const cameras = Array.isArray(plan.cameras) ? plan.cameras : [];

  const updatePlan = (next) => {
    if (onChange) onChange({ ...plan, ...next });
  };

  const handleFloorClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    const clampedX = Math.max(6, Math.min(94, x));
    const clampedY = Math.max(8, Math.min(92, y));

    const id = `CAM-${cameras.length + 1}`;
    const typeCfg = CAMERA_TYPES.find((t) => t.id === activeType) || CAMERA_TYPES[0];
    const newCam = {
      id,
      cameraType: typeCfg.label,
      typeCode: typeCfg.code,
      x: clampedX,
      y: clampedY,
      angle: 45,
      label: `${typeCfg.label} ${cameras.length + 1}`,
    };
    const nextCams = [...cameras, newCam];
    setSelectedCamId(id);
    if (!reduced) {
      setSweepingId(id);
      setTimeout(() => setSweepingId((cur) => (cur === id ? null : cur)), 700);
    }
    updatePlan({ cameras: nextCams });
  };

  const selectedCam = cameras.find((c) => c.id === selectedCamId) || cameras[cameras.length - 1] || null;

  const rotateSelected = (angleVal) => {
    if (!selectedCam) return;
    const nextCams = cameras.map((c) => (c.id === selectedCam.id ? { ...c, angle: Number(angleVal) } : c));
    updatePlan({ cameras: nextCams });
  };

  const removeSelected = () => {
    if (!selectedCam) return;
    const nextCams = cameras.filter((c) => c.id !== selectedCam.id);
    setSelectedCamId(nextCams[nextCams.length - 1]?.id || null);
    updatePlan({ cameras: nextCams });
  };

  return (
    <GlassPanel
      data-scene-avoid
      style={{
        padding: 16,
        borderRadius: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 12,
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--color-primary)" }}>PLAN MY CAMERAS (OPTIONAL)</div>
          <div style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
            Tap the floor to place cameras and turn their amber view cones.
          </div>
        </div>

        <div style={{ display: "flex", gap: 6 }}>
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className={viewMode === "3d" ? "btn" : "btn o"}
            style={{ minHeight: 44, padding: "0 12px", fontSize: 13 }}
          >
            3D Floor
          </button>
          <button
            type="button"
            onClick={() => setViewMode("2d")}
            className={viewMode === "2d" ? "btn" : "btn o"}
            style={{ minHeight: 44, padding: "0 12px", fontSize: 13 }}
          >
            2D Top View
          </button>
        </div>
      </div>

      {/* Space Type Selector */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        {Object.entries(SPACE_PRESETS).map(([key, cfg]) => (
          <button
            key={key}
            type="button"
            onClick={() => updatePlan({ spaceType: key })}
            className={plan.spaceType === key ? "btn" : "btn o"}
            style={{ minHeight: 44, padding: "0 14px", fontSize: 13 }}
          >
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Camera Type Selector */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)" }}>Camera type:</span>
        {CAMERA_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveType(t.id)}
            className={activeType === t.id ? "ds-btn-signal" : "ds-btn-glass"}
            style={{ minHeight: 44, padding: "0 14px", fontSize: 13 }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Interactive 3D / 2D Floor Canvas */}
      <div
        style={{
          perspective: 900,
          overflow: "hidden",
          borderRadius: 12,
          border: "1px solid var(--color-border-subtle)",
          background: "var(--color-surface)",
        }}
      >
        <div
          role="application"
          aria-label={`${space.label} camera floor planner. Click or tap to place cameras.`}
          onClick={handleFloorClick}
          style={{
            position: "relative",
            width: "100%",
            height: 270,
            cursor: "crosshair",
            background: "var(--color-surface)",
            transform: viewMode === "3d" ? "rotateX(28deg) scale(0.95)" : "none",
            transformStyle: "preserve-3d",
            transition: "transform 300ms var(--ease-standard)",
          }}
        >
          {/* Rooms */}
          {space.rooms.map((rm) => (
            <div
              key={rm.name}
              style={{
                position: "absolute",
                left: `${rm.x}%`,
                top: `${rm.y}%`,
                width: `${rm.w}%`,
                height: `${rm.h}%`,
                border: "1px dashed var(--color-border)",
                borderRadius: 6,
                background: "var(--color-bg)",
                opacity: 0.85,
                padding: 6,
                fontSize: 11,
                fontWeight: 600,
                color: "var(--color-text-muted)",
                pointerEvents: "none",
              }}
            >
              {rm.name}
            </div>
          ))}

          {/* Placed Cameras & Amber View Cones */}
          {cameras.map((cam) => {
            const isSel = selectedCam?.id === cam.id;
            const isSweeping = sweepingId === cam.id;
            return (
              <button
                key={cam.id}
                type="button"
                aria-label={`${cam.label} at ${cam.angle} degrees`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedCamId(cam.id);
                }}
                style={{
                  position: "absolute",
                  left: `${cam.x}%`,
                  top: `${cam.y}%`,
                  transform: "translate(-50%, -50%)",
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: isSel ? "var(--color-primary)" : "var(--color-text)",
                  color: "var(--color-on-primary)",
                  border: "2px solid var(--color-signal)",
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: "pointer",
                  zIndex: 4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {cam.id.replace("CAM-", "")}
                {/* Amber Coverage Cone */}
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: 96,
                    height: 96,
                    transformOrigin: "0 0",
                    transform: `rotate(${isSweeping ? cam.angle - 30 : cam.angle - 35}deg)`,
                    transition: "transform 420ms var(--ease-standard)",
                    background:
                      "conic-gradient(from 0deg, rgba(255, 176, 32, 0.42) 0deg, rgba(255, 176, 32, 0.08) 70deg, transparent 72deg)",
                    borderRadius: "50%",
                    pointerEvents: "none",
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Camera Controls */}
      <div
        style={{
          marginTop: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        {selectedCam ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", flex: 1 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)" }}>
              {selectedCam.label} Angle: {selectedCam.angle}°
            </span>
            <input
              type="range"
              min={0}
              max={359}
              value={selectedCam.angle}
              onChange={(e) => rotateSelected(e.target.value)}
              aria-label="Rotate selected camera angle"
              style={{ flex: 1, minWidth: 120 }}
            />
            <button
              type="button"
              onClick={removeSelected}
              className="btn o"
              style={{ minHeight: 44, padding: "0 12px", fontSize: 12 }}
            >
              Remove
            </button>
          </div>
        ) : (
          <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
            0 cameras placed yet. Tap anywhere on the floor plan above.
          </span>
        )}
      </div>

      <p style={{ margin: "10px 0 0", fontSize: 12, color: "var(--color-text-muted)" }}>
        Guide only — our technician confirms final camera positions during your site visit.
      </p>
    </GlassPanel>
  );
}
