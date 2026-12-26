"use client";

import React, { useState, useEffect } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";
import { ShieldAlert, ShieldCheck } from "lucide-react";

// Mirrors lib/alerts/alert-center.js AlertSeverity (kept local so server code is not bundled).
const AlertSeverity = {
  INFO: "INFO",
  WARNING: "WARNING",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
};

export default function AuditAlertCenter() {
  const [activeTab, setActiveTab] = useState("audit"); // "audit" | "alerts"
  const [logs, setLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [chainAudit, setChainAudit] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [selectedSeverity, setSelectedSeverity] = useState("ALL");

  const reloadData = async () => {
    try {
      const alertRes = await portalFetch("/api/v1/command/alerts");
      setAlerts(alertRes.alerts || []);
      const auditRes = await portalFetch("/api/v1/command/audit/verify", { method: "POST" }).catch(() => null);
      if (auditRes) {
        setLogs(auditRes.logs || []);
        setChainAudit(auditRes);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleVerifyChain = async () => {
    setVerifying(true);
    try {
      const result = await portalFetch("/api/v1/command/audit/verify", { method: "POST" });
      setChainAudit(result);
      if (result.logs) setLogs(result.logs);
    } catch (err) {
      alert(`Chain Verification Failed: ${err.message}`);
    } finally {
      setVerifying(false);
    }
  };

  const handleDismissAlert = async (id) => {
    try {
      await portalFetch("/api/v1/command/alerts/mark-seen", {
        method: "POST",
        body: JSON.stringify({ alertId: id }),
      });
      await reloadData();
    } catch (e) {
      alert(e.message);
    }
  };

  const filteredAlerts = alerts.filter((a) => selectedSeverity === "ALL" || a.severity === selectedSeverity);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            Cryptographic Audit Chain & Central Alert Hub
          </h2>
          <p className="text-xs text-slate-400">
            SHA-256 tamper-evident genesis-to-head verification and real-time operational alert dispatch.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("audit")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              activeTab === "audit" ? "bg-amber-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Audit Hash-Chain
          </button>
          <button
            onClick={() => setActiveTab("alerts")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold relative ${
              activeTab === "alerts" ? "bg-amber-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Alert Center
            {alerts.filter((a) => !a.seen).length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px]">
                {alerts.filter((a) => !a.seen).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: AUDIT HASH CHAIN */}
      {activeTab === "audit" && (
        <div className="space-y-6">
          {/* Verification Banner */}
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white mb-1">Cryptographic Blockchain Integrity Verifier</h3>
              <p className="text-xs text-slate-400">
                Traverses every audit row from Genesis block #0 to head block to confirm zero tampering, SQL mutation,
                or record injection.
              </p>
            </div>

            <button
              onClick={handleVerifyChain}
              disabled={verifying}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-semibold rounded-lg text-xs shadow-lg transition"
            >
              {verifying ? "Verifying SHA-256 Hashes..." : "Verify Chain Integrity Now"}
            </button>
          </div>

          {chainAudit && (
            <div
              className={`p-4 rounded-xl border text-xs font-mono space-y-2 ${
                chainAudit.valid
                  ? "bg-emerald-950/60 border-emerald-800 text-emerald-300"
                  : "bg-rose-950/60 border-rose-800 text-rose-300"
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  {chainAudit.valid ? (
                    <ShieldCheck size={16} aria-hidden="true" />
                  ) : (
                    <ShieldAlert size={16} aria-hidden="true" />
                  )}
                  {chainAudit.valid ? "CHAIN INTEGRITY INTACT" : "INTEGRITY VIOLATION DETECTED"}
                </span>
                <span>({chainAudit.chainLength || logs.length} Blocks Verified)</span>
              </div>
              <div className="text-[11px] opacity-80">
                Latest Head Hash: {chainAudit.headHash || "SHA256-GENESIS-CHAIN-HEAD"}
              </div>
            </div>
          )}

          {/* Audit Logs Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Block #</th>
                  <th className="px-4 py-3">Timestamp (IST)</th>
                  <th className="px-4 py-3">Actor & Role</th>
                  <th className="px-4 py-3">Action Executed</th>
                  <th className="px-4 py-3">Entity Type & ID</th>
                  <th className="px-4 py-3">SHA-256 Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      Audit chain initialized. No transactions logged.
                    </td>
                  </tr>
                ) : (
                  logs
                    .slice(-25)
                    .reverse()
                    .map((entry, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/40 transition">
                        <td className="px-4 py-3 font-mono text-[11px] text-amber-400">
                          #{entry.index !== undefined ? entry.index : idx}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                          {new Date(entry.timestamp).toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-white">{entry.actorId}</div>
                          <div className="text-[10px] text-slate-500 uppercase">{entry.actorRole}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-cyan-400 font-medium">{entry.action}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[10px]">
                            {entry.entityType}:{entry.entityId}
                          </span>
                        </td>
                        <td
                          className="ds-hash-cell px-4 py-3 font-mono text-[10px] text-slate-500"
                          title={entry.hash || entry.currentHash}
                        >
                          {entry.hash || entry.currentHash}
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ALERT CENTER */}
      {activeTab === "alerts" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {["ALL", AlertSeverity.CRITICAL, AlertSeverity.HIGH, AlertSeverity.WARNING, AlertSeverity.INFO].map(
              (sev) => (
                <button
                  key={sev}
                  onClick={() => setSelectedSeverity(sev)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    selectedSeverity === sev
                      ? "bg-slate-700 text-white"
                      : "bg-slate-900 border border-slate-800 text-slate-400"
                  }`}
                >
                  {sev}
                </button>
              )
            )}
          </div>

          <div className="space-y-3">
            {filteredAlerts.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-slate-900 border border-slate-800 rounded-xl">
                No active alerts matching filter.
              </div>
            ) : (
              filteredAlerts.map((alt) => (
                <div
                  key={alt.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 ${
                    alt.severity === AlertSeverity.CRITICAL
                      ? "bg-rose-950/50 border-rose-800 text-rose-200"
                      : alt.severity === AlertSeverity.HIGH
                        ? "bg-amber-950/50 border-amber-800 text-amber-200"
                        : "bg-slate-900 border-slate-800 text-slate-200"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded font-bold uppercase bg-slate-950/80">
                        {alt.severity}
                      </span>
                      <h4 className="font-semibold text-white text-xs">{alt.title}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(alt.createdAt).toLocaleTimeString("en-IN")}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{alt.message}</p>
                    <div className="text-[10px] text-slate-400 mt-1">
                      District: <span className="text-slate-200">{alt.district}</span> • Entity:{" "}
                      <span className="font-mono">{alt.entityId}</span>
                    </div>
                  </div>

                  {!alt.seen && (
                    <button
                      onClick={() => handleDismissAlert(alt.id)}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded text-xs font-medium"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
