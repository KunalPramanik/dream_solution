"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { GlassPanel } from "../ui/index";
import { DepthTilt, FocusMarks, LineDraw, Reveal } from "../motion/MotionKit";

const CameraGlbViewer = dynamic(() => import("./CameraGlbViewer"), {
  ssr: false,
  loading: () => (
    <div style={{ padding: 24, textAlign: "center", color: "var(--color-text-muted)" }}>
      Loading 3D hardware view...
    </div>
  ),
});

const CameraModel3D = dynamic(() => import("../3d/CameraModel3D"), {
  ssr: false,
  loading: () => (
    <div style={{ height: 320, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--color-text-muted)" }}>
      Initializing 3D hardware view...
    </div>
  ),
});

function inferModelVariant(typeStr = "") {
  const t = String(typeStr).toLowerCase();
  if (t.includes("bullet") || t.includes("4g") || t.includes("solar")) return "bullet";
  if (t.includes("turret") || t.includes("eyeball")) return "turret";
  return "ptz";
}

function formatInrFromPaise(paise) {
  const num = Number(paise);
  if (!Number.isFinite(num) || num <= 0) return null;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num / 100);
}

export default function CameraDetailClient({ camera }) {
  const photos = Array.isArray(camera?.photos) ? camera.photos : [];
  const callouts = Array.isArray(camera?.datasheetCallouts) ? camera.datasheetCallouts : [];
  const [photoIdx, setPhotoIdx] = useState(0);
  const [viewMode, setViewMode] = useState("day"); // "day" | "night"
  const [activeCallout, setActiveCallout] = useState(0);

  const activePhoto = photos[photoIdx] || photos[0] || null;
  const rentPrice = formatInrFromPaise(camera?.dailyRentalPaise ?? camera?.priceRentPaise);
  const buyPrice = formatInrFromPaise(camera?.purchasePaise ?? camera?.priceBuyPaise);

  const specRows = [
    ["Brand", camera?.brand],
    ["Model", camera?.name],
    ["Camera Type", camera?.type],
    ["Resolution", camera?.resolution],
    ["Night Vision", camera?.nightVision],
    ["Weatherproof Rating", camera?.weatherproof],
    ["Rental Rate", rentPrice ? `${rentPrice} / day` : null],
    ["Purchase / Install", buyPrice],
  ].filter(([, val]) => Boolean(val));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <Link href="/cameras" className="ds-btn-glass" style={{ minHeight: 44 }}>
          Back to Cameras
        </Link>
        <span style={{ fontSize: 14, color: "var(--color-text-muted)" }}>
          {camera.brand} · {camera.name}
        </span>
      </div>

      {/* Main Two-Column Stage */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
          gap: 24,
          alignItems: "start",
        }}
      >
        {/* Left: Real Photo + Animated Callouts + Day/Night Illustration Switch */}
        <Reveal>
          <GlassPanel data-scene-avoid style={{ padding: "clamp(18px, 3vw, 28px)" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
                marginBottom: 16,
              }}
            >
              <div style={{ display: "flex", gap: 8 }} role="group" aria-label="View lighting mode">
                <button
                  type="button"
                  onClick={() => setViewMode("day")}
                  className={viewMode === "day" ? "ds-btn-signal" : "ds-btn-glass"}
                  style={{ minHeight: 44, padding: "8px 16px" }}
                >
                  Daylight
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("night")}
                  className={viewMode === "night" ? "ds-btn-signal" : "ds-btn-glass"}
                  style={{ minHeight: 44, padding: "8px 16px" }}
                >
                  Night IR
                </button>
              </div>
              <span className="tag">
                {viewMode === "night" ? "Illustration · Night IR preview" : "Illustration · Real product photo"}
              </span>
            </div>

            {activePhoto && (
              <DepthTilt maxTilt={6}>
                <FocusMarks active style={{ padding: 14 }}>
                  <div
                    style={{
                      position: "relative",
                      borderRadius: 14,
                      overflow: "hidden",
                      background: viewMode === "night" ? "#0B1520" : "var(--color-surface)",
                      border: "1px solid var(--color-border-subtle)",
                      minHeight: 280,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: 16,
                      transition: "background 260ms ease",
                    }}
                  >
                    <img
                      src={activePhoto}
                      alt={`${camera.brand || ""} ${camera.name}`.trim()}
                      style={{
                        maxWidth: "100%",
                        maxHeight: 300,
                        objectFit: "contain",
                        display: "block",
                        filter:
                          viewMode === "night"
                            ? "brightness(0.75) contrast(1.18) saturate(0.2)"
                            : "none",
                        transition: "filter 260ms ease",
                      }}
                    />

                    {/* Animated Callout Markers from Database Datasheet */}
                    {callouts.map((c, idx) => {
                      const isSelected = activeCallout === idx;
                      return (
                        <button
                          key={`${c.label}-${idx}`}
                          type="button"
                          onClick={() => setActiveCallout(idx)}
                          aria-label={`${c.label}: ${c.spec}`}
                          style={{
                            position: "absolute",
                            left: `${c.x}%`,
                            top: `${c.y}%`,
                            transform: "translate(-50%, -50%)",
                            width: 44,
                            height: 44,
                            borderRadius: "50%",
                            border: "none",
                            background: "transparent",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                          }}
                        >
                          <span
                            style={{
                              width: isSelected ? 16 : 12,
                              height: isSelected ? 16 : 12,
                              borderRadius: "50%",
                              background: isSelected ? "var(--color-signal)" : "var(--color-primary)",
                              border: "2px solid var(--color-surface)",
                              boxShadow: "var(--shadow-card)",
                            }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </FocusMarks>
              </DepthTilt>
            )}

            {/* Active Callout Readout with LineDraw */}
            {callouts.length > 0 && (
              <div
                style={{
                  marginTop: 16,
                  padding: 14,
                  borderRadius: 12,
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border-subtle)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <LineDraw
                    d="M 2 10 L 38 10 L 48 4 L 78 4"
                    viewBox="0 0 80 14"
                    width={80}
                    height={14}
                    stroke="var(--color-signal)"
                  />
                  <strong style={{ fontSize: 15, color: "var(--color-text)" }}>
                    {callouts[activeCallout]?.label}
                  </strong>
                </div>
                <p style={{ margin: 0, fontSize: 15, color: "var(--color-text-muted)" }}>
                  {callouts[activeCallout]?.spec}
                </p>
              </div>
            )}

            {/* Photo Gallery Thumbnails */}
            {photos.length > 1 && (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
                {photos.map((p, idx) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPhotoIdx(idx)}
                    aria-label={`View photo ${idx + 1}`}
                    style={{
                      width: 64,
                      height: 48,
                      minWidth: 44,
                      minHeight: 44,
                      padding: 4,
                      borderRadius: 10,
                      border:
                        photoIdx === idx
                          ? "2px solid var(--color-primary)"
                          : "1px solid var(--color-border-subtle)",
                      background: "var(--color-surface)",
                      cursor: "pointer",
                    }}
                  >
                    <img
                      src={p}
                      alt={`${camera.name} view ${idx + 1}`}
                      loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </button>
                ))}
              </div>
            )}
          </GlassPanel>
        </Reveal>

        {/* Right: Datasheet Specifications & Booking CTA */}
        <Reveal delay={80}>
          <GlassPanel data-scene-avoid style={{ padding: "clamp(20px, 3vw, 32px)", display: "flex", flexDirection: "column", gap: 18 }}>
            <span className="ds-kicker" style={{ color: "var(--color-primary)" }}>
              SUPPLIER DATASHEET
            </span>
            <h1 style={{ margin: 0, fontSize: "clamp(26px, 3.5vw, 38px)", color: "var(--color-text)" }}>
              {camera.brand} {camera.name}
            </h1>

            {camera.description && (
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: "var(--color-text-muted)" }}>
                {camera.description}
              </p>
            )}

            <div className="tw">
              <table>
                <tbody>
                  {specRows.map(([label, val]) => (
                    <tr key={label}>
                      <th className="mono" style={{ textAlign: "left", fontWeight: 600, color: "var(--color-text-muted)", fontSize: 13 }}>
                        {label}
                      </th>
                      <td className="mono" style={{ fontWeight: 600, color: "var(--color-text)", fontSize: 14 }}>{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 6 }}>
              <Link
                href={`/booking?camera=${encodeURIComponent(camera.slug)}`}
                className="ds-btn-signal"
                style={{ minHeight: 44 }}
              >
                Book a site visit
              </Link>
              <Link href="/packages" className="ds-btn-glass" style={{ minHeight: 44 }}>
                Plan my cameras
              </Link>
            </div>
          </GlassPanel>
        </Reveal>
      </div>

      {/* 3D Hardware Showcase: GLB when available, procedural CameraModel3D fallback otherwise */}
      <Reveal delay={120}>
        <GlassPanel data-scene-avoid style={{ padding: "clamp(20px, 3vw, 28px)" }}>
          <span className="ds-kicker" style={{ color: "var(--color-primary)" }}>
            INTERACTIVE 3D HARDWARE VIEW
          </span>
          <h2 style={{ margin: "8px 0 14px", fontSize: 22, color: "var(--color-text)" }}>
            Inspect {camera.name} in 3D
          </h2>
          {camera.glbPath ? (
            <CameraGlbViewer glbPath={camera.glbPath} modelName={camera.name} />
          ) : (
            <CameraModel3D
              model={inferModelVariant(camera.type)}
              nightMode={viewMode === "night"}
              height={320}
            />
          )}
        </GlassPanel>
      </Reveal>
    </div>
  );
}
