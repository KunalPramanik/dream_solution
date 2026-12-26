"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CameraImage } from "./CameraImage";
import { GlassPanel } from "../ui/index";
import { FocusMarks, Reveal } from "../motion/MotionKit";

function formatInrFromPaise(paise) {
  const num = Number(paise);
  if (!Number.isFinite(num) || num <= 0) return null;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num / 100);
}

export default function CameraCatalogClient({ cameras = [] }) {
  const [query, setQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [selectedType, setSelectedType] = useState("All");

  const brands = useMemo(() => {
    const set = new Set(cameras.map((c) => c.brand).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [cameras]);

  const types = useMemo(() => {
    const set = new Set(cameras.map((c) => c.type).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [cameras]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cameras.filter((cam) => {
      if (selectedBrand !== "All" && cam.brand !== selectedBrand) return false;
      if (selectedType !== "All" && cam.type !== selectedType) return false;
      if (!q) return true;
      return (
        String(cam.name || "")
          .toLowerCase()
          .includes(q) ||
        String(cam.brand || "")
          .toLowerCase()
          .includes(q) ||
        String(cam.type || "")
          .toLowerCase()
          .includes(q) ||
        String(cam.resolution || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [cameras, query, selectedBrand, selectedType]);

  if (cameras.length === 0) {
    return (
      <Reveal>
        <GlassPanel data-scene-avoid style={{ padding: "clamp(24px, 4vw, 40px)", textAlign: "center" }}>
          <span className="tag">CATALOGUE SYNCING</span>
          <h2 style={{ margin: "14px 0 8px", fontSize: 24, color: "var(--color-text)" }}>
            Verified camera product photos are being added.
          </h2>
          <p
            style={{
              margin: "0 auto 22px",
              maxWidth: 560,
              fontSize: 16,
              lineHeight: 1.55,
              color: "var(--color-text-muted)",
            }}
          >
            We only display genuine product photography and supplier datasheet specifications. While our catalogue
            images are being uploaded, you can plan your camera layout or book an on-site survey directly.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
            <Link href="/booking" className="ds-btn-signal" style={{ minHeight: 44 }}>
              Book a site visit
            </Link>
            <Link href="/packages" className="ds-btn-glass" style={{ minHeight: 44 }}>
              Plan my cameras
            </Link>
          </div>
        </GlassPanel>
      </Reveal>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Filter Bar */}
      <GlassPanel data-scene-avoid style={{ padding: 18 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
            gap: 12,
            alignItems: "end",
          }}
        >
          <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, color: "var(--color-text)" }}>
            <span>Search model or resolution</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. 4MP Dome"
              style={{
                minHeight: 44,
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid var(--color-border-subtle)",
                background: "var(--color-surface)",
                color: "var(--color-text)",
                fontSize: 16,
              }}
            />
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, color: "var(--color-text)" }}>
            <span>Brand</span>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              style={{
                minHeight: 44,
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid var(--color-border-subtle)",
                background: "var(--color-surface)",
                color: "var(--color-text)",
                fontSize: 16,
              }}
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, color: "var(--color-text)" }}>
            <span>Camera type</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={{
                minHeight: 44,
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid var(--color-border-subtle)",
                background: "var(--color-surface)",
                color: "var(--color-text)",
                fontSize: 16,
              }}
            >
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        </div>
      </GlassPanel>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <GlassPanel data-scene-avoid style={{ padding: 28, textAlign: "center" }}>
          <p style={{ margin: "0 0 14px", fontSize: 16, color: "var(--color-text)" }}>
            No cameras match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedBrand("All");
              setSelectedType("All");
            }}
            className="ds-btn-glass"
            style={{ minHeight: 44 }}
          >
            Reset filters
          </button>
        </GlassPanel>
      ) : (
        <div
          className="ds-equal-grid"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
          }}
        >
          {filtered.map((cam, idx) => {
            const rentPrice = formatInrFromPaise(cam.dailyRentalPaise ?? cam.priceRentPaise);
            const buyPrice = formatInrFromPaise(cam.purchasePaise ?? cam.priceBuyPaise);
            return (
              <Reveal key={cam.slug} delay={(idx % 3) * 60}>
                <FocusMarks style={{ height: "100%" }}>
                  <GlassPanel
                    data-scene-avoid
                    style={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      gap: "var(--card-gap, 18px)",
                    }}
                  >
                    <div className="ds-media-frame">
                      <CameraImage src={cam.photos?.[0]} alt={`${cam.brand || ""} ${cam.name}`.trim()} />
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <span className="ds-kicker" style={{ color: "var(--color-primary)" }}>
                        {cam.brand || "CCTV"}
                      </span>
                      {cam.resolution && <span className="tag">{cam.resolution}</span>}
                    </div>

                    <h2
                      className="ds-clamp-2"
                      style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "var(--color-text)" }}
                    >
                      {cam.name}
                    </h2>

                    <div
                      className="ds-clamp-3"
                      style={{ fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.5 }}
                    >
                      {[cam.type, cam.nightVision, cam.weatherproof].filter(Boolean).join(" · ")}
                    </div>

                    <div style={{ fontSize: 15, fontWeight: 600, color: "var(--color-text)" }}>
                      {rentPrice || buyPrice
                        ? `Starting from ${[rentPrice ? `${rentPrice}/day rent` : "", buyPrice ? `${buyPrice} install` : ""].filter(Boolean).join(" · ")}`
                        : "Request a quote"}
                    </div>

                    <div className="ds-card-actions">
                      <Link
                        href={`/cameras/${cam.slug}`}
                        className="ds-btn-signal"
                        style={{ width: "100%", minHeight: "var(--btn-height, 46px)", textAlign: "center" }}
                      >
                        View specs &amp; callouts
                      </Link>
                    </div>
                  </GlassPanel>
                </FocusMarks>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
