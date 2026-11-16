"use client";

import React, { useState, useEffect } from "react";
import { createQRCode } from "../../lib/qrcode.js";

export const StaffType = {
  PERMANENT: "PERMANENT",
  TEMPORARY: "TEMPORARY",
  AUTHORITY: "AUTHORITY",
};

export const ProjectCategory = {
  ELECTION: "ELECTION",
  BOARD_EXAM: "BOARD_EXAM",
  DURGA_PUJA: "DURGA_PUJA",
  INDUSTRIAL: "INDUSTRIAL",
  HOUSE: "HOUSE",
  MELA: "MELA",
};

export const DocumentType = {
  AADHAAR: "AADHAAR",
  VOTER_ID: "VOTER_ID",
  DRIVING_LICENCE: "DRIVING_LICENCE",
  PAN: "PAN",
};

export default function StaffRosterManager({ onOpenScanner }) {
  const [staffList, setStaffList] = useState([]);
  const [filterRole, setFilterRole] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedStaffKyc, setSelectedStaffKyc] = useState(null);
  const [showKycModal, setShowKycModal] = useState(false);
  const [kycReason, setKycReason] = useState("");
  const [selectedStaffCard, setSelectedStaffCard] = useState(null);
  const [qrSvg, setQrSvg] = useState("");

  // New staff form state
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("technician");
  const [staffType, setStaffType] = useState(StaffType.TEMPORARY);
  const [projectCategory, setProjectCategory] = useState(ProjectCategory.ELECTION);
  const [district, setDistrict] = useState("Purba Bardhaman");
  const [wagesPaise, setWagesPaise] = useState(150000); // ₹1,500/day
  const [validityDays, setValidityDays] = useState(30);

  const reloadStaff = async () => {
    try {
      const res = await fetch("/api/v1/staff/roster");
      const data = await res.json();
      if (data && data.staff) {
        setStaffList(data.staff);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    reloadStaff();
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("ds_token") || sessionStorage.getItem("ds_token") : "";
      const res = await fetch("/api/v1/staff/roster", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name,
          mobile,
          email,
          role,
          staffType,
          projectCategory,
          jurisdiction: { district },
          wagesOrContractPaise: Number(wagesPaise),
          validityDays: Number(validityDays),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to register staff");
      setShowAddModal(false);
      setName("");
      setMobile("");
      setEmail("");
      reloadStaff();
      alert("Staff registered successfully with initial temporary PIN.");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleInspectKyc = async (staff) => {
    const reason = prompt("Enter official reason for KYC inspection (Audit Logged):", "Compliance Audit");
    if (!reason) return;
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("ds_token") || sessionStorage.getItem("ds_token") : "";
      const res = await fetch(`/api/v1/staff/kyc?staffId=${encodeURIComponent(staff.id)}&reason=${encodeURIComponent(reason)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to inspect KYC record");
      setSelectedStaffKyc(data.data || { staffId: staff.id, documents: [], selfie: null });
      setShowKycModal(true);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleShowIdCard = (staff) => {
    setSelectedStaffCard(staff);
    try {
      const passUrl = `https://dreamsolutions.in/verify/id/${staff.id}`;
      const svg = createQRCode(passUrl);
      setQrSvg(svg);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeactivate = async (id) => {
    if (confirm(`Deactivate access for staff ${id}?`)) {
      setStaffList((prev) => prev.map((s) => (s.id === id ? { ...s, status: "DEACTIVATED" } : s)));
    }
  };

  const handleExtend = async (id) => {
    const days = prompt("Enter additional validity days:", "30");
    if (days && Number(days) > 0) {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("ds_token") || sessionStorage.getItem("ds_token") : "";
        const res = await fetch("/api/v1/staff/extend", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            staffId: id,
            additionalDays: Number(days),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to extend validity");
        reloadStaff();
      } catch (e) {
        alert(e.message);
      }
    }
  };

  // Filtered staff list
  const filtered = staffList.filter((s) => {
    const matchesRole = filterRole === "ALL" || s.role === filterRole;
    const matchesQuery =
      !searchQuery ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.mobile.includes(searchQuery);
    return matchesRole && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
            Staff Roster, KYC & ID Pass Management
          </h2>
          <p className="text-xs text-slate-400">
            PRD v2 §5: Manage technicians, supervisors, authority passes, and inspect encrypted KYC records.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow transition"
          >
            + Register Staff
          </button>
          {onOpenScanner && (
            <button
              onClick={() => onOpenScanner((val) => setSearchQuery(val))}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              Scan Staff ID
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, ID (e.g. EMP-), or mobile..."
          className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
        />

        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
        >
          <option value="ALL">All Roles</option>
          <option value="technician">Technicians</option>
          <option value="supervisor">Supervisors</option>
          <option value="authority">District / State Authority</option>
          <option value="owner">Owners / Admins</option>
        </select>
      </div>

      {/* Roster Table */}
      <div className="overflow-x-auto bg-slate-900 border border-slate-800 rounded-xl">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950/80 text-slate-400 font-semibold uppercase border-b border-slate-800">
            <tr>
              <th className="px-4 py-3">Staff ID & Name</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Role & Type</th>
              <th className="px-4 py-3">Jurisdiction</th>
              <th className="px-4 py-3">Account Gate</th>
              <th className="px-4 py-3">Validity</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No staff members match the query.
                </td>
              </tr>
            ) : (
              filtered.map((staff) => (
                <tr key={staff.id} className="hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 font-medium text-white">
                    <div>{staff.name}</div>
                    <div className="font-mono text-[10px] text-blue-400">{staff.id}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{staff.mobile}</div>
                    {staff.email && <div className="text-[10px] text-slate-400">{staff.email}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="capitalize px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">
                      {staff.role}
                    </span>
                    <div className="text-[10px] text-slate-500 mt-0.5">{staff.staffType}</div>
                  </td>
                  <td className="px-4 py-3">
                    {staff.jurisdiction?.district || "Purba Bardhaman"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                        staff.accountState === "ACTIVE"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : "bg-amber-950 text-amber-400 border border-amber-800"
                      }`}
                    >
                      {staff.accountState || "TEMP_PIN"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[11px]">
                    <div>{new Date(staff.validUntil).toLocaleDateString("en-IN")}</div>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <button
                      onClick={() => handleShowIdCard(staff)}
                      title="View ID Pass"
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-200 text-[11px]"
                    >
                      Pass
                    </button>
                    <button
                      onClick={() => handleInspectKyc(staff)}
                      title="Audit KYC"
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-blue-300 text-[11px]"
                    >
                      KYC
                    </button>
                    <button
                      onClick={() => handleExtend(staff.id)}
                      title="Extend 30 Days"
                      className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-emerald-300 text-[11px]"
                    >
                      Extend
                    </button>
                    <button
                      onClick={() => handleDeactivate(staff.id)}
                      title="Deactivate"
                      className="px-2 py-1 bg-rose-950 hover:bg-rose-900 border border-rose-800 rounded text-rose-300 text-[11px]"
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* KYC Inspector Modal */}
      {showKycModal && selectedStaffKyc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-lg w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-white">Encrypted KYC Audit Record</h3>
              <button
                onClick={() => setShowKycModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <span className="text-slate-400">Staff Reference:</span>{" "}
                <span className="font-mono text-blue-400">{selectedStaffKyc.staffId}</span>
              </div>

              <div>
                <h4 className="font-semibold text-slate-200 mb-2">Government Documents</h4>
                {selectedStaffKyc.documents && selectedStaffKyc.documents.length > 0 ? (
                  <div className="space-y-2">
                    {selectedStaffKyc.documents.map((doc, idx) => (
                      <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded flex justify-between items-center">
                        <div>
                          <div className="font-medium text-white">{doc.type}</div>
                          <div className="font-mono text-emerald-400">{doc.maskedNumber}</div>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded text-[10px]">
                          VERIFIED
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 bg-slate-950 text-slate-500 rounded">No document submitted yet.</div>
                )}
              </div>

              {selectedStaffKyc.selfie && (
                <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                  <div className="font-medium text-white mb-1">Live Face Selfie</div>
                  <div className="text-[10px] text-slate-400">
                    Live check passed at: {new Date(selectedStaffKyc.selfie.capturedAt).toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 truncate">
                    Hash: {selectedStaffKyc.selfie.fileHash}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowKycModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs"
              >
                Close Audit View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ID Pass Preview Modal */}
      {selectedStaffCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">Official Pass</span>
              <button onClick={() => setSelectedStaffCard(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="bg-gradient-to-b from-slate-950 to-slate-900 p-6 rounded-xl border border-slate-700 shadow-inner">
              <div className="w-16 h-16 rounded-full bg-blue-600/20 border-2 border-blue-500 flex items-center justify-center mx-auto mb-3 text-blue-400 font-bold text-xl">
                {selectedStaffCard.name.slice(0, 1)}
              </div>

              <h4 className="text-base font-bold text-white">{selectedStaffCard.name}</h4>
              <p className="text-xs font-mono text-blue-400 mb-1">{selectedStaffCard.id}</p>
              <p className="text-[11px] text-slate-400 capitalize mb-4">{selectedStaffCard.role} • {selectedStaffCard.staffType}</p>

              {/* QR Code Container */}
              <div
                className="bg-white p-3 rounded-xl mx-auto w-40 h-40 flex items-center justify-center shadow-lg"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              ></div>

              <p className="text-[10px] text-slate-500 mt-4">
                Scan with official app to verify signature & validity on Dream Solutions network.
              </p>
            </div>

            <div className="mt-4 flex justify-center">
              <button
                onClick={() => setSelectedStaffCard(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs rounded-lg"
              >
                Close Pass
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Register Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-bold text-white">Register New Staff Member</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Subir Ghosh"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Mobile (+91)</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10 digit mobile"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@domain.com"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Operational Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-2 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                  >
                    <option value="technician">Technician</option>
                    <option value="supervisor">Supervisor</option>
                    <option value="authority">Authority</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Staff Type</label>
                  <select
                    value={staffType}
                    onChange={(e) => setStaffType(e.target.value)}
                    className="w-full px-2 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                  >
                    <option value={StaffType.TEMPORARY}>Temporary / Event</option>
                    <option value={StaffType.PERMANENT}>Permanent</option>
                    <option value={StaffType.AUTHORITY}>Authority Observer</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">District Jurisdiction</label>
                  <input
                    type="text"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Validity Days</label>
                  <input
                    type="number"
                    value={validityDays}
                    onChange={(e) => setValidityDays(e.target.value)}
                    min={1}
                    max={365}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Daily Wage / Contract Rate (Paise)</label>
                <input
                  type="number"
                  value={wagesPaise}
                  onChange={(e) => setWagesPaise(e.target.value)}
                  step={100}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                  required
                />
                <span className="text-[10px] text-slate-400">₹{(wagesPaise / 100).toFixed(2)} per day</span>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded"
                >
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
