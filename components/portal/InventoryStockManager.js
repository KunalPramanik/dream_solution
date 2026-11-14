"use client";
import React, { useState, useEffect } from "react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Badge } from "../ui/Badge";
import { Field } from "../ui/Field";
import { ScannerSheet } from "../scanner/ScannerSheet";

const CATEGORIES = ["ALL", "Camera", "Recorder", "IT_Hardware", "Fire_Safety", "Power_Infra", "Cable"];

export function InventoryStockManager({ user }) {
  const [assets, setAssets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerMode, setScannerMode] = useState("find"); // 'find' | 'checkout' | 'return'
  const [activeAsset, setActiveAsset] = useState(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  // Register Form State
  const [newAsset, setNewAsset] = useState({
    serialNumber: "",
    barcode: "",
    category: "Camera",
    brand: "CP Plus",
    model: "CP-UNC-TA41ZL-VMD",
    specs: "4MP IR Network Bullet",
    purchaseCostPaise: 240000,
    dailyRentalPaise: 35000,
  });

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("ds_vault_session") || "{}").accessToken : "";
      const res = await fetch("/api/v1/inventory/assets", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (Array.isArray(data.assets)) {
        setAssets(data.assets);
        setSummary(data.summary);
      }
    } catch (e) {
      console.error("Failed to load inventory assets:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleScan = (scannedCode) => {
    const clean = scannedCode.trim().toUpperCase();
    const found = assets.find(
      (a) =>
        a.serialNumber.toUpperCase() === clean ||
        (a.barcode && a.barcode.toUpperCase() === clean)
    );

    if (found) {
      setActiveAsset(found);
      setStatusMessage(`Found asset: ${found.serialNumber} (${found.category})`);
    } else {
      setStatusMessage(`Scanned code "${scannedCode}" not currently in depot.`);
      setSearchQuery(scannedCode);
    }
    setTimeout(() => setStatusMessage(""), 5000);
  };

  const handleRegisterAsset = async (e) => {
    e.preventDefault();
    try {
      const token = JSON.parse(window.localStorage.getItem("ds_vault_session") || "{}").accessToken;
      const res = await fetch("/api/v1/inventory/assets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newAsset),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to register asset.");

      setIsRegisterOpen(false);
      setNewAsset({
        serialNumber: "",
        barcode: "",
        category: "Camera",
        brand: "CP Plus",
        model: "",
        specs: "",
        purchaseCostPaise: 240000,
        dailyRentalPaise: 35000,
      });
      fetchAssets();
      setStatusMessage(`✓ Asset ${data.asset?.serialNumber} successfully registered.`);
      setTimeout(() => setStatusMessage(""), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleMovement = async (action, asset) => {
    const staffId = prompt(`Enter Technician / Staff ID to ${action} ${asset.serialNumber}:`, "DS-T101");
    if (!staffId) return;

    try {
      const token = JSON.parse(window.localStorage.getItem("ds_vault_session") || "{}").accessToken;
      const res = await fetch("/api/v1/inventory/movement", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action,
          serialNumber: asset.serialNumber,
          staffId,
          district: user?.jurisdiction?.district || "Purba Bardhaman",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed to ${action} asset.`);

      fetchAssets();
      setStatusMessage(`✓ ${data.message}`);
      setTimeout(() => setStatusMessage(""), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredAssets = assets.filter((asset) => {
    const matchesCat = selectedCategory === "ALL" || asset.category === selectedCategory;
    const matchesQuery =
      asset.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (asset.brand && asset.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (asset.model && asset.model.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (asset.barcode && asset.barcode.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesQuery;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Top Header & Metrics */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 20, color: "var(--color-text)" }}>
            Inventory Depot &amp; Hardware Assets
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--color-text-muted)" }}>
            Track physical cameras, NVRs, and IT webcasting equipment with barcode tag verification
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <Button variant="primary" size="md" onClick={() => setScannerOpen(true)}>
            📷 Scan-To-Find
          </Button>
          <Button variant="secondary" size="md" onClick={() => setIsRegisterOpen(true)}>
            + Register Asset
          </Button>
        </div>
      </div>

      {statusMessage && (
        <div
          style={{
            padding: "10px 14px",
            background: "rgba(0, 229, 255, 0.12)",
            border: "1px solid var(--color-primary)",
            borderRadius: "var(--radius-md)",
            color: "var(--color-primary)",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {statusMessage}
        </div>
      )}

      {/* Summary KPI Strip */}
      {summary && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 12,
          }}
        >
          <div style={{ background: "var(--color-surface)", padding: 14, borderRadius: 8, border: "1px solid var(--color-border)" }}>
            <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Total Registered</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "var(--color-text)", marginTop: 2 }}>
              {summary.totalCount} units
            </div>
          </div>
          <div style={{ background: "var(--color-surface)", padding: 14, borderRadius: 8, border: "1px solid var(--color-border)" }}>
            <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>In Depot / Ready</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "var(--color-success)", marginTop: 2 }}>
              {summary.inDepot} units
            </div>
          </div>
          <div style={{ background: "var(--color-surface)", padding: 14, borderRadius: 8, border: "1px solid var(--color-border)" }}>
            <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Deployed In Field</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "var(--color-primary)", marginTop: 2 }}>
              {summary.deployed} units
            </div>
          </div>
          <div style={{ background: "var(--color-surface)", padding: 14, borderRadius: 8, border: "1px solid var(--color-border)" }}>
            <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Under Repair</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "var(--color-warning)", marginTop: 2 }}>
              {summary.inRepair} units
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          alignItems: "center",
          background: "var(--color-surface)",
          padding: 14,
          borderRadius: 8,
          border: "1px solid var(--color-border)",
        }}
      >
        <Input
          placeholder="Search by serial number, barcode, brand, or model..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ flex: 1, minWidth: 260 }}
        />

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  border: `1px solid ${active ? "var(--color-primary)" : "var(--color-border)"}`,
                  background: active ? "var(--color-surface-2)" : "transparent",
                  color: active ? "var(--color-primary)" : "var(--color-text)",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {cat.replace("_", " ")}
              </button>
            );
          })}
        </div>
      </div>

      {/* Asset Table */}
      <div
        style={{
          background: "var(--color-surface)",
          borderRadius: 8,
          border: "1px solid var(--color-border)",
          overflowX: "auto",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
          <thead>
            <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
              <th style={{ padding: "12px 16px", color: "var(--color-text-muted)" }}>Serial Number</th>
              <th style={{ padding: "12px 16px", color: "var(--color-text-muted)" }}>Category &amp; Model</th>
              <th style={{ padding: "12px 16px", color: "var(--color-text-muted)" }}>Status</th>
              <th style={{ padding: "12px 16px", color: "var(--color-text-muted)" }}>Condition</th>
              <th style={{ padding: "12px 16px", color: "var(--color-text-muted)" }}>Assigned To</th>
              <th style={{ padding: "12px 16px", color: "var(--color-text-muted)", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAssets.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: 32, textAlign: "center", color: "var(--color-text-muted)" }}>
                  No matching assets found in stock.
                </td>
              </tr>
            ) : (
              filteredAssets.map((asset) => {
                const isDeployed = asset.deploymentStatus === "DEPLOYED";
                return (
                  <tr
                    key={asset.serialNumber}
                    style={{
                      borderBottom: "1px solid var(--color-border-subtle)",
                      background: activeAsset?.serialNumber === asset.serialNumber ? "rgba(0, 229, 255, 0.05)" : "transparent",
                    }}
                  >
                    <td style={{ padding: "12px 16px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--color-primary)" }}>
                      {asset.serialNumber}
                      {asset.barcode && (
                        <div style={{ fontSize: 10, color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}>
                          Tag: {asset.barcode}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ fontWeight: 600, color: "var(--color-text)" }}>
                        {asset.brand} {asset.model}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{asset.specs || asset.category}</div>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <Badge
                        status={isDeployed ? "info" : "success"}
                        label={isDeployed ? "IN FIELD" : "IN DEPOT"}
                      />
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: asset.condition === "WORKING" ? "var(--color-success)" : "var(--color-danger)",
                        }}
                      >
                        {asset.condition || "WORKING"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 16px", color: "var(--color-text-muted)", fontSize: 12 }}>
                      {asset.currentStaffId ? `Staff: ${asset.currentStaffId}` : "Depot Storage"}
                    </td>
                    <td style={{ padding: "12px 16px", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: 6 }}>
                        {!isDeployed ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleMovement("issue", asset)}
                          >
                            Checkout →
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleMovement("return", asset)}
                          >
                            Check-In ↵
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Register Asset Modal */}
      {isRegisterOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            zIndex: 999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 12,
              padding: 24,
              maxWidth: 500,
              width: "100%",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18 }}>Register New Hardware Asset</h3>
              <button
                type="button"
                onClick={() => setIsRegisterOpen(false)}
                style={{ background: "transparent", border: "none", color: "var(--text-muted, #8A98AD)", cursor: "pointer", fontSize: 18 }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegisterAsset} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Field label="Serial Number *" required>
                <Input
                  required
                  placeholder="e.g. CAM-CP-4MP-9812"
                  value={newAsset.serialNumber}
                  onChange={(e) => setNewAsset({ ...newAsset, serialNumber: e.target.value })}
                />
              </Field>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Category">
                  <Select
                    value={newAsset.category}
                    onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value })}
                  >
                    <option value="Camera">Surveillance Camera</option>
                    <option value="Recorder">Recorder (NVR/DVR)</option>
                    <option value="IT_Hardware">Laptop / PC / Printer</option>
                    <option value="Power_Infra">UPS / Power Backup</option>
                    <option value="Fire_Safety">Fire Alarm / Smoke</option>
                  </Select>
                </Field>

                <Field label="Brand">
                  <Input
                    placeholder="e.g. CP Plus, Hikvision"
                    value={newAsset.brand}
                    onChange={(e) => setNewAsset({ ...newAsset, brand: e.target.value })}
                  />
                </Field>
              </div>

              <Field label="Model / Technical Specs">
                <Input
                  placeholder="e.g. 4MP IR Network Bullet, 50m IR, IP67"
                  value={newAsset.specs}
                  onChange={(e) => setNewAsset({ ...newAsset, specs: e.target.value })}
                />
              </Field>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 12 }}>
                <Button variant="outline" size="md" type="button" onClick={() => setIsRegisterOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="md" type="submit">
                  Register Asset into Depot
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Barcode Scanner Modal */}
      <ScannerSheet
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={handleScan}
        title="Inventory Asset Scanner"
        subtitle="Align physical serial barcode or Code128 tag"
      />
    </div>
  );
}
