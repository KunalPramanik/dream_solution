"use client";
import React, { useState, useEffect } from "react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";

export function LossFaultDashboard({ user }) {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const token = JSON.parse(window.localStorage.getItem("ds_vault_session") || "{}").accessToken;
      const res = await fetch("/api/v1/inventory/loss-report", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (Array.isArray(data.reports)) {
        setIncidents(data.reports);
      }
    } catch (e) {
      console.error("Failed to fetch loss incidents:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const handleApprove = async (reportId, condition) => {
    try {
      const token = JSON.parse(window.localStorage.getItem("ds_vault_session") || "{}").accessToken;
      const res = await fetch("/api/v1/inventory/loss-report", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reportId,
          approvedCondition: condition,
          recoveryPlan: condition === "REPAIR" ? "Send to authorized CP Plus service center" : "Deduct from security deposit / vendor PO",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Approval failed.");

      setStatusMessage(`✓ ${data.message}`);
      fetchIncidents();
      setTimeout(() => setStatusMessage(""), 4000);
    } catch (err) {
      alert(err.message);
    }
  };

  const faultyCount = incidents.filter((i) => i.conditionReported === "FAULTY").length;
  const lostCount = incidents.filter((i) => i.conditionReported === "LOST").length;
  const totalLossPaise = incidents.reduce((sum, i) => sum + (Number(i.estimatedLossPaise) || 240000), 0);

  return (
    <Card
      title="Hardware Loss &amp; Fault Dashboard (PRD §4.6)"
      subtitle="Owner control center tracking damaged, inoperable, or lost field cameras and power adapters"
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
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

        {/* Top Summary Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
          <div style={{ background: "var(--color-surface-2)", padding: 14, borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Total Incidents Logged</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--color-text)", marginTop: 2 }}>
              {incidents.length} items
            </div>
          </div>
          <div style={{ background: "var(--color-surface-2)", padding: 14, borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Inoperable / Faulty</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--color-warning)", marginTop: 2 }}>
              {faultyCount} units
            </div>
          </div>
          <div style={{ background: "var(--color-surface-2)", padding: 14, borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Missing / Lost In Transit</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--color-danger)", marginTop: 2 }}>
              {lostCount} units
            </div>
          </div>
          <div style={{ background: "var(--color-surface-2)", padding: 14, borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Estimated Value Impact</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "var(--color-primary)", marginTop: 2 }}>
              ₹{(totalLossPaise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Incident List Table */}
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
          <thead>
            <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
              <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Asset Serial</th>
              <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Condition</th>
              <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Reported Reason</th>
              <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Reported By</th>
              <th style={{ padding: "10px 14px", color: "var(--color-text-muted)", textAlign: "right" }}>Review Action</th>
            </tr>
          </thead>
          <tbody>
            {incidents.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 24, textAlign: "center", color: "var(--color-text-muted)" }}>
                  ✓ Zero active loss or fault reports pending.
                </td>
              </tr>
            ) : (
              incidents.map((inc) => (
                <tr key={inc.reportId} style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
                  <td style={{ padding: "10px 14px", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--color-primary)" }}>
                    {inc.serialNumber}
                    <div style={{ fontSize: 10, color: "var(--color-text-muted)", fontFamily: "var(--font-sans)" }}>
                      Report #{inc.reportId}
                    </div>
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    <Badge
                      status={inc.conditionReported === "LOST" ? "danger" : "warning"}
                      label={inc.conditionReported}
                    />
                  </td>
                  <td style={{ padding: "10px 14px", color: "var(--color-text)" }}>
                    {inc.reason}
                    {inc.district && (
                      <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>Location: {inc.district}</div>
                    )}
                  </td>
                  <td style={{ padding: "10px 14px", color: "var(--color-text-muted)", fontSize: 12 }}>
                    Staff: {inc.reportedByStaffId || "Technician"}
                  </td>
                  <td style={{ padding: "10px 14px", textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: 6 }}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleApprove(inc.reportId, "REPAIR")}
                      >
                        Route Repair
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleApprove(inc.reportId, "LOST")}
                      >
                        Write Off
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
