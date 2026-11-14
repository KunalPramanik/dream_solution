"use client";
import React, { useState, useEffect } from "react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Badge } from "../ui/Badge";
import { Field } from "../ui/Field";
import { ScannerSheet } from "../scanner/ScannerSheet";

export function DeploymentsManager({ user }) {
  const [venues, setVenues] = useState([]);
  const [manifestItems, setManifestItems] = useState([]);
  const [selectedVenueId, setSelectedVenueId] = useState("");
  const [loading, setLoading] = useState(true);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [activeManifestItem, setActiveManifestItem] = useState(null);
  const [isVenueModalOpen, setIsVenueModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const [newVenue, setNewVenue] = useState({
    venueName: "",
    district: "Purba Bardhaman",
    scenario: "ELECTION",
    latitude: 23.4542,
    longitude: 88.3378,
    radiusMeters: 250,
  });

  const fetchVenues = async () => {
    setLoading(true);
    try {
      const token = JSON.parse(window.localStorage.getItem("ds_vault_session") || "{}").accessToken;
      const res = await fetch("/api/v1/deployments/venues", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (Array.isArray(data.venues)) {
        setVenues(data.venues);
        if (data.venues.length > 0 && !selectedVenueId) {
          setSelectedVenueId(data.venues[0].venueId);
        }
      }
    } catch (e) {
      console.error("Failed to load venues:", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchManifest = async (venueId) => {
    if (!venueId) return;
    try {
      const token = JSON.parse(window.localStorage.getItem("ds_vault_session") || "{}").accessToken;
      const res = await fetch(`/api/v1/deployments/manifest?venueId=${encodeURIComponent(venueId)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (Array.isArray(data.manifest)) {
        setManifestItems(data.manifest);
      }
    } catch (e) {
      console.error("Failed to load manifest:", e);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  useEffect(() => {
    if (selectedVenueId) {
      fetchManifest(selectedVenueId);
    }
  }, [selectedVenueId]);

  const handleScanCode = async (scannedCode) => {
    if (!activeManifestItem) {
      setStatusMessage(`Scanned ${scannedCode}. Select a manifest item to confirm installation.`);
      return;
    }

    try {
      const token = JSON.parse(window.localStorage.getItem("ds_vault_session") || "{}").accessToken;
      const res = await fetch("/api/v1/deployments/manifest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "verify_install",
          manifestId: activeManifestItem.manifestId,
          scannedCode,
          technicianNotes: "Verified via continuous camera scanner in field",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Installation verification failed.");

      setStatusMessage(`✓ Installed item ${activeManifestItem.itemType} verified with tag ${scannedCode}.`);
      setActiveManifestItem(null);
      fetchManifest(selectedVenueId);
      setTimeout(() => setStatusMessage(""), 5000);
    } catch (err) {
      alert(`⚠️ Mismatch or Verification Error: ${err.message}`);
    }
  };

  const handleCreateVenue = async (e) => {
    e.preventDefault();
    try {
      const token = JSON.parse(window.localStorage.getItem("ds_vault_session") || "{}").accessToken;
      const res = await fetch("/api/v1/deployments/venues", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newVenue),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create venue.");

      setIsVenueModalOpen(false);
      fetchVenues();
      setStatusMessage(`✓ Registered venue ${data.venue?.venueName}`);
      setTimeout(() => setStatusMessage(""), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  const exportManifestCSV = () => {
    if (manifestItems.length === 0) return alert("No manifest items to export.");
    const headers = ["ManifestID", "VenueID", "ItemType", "SerialNumber", "Status", "AllocatedAt"];
    const rows = manifestItems.map((m) => [
      m.manifestId,
      m.venueId,
      m.itemType,
      m.assignedSerialNumber || "UNASSIGNED",
      m.status,
      m.allocatedAt || "",
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `manifest_${selectedVenueId || "all"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const selectedVenue = venues.find((v) => v.venueId === selectedVenueId);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, color: "var(--color-text)" }}>
            Field Deployments &amp; Venue Manifests
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--color-text-muted)" }}>
            Manage polling booths, exam halls, and factory geofences with barcode manifest checkout
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <Button variant="secondary" size="md" onClick={exportManifestCSV}>
            ⬇ Export CSV
          </Button>
          <Button variant="primary" size="md" onClick={() => setIsVenueModalOpen(true)}>
            + Register Venue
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

      {/* Venues Selector Strip */}
      <div
        style={{
          display: "flex",
          gap: 12,
          overflowX: "auto",
          paddingBottom: 4,
        }}
      >
        {venues.map((venue) => {
          const isSelected = venue.venueId === selectedVenueId;
          return (
            <div
              key={venue.venueId}
              onClick={() => setSelectedVenueId(venue.venueId)}
              style={{
                minWidth: 220,
                padding: "12px 16px",
                background: isSelected ? "var(--color-surface-2)" : "var(--color-surface)",
                border: `1.5px solid ${isSelected ? "var(--color-primary)" : "var(--color-border)"}`,
                borderRadius: 8,
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14, color: "var(--color-text)" }}>
                {venue.venueName}
              </div>
              <div style={{ fontSize: 11, color: "var(--color-text-muted)", marginTop: 2 }}>
                {venue.district} • Radius {venue.radiusMeters || 200}m
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                <Badge status="info" label={venue.scenario || "ELECTION"} />
                <span style={{ fontSize: 11, color: "var(--color-primary)", fontWeight: 600 }}>
                  ID: {venue.venueId}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Venue Manifest Overview */}
      {selectedVenue && (
        <Card
          title={`Deployment Manifest: ${selectedVenue.venueName} (${selectedVenue.venueId})`}
          subtitle={`Geofence Lock: ${selectedVenue.latitude?.toFixed(4)}, ${selectedVenue.longitude?.toFixed(4)} (±${selectedVenue.radiusMeters}m)`}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
              Checklist of allocated cameras, NVRs, and 4G routers requiring on-site scan verification
            </span>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setActiveManifestItem(manifestItems.find((i) => i.status !== "INSTALLED") || manifestItems[0]);
                setScannerOpen(true);
              }}
            >
              📷 Scan &amp; Verify Item
            </Button>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
            <thead>
              <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Item &amp; Purpose</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Assigned Serial</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Installation Status</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)", textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {manifestItems.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ padding: 24, textAlign: "center", color: "var(--color-text-muted)" }}>
                    No manifest items allocated for this venue yet.
                  </td>
                </tr>
              ) : (
                manifestItems.map((item) => {
                  const isInstalled = item.status === "INSTALLED";
                  return (
                    <tr key={item.manifestId} style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
                      <td style={{ padding: "10px 14px" }}>
                        <div style={{ fontWeight: 600, color: "var(--color-text)" }}>{item.itemType}</div>
                        <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{item.manifestId}</div>
                      </td>
                      <td style={{ padding: "10px 14px", fontFamily: "var(--font-mono)" }}>
                        {item.assignedSerialNumber || (
                          <span style={{ color: "var(--color-text-muted)", fontStyle: "italic" }}>Pending checkout</span>
                        )}
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        <Badge
                          status={isInstalled ? "success" : "warning"}
                          label={isInstalled ? "VERIFIED & AIMED" : "PENDING INSTALL"}
                        />
                      </td>
                      <td style={{ padding: "10px 14px", textAlign: "right" }}>
                        {!isInstalled && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setActiveManifestItem(item);
                              setScannerOpen(true);
                            }}
                          >
                            Scan Tag →
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </Card>
      )}

      {/* Register Venue Modal */}
      {isVenueModalOpen && (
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
              maxWidth: 480,
              width: "100%",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 18 }}>Register New Venue &amp; Geofence</h3>
              <button
                type="button"
                onClick={() => setIsVenueModalOpen(false)}
                style={{ background: "transparent", border: "none", color: "var(--text-muted, #8A98AD)", cursor: "pointer", fontSize: 18 }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateVenue} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Field label="Venue Name *" required>
                <Input
                  required
                  placeholder="e.g. Purbasthali High School Polling Center"
                  value={newVenue.venueName}
                  onChange={(e) => setNewVenue({ ...newVenue, venueName: e.target.value })}
                />
              </Field>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="District">
                  <Input
                    value={newVenue.district}
                    onChange={(e) => setNewVenue({ ...newVenue, district: e.target.value })}
                  />
                </Field>
                <Field label="Scenario">
                  <Select
                    value={newVenue.scenario}
                    onChange={(e) => setNewVenue({ ...newVenue, scenario: e.target.value })}
                  >
                    <option value="ELECTION">Election Webcasting</option>
                    <option value="EXAM">University / Board Exam</option>
                    <option value="FACTORY">Industrial Factory</option>
                    <option value="PUJA">Puja Pandal Event</option>
                  </Select>
                </Field>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Latitude">
                  <Input
                    type="number"
                    step="0.0001"
                    value={newVenue.latitude}
                    onChange={(e) => setNewVenue({ ...newVenue, latitude: parseFloat(e.target.value) || 0 })}
                  />
                </Field>
                <Field label="Longitude">
                  <Input
                    type="number"
                    step="0.0001"
                    value={newVenue.longitude}
                    onChange={(e) => setNewVenue({ ...newVenue, longitude: parseFloat(e.target.value) || 0 })}
                  />
                </Field>
              </div>

              <Field label="Geofence Radius (Meters)">
                <Input
                  type="number"
                  value={newVenue.radiusMeters}
                  onChange={(e) => setNewVenue({ ...newVenue, radiusMeters: parseInt(e.target.value, 10) || 200 })}
                />
              </Field>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 12 }}>
                <Button variant="outline" size="md" type="button" onClick={() => setIsVenueModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="md" type="submit">
                  Create Venue &amp; Lock Geofence
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Barcode Scanner */}
      <ScannerSheet
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={handleScanCode}
        title="Manifest Verification Scanner"
        subtitle={
          activeManifestItem
            ? `Scan serial tag for: ${activeManifestItem.itemType}`
            : "Scan equipment tag to cross-reference"
        }
      />
    </div>
  );
}
