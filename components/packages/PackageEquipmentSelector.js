"use client";
import React from "react";
import {
  CAMERA_BRANDS,
  IT_BRANDS,
  FIRE_SAFETY_BRANDS,
  CAMERA_RESOLUTIONS,
  MEMORY_CARDS,
  ITEMS,
} from "../../lib/data";
import { Button } from "../ui/Button";

export default function PackageEquipmentSelector({
  billingMode,
  setBillingMode,
  recorderType,
  setRecorderType,
  cameraBrand,
  setCameraBrand,
  cameraResolution,
  setCameraResolution,
  memoryCardChoice,
  setMemoryCardChoice,
  electricianOption,
  setElectricianOption,
  itBrand,
  setItBrand,
  fireBrand,
  setFireBrand,
  quantities,
  updateQuantity,
}) {
  const isRental = billingMode === "Rent";

  // Categorize items
  const cctvItems = ITEMS.filter((item) => ["cam", "rec", "hdd", "monitor"].includes(item.k));
  const itItems = ITEMS.filter((item) => ["laptop", "desktop", "printer"].includes(item.k));
  const fireItems = ITEMS.filter((item) => ["smoke", "heat", "mcp", "panel", "hooter", "gas", "pa"].includes(item.k));
  const powerItems = ITEMS.filter((item) => ["ups", "box"].includes(item.k));

  const renderItemRow = (item) => {
    const count = quantities[item.k] || 0;
    const isCam = item.k === "cam";

    return (
      <div
        key={item.k}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md, 8px)",
          marginBottom: 8,
        }}
      >
        <div style={{ flex: 1, paddingRight: 16 }}>
          <div style={{ fontWeight: 600, color: "var(--text)", fontSize: 14 }}>
            {item.l}
            {isCam && ` (${cameraResolution} · ${cameraBrand})`}
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
            {isRental ? `₹${item.rent}/day per unit` : `₹${item.buy} outright purchase`}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            aria-label={`Decrease ${item.l}`}
            onClick={() => updateQuantity(item.k, (q) => Math.max(0, q - 1))}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              border: "1px solid var(--border)",
              background: "var(--surface-raised)",
              color: "var(--text)",
              fontSize: 18,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            −
          </button>
          <span
            style={{
              minWidth: 28,
              textAlign: "center",
              fontWeight: 700,
              fontSize: 15,
              color: count > 0 ? "var(--primary)" : "var(--text-muted)",
            }}
          >
            {count}
          </span>
          <button
            type="button"
            aria-label={`Increase ${item.l}`}
            onClick={() => updateQuantity(item.k, (q) => q + 1)}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              border: "1px solid var(--border)",
              background: "var(--surface-raised)",
              color: "var(--text)",
              fontSize: 18,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            +
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="package-equipment-selector" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* 1. Mode Selection */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg, 12px)",
          padding: 20,
        }}
      >
        <h3 style={{ margin: "0 0 12px", fontSize: 16, color: "var(--text)" }}>1. Select Billing Model</h3>
        <div style={{ display: "flex", gap: 12 }}>
          {["Rent", "Permanent"].map((m) => {
            const isSelected = billingMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setBillingMode(m)}
                style={{
                  flex: 1,
                  padding: "12px 16px",
                  borderRadius: 8,
                  border: `2px solid ${isSelected ? "var(--primary)" : "var(--border)"}`,
                  background: isSelected ? "rgba(0, 229, 255, 0.08)" : "var(--surface-raised)",
                  color: isSelected ? "var(--primary)" : "var(--text)",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                  textAlign: "center",
                  transition: "all 0.15s ease",
                }}
              >
                {m === "Rent" ? "📅 Equipment Rental (Per Day)" : "🏷️ Permanent Outright Purchase"}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. CCTV & Surveillance Equipment */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg, 12px)",
          padding: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>2. Surveillance &amp; CCTV Cameras</h3>
          <span style={{ fontSize: 12, color: "var(--primary)", fontWeight: 600 }}>Core System</span>
        </div>

        {/* Brand & Resolution Pickers */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
              Camera Brand
            </label>
            <select
              value={cameraBrand}
              onChange={(e) => setCameraBrand(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 12px",
                borderRadius: 6,
                border: "1px solid var(--border)",
                background: "var(--surface-raised)",
                color: "var(--text)",
                fontSize: 13,
              }}
            >
              {CAMERA_BRANDS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
              Optical Resolution
            </label>
            <select
              value={cameraResolution}
              onChange={(e) => setCameraResolution(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 12px",
                borderRadius: 6,
                border: "1px solid var(--border)",
                background: "var(--surface-raised)",
                color: "var(--text)",
                fontSize: 13,
              }}
            >
              {CAMERA_RESOLUTIONS.map((r) => (
                <option key={r.mp} value={r.mp}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* System Architecture */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>
            Recording &amp; Storage Architecture
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            {["NVR", "DVR", "WiFi cameras (no recorder)"].map((type) => {
              const active = recorderType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setRecorderType(type)}
                  style={{
                    flex: 1,
                    padding: "8px 10px",
                    borderRadius: 6,
                    border: `1px solid ${active ? "var(--primary)" : "var(--border)"}`,
                    background: active ? "rgba(0, 229, 255, 0.08)" : "var(--surface-raised)",
                    color: active ? "var(--primary)" : "var(--text)",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>

        {/* CCTV Line items */}
        {cctvItems.map(renderItemRow)}

        {/* Memory card option for WiFi cameras or local backup */}
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px dashed var(--border-subtle)" }}>
          <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
            MicroSD Edge Memory Card (Per Camera)
          </label>
          <select
            value={memoryCardChoice}
            onChange={(e) => setMemoryCardChoice(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 12px",
              borderRadius: 6,
              border: "1px solid var(--border)",
              background: "var(--surface-raised)",
              color: "var(--text)",
              fontSize: 13,
            }}
          >
            {MEMORY_CARDS.map((m) => (
              <option key={m.size} value={m.size}>
                {m.label} ({isRental ? `₹${m.rent}/day` : `₹${m.buy}`})
              </option>
            ))}
          </select>
        </div>

        {/* Electrician Checkbox */}
        <div style={{ marginTop: 12 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text)", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={electricianOption === "With electrician"}
              onChange={(e) => setElectricianOption(e.target.checked ? "With electrician" : "Self-installation")}
            />
            <span>Include Certified Electrician &amp; Surface Cabling Support</span>
          </label>
        </div>
      </div>

      {/* 3. IT Hardware & Control Room */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg, 12px)",
          padding: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>3. IT Hardware &amp; Monitoring Workstations</h3>
          <span style={{ fontSize: 12, color: "var(--secondary, #3b82f6)", fontWeight: 600 }}>Webcasting &amp; Exams</span>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
            IT Equipment Brand
          </label>
          <select
            value={itBrand}
            onChange={(e) => setItBrand(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 12px",
              borderRadius: 6,
              border: "1px solid var(--border)",
              background: "var(--surface-raised)",
              color: "var(--text)",
              fontSize: 13,
            }}
          >
            {IT_BRANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {itItems.map(renderItemRow)}
      </div>

      {/* 4. Power & Weatherproof Accessories */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg, 12px)",
          padding: 20,
        }}
      >
        <h3 style={{ margin: "0 0 12px", fontSize: 16, color: "var(--text)" }}>4. Power Backup &amp; Weatherproof Enclosures</h3>
        {powerItems.map(renderItemRow)}
      </div>

      {/* 5. Fire Safety Systems */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg, 12px)",
          padding: 20,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>5. Fire Safety &amp; Emergency Systems</h3>
          <span style={{ fontSize: 12, color: "var(--danger, #ef4444)", fontWeight: 600 }}>WBFS Compliant</span>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
            Fire Safety Brand
          </label>
          <select
            value={fireBrand}
            onChange={(e) => setFireBrand(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 12px",
              borderRadius: 6,
              border: "1px solid var(--border)",
              background: "var(--surface-raised)",
              color: "var(--text)",
              fontSize: 13,
            }}
          >
            {FIRE_SAFETY_BRANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {fireItems.map(renderItemRow)}
      </div>
    </div>
  );
}
