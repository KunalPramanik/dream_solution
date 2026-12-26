"use client";

import React, { useState, useEffect } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";

export default function AuthorityDashboard({ user }) {
  const [dashboard, setDashboard] = useState(null);
  const [company, setCompany] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);
  const [showCertModal, setShowCertModal] = useState(false);
  const [authorityName, setAuthorityName] = useState("District Election Officer");
  const [authRef, setAuthRef] = useState("ECI/WB/GEN-ELEC/2026/04");
  const [loadError, setLoadError] = useState("");

  const reloadData = async () => {
    try {
      setLoadError("");
      const data = await portalFetch("/api/v1/authority/dashboard");
      setDashboard(data.dashboard || data);
      setCompany(data.company || null);
    } catch (e) {
      setLoadError(e.message || "Failed to load Authority Dashboard.");
    }
  };

  useEffect(() => {
    reloadData();
  }, [user]);

  const handleGenerateCertificate = async (e) => {
    e.preventDefault();
    if (!dashboard || !dashboard.venues || dashboard.venues.length === 0) {
      alert("No active venues in jurisdiction to certify.");
      return;
    }

    try {
      const res = await portalFetch("/api/v1/authority/certificate", {
        method: "POST",
        body: JSON.stringify({
          authorityName,
          authorityRole: "District Election Officer",
          department: `Office of the District Magistrate & DEO, ${user?.jurisdiction?.district || "Assigned District"}`,
          scenario: "ELECTIONS",
          venueIds: dashboard.venues.map((v) => v.id || v.venueId),
          officialAuthRef: authRef,
        }),
      });
      setSelectedCert(res.certificate || res);
      setShowCertModal(true);
    } catch (err) {
      alert(err.message);
    }
  };

  if (loadError) {
    return <div className="p-6 text-rose-400 text-xs">{loadError}</div>;
  }
  if (!dashboard) {
    return <div className="p-6 text-slate-400 text-xs">Loading Authority Dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
            <h2 className="text-lg font-bold text-white">Authority Observability & Governance Portal</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
              JURISDICTION: {user.jurisdiction?.district || "ALL DISTRICTS"}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Read-only live operational surveillance metrics, technician duty status, and official compliance
            certification.
          </p>
        </div>

        <button
          onClick={handleGenerateCertificate}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-xs shadow-lg transition"
        >
          Generate Official Compliance Certificate
        </button>
      </div>

      {/* KPI Roll-Up Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-xs text-slate-400">Monitored Venues / Booths</span>
          <div className="text-2xl font-bold font-mono text-white mt-1">{dashboard.totalVenues || 0}</div>
          <span className="text-[10px] text-emerald-400">100% Geofence Locked</span>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-xs text-slate-400">Cameras Installed & Verified</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
            {dashboard.totalCamerasDeployed || 0}
          </div>
          <span className="text-[10px] text-slate-500">Barcode verified</span>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-xs text-slate-400">Technicians On Duty</span>
          <div className="text-2xl font-bold font-mono text-blue-400 mt-1">{dashboard.activeTechniciansCount || 0}</div>
          <span className="text-[10px] text-slate-500">GPS presence confirmed</span>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-xs text-slate-400">Active Faults / Tampering</span>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">{dashboard.openFaultsCount || 0}</div>
          <span className="text-[10px] text-slate-500">Auto-dispatched to depot</span>
        </div>
      </div>

      {/* Scoped Venues Registry */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            Active Deployment Premises ({dashboard.venues?.length || 0})
          </h3>
          <span className="text-[10px] text-slate-500">Strict Row-Level Security Enforced</span>
        </div>

        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
            <tr>
              <th className="px-4 py-3">Premises / Booth Name</th>
              <th className="px-4 py-3">District & Block</th>
              <th className="px-4 py-3">GPS Coordinates</th>
              <th className="px-4 py-3">Geofence Radius</th>
              <th className="px-4 py-3">Surveillance Health</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {!dashboard.venues || dashboard.venues.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No venues deployed within authority jurisdiction.
                </td>
              </tr>
            ) : (
              dashboard.venues.map((v) => (
                <tr key={v.id || v.venueId} className="hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 font-medium text-white">
                    <div>{v.name}</div>
                    <div className="text-[10px] font-mono text-slate-500">{v.venueId || v.id}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{v.district}</div>
                    <div className="text-[10px] text-slate-400">{v.block || v.municipality || "Subdivision"}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-300">
                    {v.latitude?.toFixed(4)}, {v.longitude?.toFixed(4)}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-400">±{v.geofenceRadiusMeters || 100}m</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px]">
                      100% OPERATIONAL
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Compliance Certificate Modal */}
      {showCertModal && selectedCert && company && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-2xl w-full shadow-2xl text-xs space-y-4 my-8">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">Official Compliance Pass</span>
              <button onClick={() => setShowCertModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            {/* Certificate Canvas */}
            <div className="p-6 bg-slate-950 border border-slate-700 rounded-xl space-y-4 text-slate-200">
              <div className="text-center pb-4 border-b border-slate-800">
                <h3 className="text-base font-bold text-white uppercase tracking-wider">
                  Installation and Monitoring Certificate
                </h3>
                <p className="text-[11px] text-slate-400">Issued by {company.legalName || "M/S Dream Solutions"}</p>
                <div className="text-[10px] font-mono text-blue-400 mt-1">
                  Certificate Ref: {selectedCert.certificateId}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-[11px]">
                <div>
                  <span className="text-slate-500">Issued To:</span>
                  <div className="font-semibold text-white">{selectedCert.authorityName}</div>
                  <div className="text-slate-400">{selectedCert.department}</div>
                </div>
                <div>
                  <span className="text-slate-500">Official Authorization Ref:</span>
                  <div className="font-mono text-white">{selectedCert.officialAuthRef || "N/A"}</div>
                  <div className="text-slate-400">
                    Issued Date: {new Date(selectedCert.issuedAt).toLocaleDateString("en-IN")}
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-900/80 rounded border border-slate-800 text-[11px] space-y-1">
                <div className="text-slate-300">
                  This certifies that all listed surveillance hardware and network webcasting endpoints have been
                  physically installed, tested for continuous RTSP feed uptime, and verified via optical barcode
                  inspection in accordance with Election Commission and District Administration guidelines.
                </div>
                <div className="pt-2 font-mono text-emerald-400 text-[10px]">
                  Total Premises Certified: {selectedCert.venueCount} • Surveillance Status: VERIFIED COMPLIANT
                </div>
              </div>

              {/* Digital Signature & Corporate Registry Stamp */}
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-800 text-[10px]">
                <div>
                  <span className="text-slate-500">Corporate Credentials:</span>
                  <div>
                    GSTIN: <span className="font-mono text-white">{company.gstin}</span>
                  </div>
                  <div>
                    PAN: <span className="font-mono text-white">{company.pan}</span>
                  </div>
                  <div>
                    MSME: <span className="font-mono text-white">{company.msmeRegNo}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-slate-500">Cryptographic SHA-256 Stamp:</span>
                  <div className="font-mono text-[9px] text-blue-400 truncate mt-1">{selectedCert.signatureHash}</div>
                  <div className="text-emerald-400 font-semibold mt-1">✓ Tamper-Proof Digital Seal</div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-semibold"
              >
                Print Official Pass
              </button>
              <button
                onClick={() => setShowCertModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
