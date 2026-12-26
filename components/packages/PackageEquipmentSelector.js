"use client";
import React, { useState } from "react";
import { CAMERA_BRANDS, IT_BRANDS, FIRE_SAFETY_BRANDS, CAMERA_RESOLUTIONS, MEMORY_CARDS, ITEMS } from "../../lib/data";
import { Field } from "../ui/Field";
import { Select } from "../ui/Select";
import { Calendar, Tag } from "lucide-react";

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
  activeBrands = null,
}) {
  const isRental = billingMode === "Rent";
  const [customCamBrand, setCustomCamBrand] = useState("");
  const [customResolution, setCustomResolution] = useState("");
  const [customMemoryCard, setCustomMemoryCard] = useState("");
  const [customItBrand, setCustomItBrand] = useState("");
  const [customFireBrand, setCustomFireBrand] = useState("");

  const availableCameraBrands = Array.isArray(activeBrands) && activeBrands.length > 0 ? activeBrands : CAMERA_BRANDS;

  const cctvItems = ITEMS.filter((item) => ["cam", "rec", "hdd", "monitor"].includes(item.k));
  const itItems = ITEMS.filter((item) => ["laptop", "desktop", "printer"].includes(item.k));
  const fireItems = ITEMS.filter((item) => ["smoke", "heat", "mcp", "panel", "hooter", "gas", "pa"].includes(item.k));
  const powerItems = ITEMS.filter((item) => ["ups", "box"].includes(item.k));

  const cardStyle = {
    background: "var(--color-surface)",
    border: "1px solid var(--color-border)",
    borderRadius: "var(--radius-lg, 12px)",
    padding: 20,
    color: "var(--color-text)",
  };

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
          gap: 12,
          padding: "12px 16px",
          background: "var(--color-surface-2)",
          border: "1px solid var(--color-border-subtle)",
          borderRadius: "var(--radius-md, 8px)",
          marginBottom: 8,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, color: "var(--color-text)", fontSize: 14 }}>
            {item.l}
            {isCam && ` (${cameraResolution} · ${cameraBrand})`}
          </div>
          <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
            {isRental ? `₹${item.rent}/day per unit` : `₹${item.buy} outright purchase`}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <button
            type="button"
            aria-label={`Decrease ${item.l}`}
            onClick={() => updateQuantity(item.k, (q) => Math.max(0, q - 1))}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              border: "1px solid var(--color-border)",
              background: "var(--color-surface)",
              color: "var(--color-text)",
              fontSize: 18,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            −
          </button>
          <input
            type="number"
            min={0}
            max={2000}
            aria-label={`${item.l} quantity`}
            value={count}
            onChange={(e) => {
              const val = Math.max(0, Math.min(2000, parseInt(e.target.value, 10) || 0));
              updateQuantity(item.k, val);
            }}
            style={{
              width: 54,
              height: 34,
              textAlign: "center",
              fontWeight: 700,
              fontSize: 14,
              borderRadius: 8,
              border: "1px solid var(--color-border)",
              background: "var(--color-surface)",
              color: count > 0 ? "var(--color-primary)" : "var(--color-text-muted)",
              boxSizing: "border-box",
            }}
          />
          <button
            type="button"
            aria-label={`Increase ${item.l}`}
            onClick={() => updateQuantity(item.k, (q) => q + 1)}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              border: "1px solid var(--color-border)",
              background: "var(--color-surface)",
              color: "var(--color-text)",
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
      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 12px", fontSize: 16, color: "var(--color-text)" }}>
          1. Select Billing Model <span style={{ color: "var(--color-danger)" }}>*</span>
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {["Rent", "Permanent"].map((m) => {
            const isSelected = billingMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setBillingMode(m)}
                style={{
                  height: 44,
                  padding: "0 16px",
                  borderRadius: 8,
                  border: `2px solid ${isSelected ? "var(--color-primary)" : "var(--color-border)"}`,
                  background: isSelected ? "var(--color-primary)" : "var(--color-surface-2)",
                  color: isSelected ? "var(--color-on-primary)" : "var(--color-text)",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                  textAlign: "center",
                  transition: "all 0.15s ease",
                }}
              >
                {m === "Rent" ? (
                  <>
                    <Calendar size={15} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} />{" "}
                    Equipment Rental (Per Day)
                  </>
                ) : (
                  <>
                    <Tag size={15} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} /> Permanent
                    Purchase
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. CCTV & Surveillance Equipment */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: "var(--color-text)" }}>2. Surveillance &amp; CCTV Cameras</h3>
          <span style={{ fontSize: 12, color: "var(--color-primary)", fontWeight: 700 }}>Core System</span>
        </div>

        {/* Brand & Resolution Pickers (Same-line aligned with mandatory * on right side top) */}
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16, alignItems: "start" }}
        >
          <Field label="Camera Brand" required style={{ marginBottom: 0 }}>
            <Select
              value={availableCameraBrands.includes(cameraBrand) ? cameraBrand : "__custom__"}
              onChange={(val) => {
                if (val === "__custom__") {
                  setCameraBrand(customCamBrand || "Custom Brand");
                } else {
                  setCameraBrand(val);
                }
              }}
              allowCustom
              customValue={customCamBrand}
              onCustomChange={(v) => {
                setCustomCamBrand(v);
                if (v.trim()) setCameraBrand(v.trim());
              }}
              customOptionLabel="+ Custom Brand (Add Manual)"
              customPlaceholder="Enter custom camera brand"
              placeholder=""
              options={availableCameraBrands.map((b) => ({ value: b, label: b }))}
            />
          </Field>

          <Field label="Optical Resolution" required style={{ marginBottom: 0 }}>
            <Select
              value={CAMERA_RESOLUTIONS.some((r) => r.mp === cameraResolution) ? cameraResolution : "__custom__"}
              onChange={(val) => {
                if (val === "__custom__") {
                  setCameraResolution(customResolution || "4MP");
                } else {
                  setCameraResolution(val);
                }
              }}
              allowCustom
              customValue={customResolution}
              onCustomChange={(v) => {
                setCustomResolution(v);
                if (v.trim()) setCameraResolution(v.trim());
              }}
              customOptionLabel="+ Custom Resolution (Add Manual)"
              customPlaceholder="e.g. 12MP Thermal / Fish-Eye"
              placeholder=""
              options={CAMERA_RESOLUTIONS.map((r) => ({ value: r.mp, label: r.label }))}
            />
          </Field>
        </div>

        {/* System Architecture */}
        <div style={{ marginBottom: 16 }}>
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: 13,
              fontWeight: 600,
              color: "var(--color-text)",
              marginBottom: 8,
            }}
          >
            <span>Recording &amp; Storage Architecture</span>
            <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {["NVR", "DVR", "WiFi cameras (no recorder)"].map((type) => {
              const active = recorderType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setRecorderType(type)}
                  style={{
                    minHeight: 40,
                    padding: "8px 10px",
                    borderRadius: 8,
                    border: `1.5px solid ${active ? "var(--color-primary)" : "var(--color-border)"}`,
                    background: active ? "var(--color-primary)" : "var(--color-surface-2)",
                    color: active ? "var(--color-on-primary)" : "var(--color-text)",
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

        {/* Memory card option */}
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px dashed var(--color-border-subtle)" }}>
          <Field label="MicroSD Edge Memory Card (Per Camera)" required style={{ marginBottom: 0 }}>
            <Select
              value={MEMORY_CARDS.some((m) => m.size === memoryCardChoice) ? memoryCardChoice : "__custom__"}
              onChange={(val) => {
                if (val === "__custom__") {
                  setMemoryCardChoice(customMemoryCard || "None");
                } else {
                  setMemoryCardChoice(val);
                }
              }}
              allowCustom
              customValue={customMemoryCard}
              onCustomChange={(v) => {
                setCustomMemoryCard(v);
                if (v.trim()) setMemoryCardChoice(v.trim());
              }}
              customOptionLabel="+ Custom Storage Size (Add Manual)"
              customPlaceholder="e.g. 512GB High-Endurance"
              placeholder=""
              options={MEMORY_CARDS.map((m) => ({
                value: m.size,
                label: `${m.label} (${isRental ? `₹${m.rent}/day` : `₹${m.buy}`})`,
              }))}
            />
          </Field>
        </div>

        {/* Electrician Checkbox */}
        <div style={{ marginTop: 14 }}>
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontSize: 13,
              color: "var(--color-text)",
              cursor: "pointer",
            }}
          >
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
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: "var(--color-text)" }}>
            3. IT Hardware &amp; Monitoring Workstations
          </h3>
          <span style={{ fontSize: 12, color: "var(--color-primary)", fontWeight: 700 }}>Webcasting &amp; Exams</span>
        </div>

        <div style={{ marginBottom: 14 }}>
          <Field label="IT Equipment Brand" required style={{ marginBottom: 0 }}>
            <Select
              value={IT_BRANDS.includes(itBrand) ? itBrand : "__custom__"}
              onChange={(val) => {
                if (val === "__custom__") setItBrand(customItBrand || "Custom IT");
                else setItBrand(val);
              }}
              allowCustom
              customValue={customItBrand}
              onCustomChange={(v) => {
                setCustomItBrand(v);
                if (v.trim()) setItBrand(v.trim());
              }}
              customOptionLabel="+ Custom IT Brand (Add Manual)"
              customPlaceholder="Enter custom IT brand"
              placeholder=""
              options={IT_BRANDS.map((b) => ({ value: b, label: b }))}
            />
          </Field>
        </div>

        {itItems.map(renderItemRow)}
      </div>

      {/* 4. Power & Weatherproof Accessories */}
      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 12px", fontSize: 16, color: "var(--color-text)" }}>
          4. Power Backup &amp; Weatherproof Enclosures
        </h3>
        {powerItems.map(renderItemRow)}
      </div>

      {/* 5. Fire Safety Systems */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: "var(--color-text)" }}>
            5. Fire Safety &amp; Emergency Systems
          </h3>
          <span style={{ fontSize: 12, color: "var(--color-danger)", fontWeight: 700 }}>WBFS Compliant</span>
        </div>

        <div style={{ marginBottom: 14 }}>
          <Field label="Fire Safety Brand" required style={{ marginBottom: 0 }}>
            <Select
              value={FIRE_SAFETY_BRANDS.includes(fireBrand) ? fireBrand : "__custom__"}
              onChange={(val) => {
                if (val === "__custom__") setFireBrand(customFireBrand || "Custom Fire Safety");
                else setFireBrand(val);
              }}
              allowCustom
              customValue={customFireBrand}
              onCustomChange={(v) => {
                setCustomFireBrand(v);
                if (v.trim()) setFireBrand(v.trim());
              }}
              customOptionLabel="+ Custom Fire Brand (Add Manual)"
              customPlaceholder="Enter custom fire safety brand"
              placeholder=""
              options={FIRE_SAFETY_BRANDS.map((b) => ({ value: b, label: b }))}
            />
          </Field>
        </div>

        {fireItems.map(renderItemRow)}
      </div>
    </div>
  );
}
