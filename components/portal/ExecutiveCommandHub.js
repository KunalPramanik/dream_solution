"use client";
import React, { useState, useEffect } from "react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { KpiCard } from "../ui/AnalyticsCards";
import { ScannerSheet } from "../scanner/ScannerSheet";
import { portalFetch } from "../../lib/api/portal-client.js";
import { Check, CheckCircle2, RefreshCw } from "lucide-react";

export function ExecutiveCommandHub({ user, onNavigate }) {
  const [kpiData, setKpiData] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [scannedFeedback, setScannedFeedback] = useState(null);

  const fetchHubData = async () => {
    setLoading(true);
    try {
      const [kpiRes, telRes, alertRes, aiRes] = await Promise.all([
        portalFetch("/api/v1/command/kpis").catch(() => ({})),
        portalFetch("/api/v1/command/telemetry").catch(() => ({})),
        portalFetch("/api/v1/command/alerts").catch(() => ({ alerts: [] })),
        portalFetch("/api/v1/command/ai-analysis").catch(() => null),
      ]);

      if (kpiRes?.kpis) setKpiData(kpiRes);
      if (telRes?.hourly) setTelemetry(telRes);
      if (Array.isArray(alertRes?.alerts)) setAlerts(alertRes.alerts);
      if (aiRes?.success) setAiAnalysis(aiRes);
    } catch (e) {
      console.error("Error fetching command hub data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHubData();
    const interval = setInterval(fetchHubData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleScanCode = (code, format) => {
    setScannedFeedback(`Scanned ${format.toUpperCase()}: ${code}`);
    setTimeout(() => setScannedFeedback(null), 4000);
  };

  const handleDismissAlert = async (alertId) => {
    try {
      await portalFetch(`/api/v1/command/alerts/mark-seen`, {
        method: "POST",
        body: JSON.stringify({ alertId }),
      });
      setAlerts((prev) => prev.filter((a) => a.id !== alertId));
    } catch {}
  };

  const kpis = kpiData?.kpis || {
    newBookings: 0,
    todaysVisits: 0,
    pendingJobs: 0,
    unitsDeployed: 0,
    stockInWarehouse: 0,
    totalStockUnits: 0,
    revenueReceivedRupees: "0.00",
    balanceDueRupees: "0.00",
    unseenAlerts: 0,
  };

  const lossDashboard = kpiData?.assetHealthAndLoss || {};

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* AI Operational Analysis Card */}
      {aiAnalysis && (
        <Card
          title="Operational Diagnostics"
          subtitle={`Live diagnostics computed at ${new Date(aiAnalysis.generatedAt).toLocaleTimeString("en-IN")} • Health Score: ${aiAnalysis.healthScore}/100`}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div
                style={{ display: "flex", gap: 12, flexWrap: "wrap", fontSize: 12, color: "var(--color-text-muted)" }}
              >
                <span>
                  Utilization:{" "}
                  <strong style={{ color: "var(--color-text)" }}>{aiAnalysis.metrics?.utilizationPct ?? 0}%</strong>
                </span>
                <span>
                  Receivables:{" "}
                  <strong style={{ color: "var(--color-text)" }}>
                    ₹{aiAnalysis.metrics?.totalReceivablesRupees ?? "0.00"}
                  </strong>
                </span>
                <span>
                  Unseen Alerts:{" "}
                  <strong style={{ color: "var(--color-text)" }}>{aiAnalysis.metrics?.unseenAlerts ?? 0}</strong>
                </span>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={fetchHubData}>
                <RefreshCw size={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} /> Refresh AI
                Analysis
              </Button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
              {(aiAnalysis.insights || []).map((ins, i) => (
                <div
                  key={i}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: "var(--color-surface-2)",
                    border: "1px solid var(--color-border-subtle)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--color-text)" }}>{ins.title}</span>
                    <Badge
                      status={
                        ins.severity === "danger"
                          ? "danger"
                          : ins.severity === "warning"
                            ? "warning"
                            : ins.severity === "success"
                              ? "success"
                              : "info"
                      }
                      label={ins.severity.toUpperCase()}
                    />
                  </div>
                  <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-muted)", lineHeight: 1.45 }}>
                    {ins.detail}
                  </p>
                  {onNavigate && ins.targetSection && (
                    <div style={{ marginTop: "auto", paddingTop: 4 }}>
                      <Button type="button" size="sm" variant="ghost" onClick={() => onNavigate(ins.targetSection)}>
                        Open Module →
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Quick Action Ribbon */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          padding: "12px 18px",
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-lg, 12px)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-accent)" }}>
            OPERATIONS / REAL-TIME SECURITY INTELLIGENCE
          </div>
          <h1
            style={{ fontSize: 24, fontWeight: 700, color: "var(--color-text)", margin: 0, letterSpacing: "-0.02em" }}
          >
            Operations Dashboard
          </h1>
          <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: 0 }}>
            Live surveillance telemetry, fleet deployments, and operational controls across West Bengal &amp; pan India.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--color-text)" }}>Operational Quick Actions</div>
            <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
              Continuous barcode scanning, manifest dispatch, and rapid ledger adjustments
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Button variant="primary" size="sm" onClick={() => setScannerOpen(true)}>
            Scan Asset Tag (Barcode/QR)
          </Button>
          {onNavigate && (
            <>
              <Button variant="secondary" size="sm" onClick={() => onNavigate("deployments")}>
                New Deployment
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onNavigate("stock")}>
                Stock Ledger
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onNavigate("billing")}>
                Invoices &amp; GST
              </Button>
              <Button variant="secondary" size="sm" onClick={() => onNavigate("cameras")}>
                Camera Catalogue
              </Button>
            </>
          )}
        </div>
      </div>

      {scannedFeedback && (
        <div
          role="status"
          style={{
            padding: "10px 16px",
            background: "var(--color-success-bg)",
            border: "1px solid var(--color-success)",
            borderRadius: "var(--radius-md)",
            color: "var(--color-success)",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <Check size={15} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} /> {scannedFeedback}
        </div>
      )}

      {/* Top KPI Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 16,
        }}
      >
        <KpiCard
          label="Today's Visits"
          value={String(kpis.todaysVisits ?? 0)}
          delta={{ percent: 0, isPositive: true, text: "Scheduled for today (IST)" }}
        />
        <KpiCard
          label="New / Active Bookings"
          value={String(kpis.newBookings ?? 0)}
          delta={{ percent: 0, isPositive: true, text: "Active ledger orders" }}
        />
        <KpiCard
          label="Pending Jobs"
          value={String(kpis.pendingJobs ?? 0)}
          delta={{ percent: 0, isPositive: true, text: "New or in progress" }}
        />
        <KpiCard
          label="Units Deployed In Field"
          value={String(kpis.unitsDeployed ?? 0)}
          delta={{ percent: 0, isPositive: true, text: "Active on sites" }}
        />
        <KpiCard
          label="Stock In Warehouse"
          value={String(kpis.stockInWarehouse ?? 0)}
          delta={{ percent: 0, isPositive: true, text: `Of ${kpis.totalStockUnits ?? 0} total units` }}
        />
        <KpiCard
          label="Revenue Received (YTD)"
          value={`₹${kpis.revenueReceivedRupees ?? "0.00"}`}
          delta={{ percent: 0, isPositive: true, text: "Verified ledger credits" }}
        />
        <KpiCard
          label="Outstanding Balance Due"
          value={`₹${kpis.balanceDueRupees ?? "0.00"}`}
          delta={{ percent: 0, isPositive: Number(kpis.balanceDueRupees || 0) === 0, text: "Receivables ageing" }}
        />
        <KpiCard
          label="Unseen Critical Alerts"
          value={String(kpis.unseenAlerts)}
          delta={{
            percent: kpis.unseenAlerts > 0 ? 100 : 0,
            isPositive: kpis.unseenAlerts === 0,
            text: kpis.unseenAlerts === 0 ? "All clear" : "Action required",
          }}
        />
      </div>

      {/* Main Grid: Telemetry & District Distribution */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.8fr) minmax(300px, 1.2fr)",
          gap: 20,
        }}
      >
        {/* 24-Hour Telemetry */}
        <Card
          title="24-Hour Surveillance Stream Telemetry"
          subtitle="Real stored health telemetry across active RTSP/RTMP polling booths & control rooms"
        >
          {telemetry?.hourly && telemetry.hourly.length > 0 ? (
            <div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <div style={{ background: "var(--color-surface-2)", padding: 12, borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Avg Fleet Uptime</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "var(--color-success)", marginTop: 2 }}>
                    {telemetry.summary?.averageUptimePercent != null
                      ? `${telemetry.summary.averageUptimePercent}%`
                      : "—"}
                  </div>
                </div>
                <div style={{ background: "var(--color-surface-2)", padding: 12, borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Bandwidth Peak</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "var(--color-primary)", marginTop: 2 }}>
                    {telemetry.summary?.peakBandwidthKbps != null ? `${telemetry.summary.peakBandwidthKbps} Kbps` : "—"}
                  </div>
                </div>
                <div style={{ background: "var(--color-surface-2)", padding: 12, borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Avg Packet Loss</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "var(--color-text)", marginTop: 2 }}>
                    {telemetry.summary?.averagePacketLossPercent != null
                      ? `${telemetry.summary.averagePacketLossPercent}%`
                      : "—"}
                  </div>
                </div>
              </div>

              {/* Bar telemetry visualizer */}
              <div style={{ display: "flex", alignItems: "flex-end", height: 110, gap: 4, padding: "0 4px" }}>
                {telemetry.hourly.slice(-24).map((h, idx) => {
                  const heightPct = Math.max(15, Math.min(100, (h.bandwidthKbps / 11000) * 100));
                  return (
                    <div
                      key={idx}
                      title={`${h.hour}: ${h.bandwidthKbps} Kbps | ${h.uptime}% uptime`}
                      style={{
                        flex: 1,
                        height: `${heightPct}%`,
                        background: h.uptime >= 99.5 ? "var(--color-primary)" : "var(--color-warning)",
                        borderRadius: "2px 2px 0 0",
                        opacity: 0.85,
                        transition: "height 0.3s ease",
                      }}
                    />
                  );
                })}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 6,
                  fontSize: 10,
                  color: "var(--color-text-muted)",
                }}
              >
                <span>00:00 IST</span>
                <span>06:00 IST</span>
                <span>12:00 IST</span>
                <span>18:00 IST</span>
                <span>Now</span>
              </div>
            </div>
          ) : (
            <div style={{ padding: 24, textAlign: "center", color: "var(--color-text-muted)", fontSize: 13 }}>
              Collecting initial stream telemetry pings...
            </div>
          )}
        </Card>

        {/* District Distribution List (live from telemetry/command API, zero hardcoded arrays) */}
        <Card title="District Deployment Fleet" subtitle="West Bengal jurisdiction distribution">
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {(telemetry?.districtDistribution && telemetry.districtDistribution.length > 0
              ? telemetry.districtDistribution
              : []
            ).length === 0 ? (
              <div style={{ padding: "18px 0", textAlign: "center", color: "var(--color-text-muted)", fontSize: 13 }}>
                No active district fleet telemetry reported yet. Register venues in Deployments to populate live counts.
              </div>
            ) : (
              telemetry.districtDistribution.map((d) => (
                <div key={d.district}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, color: "var(--color-text)" }}>{d.district}</span>
                    <span style={{ color: "var(--color-primary)", fontWeight: 700 }}>{d.count} units</span>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: 6,
                      background: "var(--color-surface-2)",
                      borderRadius: 999,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${d.pct || 0}%`,
                        height: "100%",
                        background: "var(--color-primary)",
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Alerts Feed */}
      <Card
        title={`Live Operational Alerts (${alerts.length})`}
        subtitle="Real-time notifications: EVM strongroom double-lock checks, geofence departures, loss incidents"
      >
        {alerts.length === 0 ? (
          <div style={{ padding: "20px 0", textAlign: "center", color: "var(--color-text-muted)", fontSize: 13 }}>
            <CheckCircle2
              size={16}
              aria-hidden="true"
              style={{ verticalAlign: "-3px", marginRight: 6, color: "var(--color-success)" }}
            />{" "}
            Zero unresolved alerts. All operational parameters within normal thresholds.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {alerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 14px",
                  background: "var(--color-surface-2)",
                  border: "1px solid var(--color-border-subtle)",
                  borderRadius: 8,
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Badge
                      status={alert.severity === "CRITICAL" ? "danger" : "warning"}
                      label={alert.type || "ALERT"}
                    />
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)" }}>{alert.message}</span>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--color-text-muted)", marginTop: 4 }}>
                    {alert.venueId ? `Venue: ${alert.venueId} • ` : ""}
                    {new Date(alert.timestamp).toLocaleTimeString()} IST
                  </div>
                </div>

                <Button variant="outline" size="sm" onClick={() => handleDismissAlert(alert.id)}>
                  Dismiss
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 4x4 Module Directory (PDF 02 Operations Portal) */}
      <Card title="Module directory" subtitle="Jump directly to any operational workspace">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(165px, 1fr))",
            gap: 10,
          }}
        >
          {[
            { id: "deployments", label: "Deployments" },
            { id: "manifest", label: "Manifest" },
            { id: "stock", label: "Stock" },
            { id: "roster", label: "Roster" },
            { id: "inquiries", label: "Inquiries" },
            { id: "bookings", label: "Bookings" },
            { id: "rates", label: "Rates" },
            { id: "billing", label: "Billing" },
            { id: "attendance", label: "Attendance" },
            { id: "expenses", label: "Expenses" },
            { id: "audit", label: "Audit" },
            { id: "authority", label: "Authority" },
            { id: "feeds", label: "Feeds" },
            { id: "config", label: "Config" },
            { id: "loss", label: "Loss & faults" },
            { id: "gate", label: "Gate view" },
          ].map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => onNavigate && onNavigate(mod.id)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "11px 14px",
                borderRadius: "var(--radius-md, 10px)",
                background: "rgba(19, 123, 112, 0.08)",
                border: "1px solid rgba(19, 123, 112, 0.2)",
                color: "var(--color-primary)",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                textAlign: "left",
                transition: "background 0.15s ease, transform 0.15s ease",
              }}
            >
              <span>{mod.label}</span>
              <span aria-hidden="true" style={{ fontSize: 12, opacity: 0.75 }}>
                →
              </span>
            </button>
          ))}
        </div>
      </Card>

      {/* Embedded Barcode / QR Scanner Sheet */}
      <ScannerSheet
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={handleScanCode}
        title="Command Hub Asset Scanner"
        subtitle="Scan camera serial or equipment Code128 tag"
      />
    </div>
  );
}
