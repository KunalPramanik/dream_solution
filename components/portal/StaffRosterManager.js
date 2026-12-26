"use client";

import React, { useState, useEffect } from "react";
import { createQRCode } from "../../lib/qrcode.js";
import { Modal } from "../ui/Modal";
import { Field } from "../ui/Field";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import CascadingGeoDropdown from "../vault-lens/CascadingGeoDropdown";
import { portalFetch } from "../../lib/api/portal-client.js";
import { BarChart3, Camera, Package } from "lucide-react";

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
  const [kitAssignments, setKitAssignments] = useState([]);
  const [kitTargetStaff, setKitTargetStaff] = useState(null);
  const [kitDestination, setKitDestination] = useState({ stateName: "West Bengal", districtName: "Purba Bardhaman" });
  const [kitQuantities, setKitQuantities] = useState({
    cameras: 4,
    adapters: 4,
    bags: 1,
    powerbanks: 2,
    nvrs: 1,
    routers: 1,
    cables: 4,
  });
  const [kitCustomFields, setKitCustomFields] = useState([{ label: "", qty: 1, unit: "Nos" }]);
  const [kitNotes, setKitNotes] = useState("");

  // New staff form state
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("technician");
  const [customRole, setCustomRole] = useState("");
  const [staffType, setStaffType] = useState(StaffType.TEMPORARY);
  const [customStaffType, setCustomStaffType] = useState("");
  const [projectCategory, setProjectCategory] = useState(ProjectCategory.ELECTION);
  const [district, setDistrict] = useState("Purba Bardhaman");
  const [geoJurisdiction, setGeoJurisdiction] = useState({ stateName: "West Bengal", districtName: "Purba Bardhaman" });
  const [authorityPosition, setAuthorityPosition] = useState("");
  const [authorityDepartment, setAuthorityDepartment] = useState("");
  const [authorityOrderRef, setAuthorityOrderRef] = useState("");
  const [wagesPaise, setWagesPaise] = useState(150000); // ₹1,500/day
  const [validityDays, setValidityDays] = useState(30);

  const isPermanent = staffType === StaffType.PERMANENT;
  const isAuthority =
    staffType === StaffType.AUTHORITY ||
    ["authority", "deo", "block_officer", "exam_superintendent", "puja_organizer"].includes(role);

  const reloadStaff = async () => {
    try {
      const [staffRes, kitRes] = await Promise.all([
        portalFetch("/api/v1/staff/roster"),
        portalFetch("/api/v1/staff/equipment").catch(() => ({ assignments: [] })),
      ]);
      if (staffRes && staffRes.staff) {
        setStaffList(staffRes.staff);
      }
      if (kitRes && Array.isArray(kitRes.assignments)) {
        setKitAssignments(kitRes.assignments);
      }
    } catch (e) {
      if (e?.status !== 401) console.error(e);
    }
  };

  const handleAssignKit = async (e) => {
    e.preventDefault();
    if (!kitTargetStaff) return;
    try {
      await portalFetch("/api/v1/staff/equipment", {
        method: "POST",
        body: JSON.stringify({
          staffId: kitTargetStaff.id,
          staffName: kitTargetStaff.name,
          staffRole: kitTargetStaff.role,
          destination: kitDestination,
          quantities: kitQuantities,
          customFields: kitCustomFields.filter((cf) => cf.label.trim()),
          notes: kitNotes,
        }),
      });
      setKitTargetStaff(null);
      setKitCustomFields([{ label: "", qty: 1, unit: "Nos" }]);
      setKitNotes("");
      reloadStaff();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleReturnKit = async (assignmentId) => {
    try {
      await portalFetch("/api/v1/staff/equipment", {
        method: "POST",
        body: JSON.stringify({ action: "return", assignmentId }),
      });
      reloadStaff();
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    reloadStaff();
  }, []);

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      const data = await portalFetch("/api/v1/staff/roster", {
        method: "POST",
        body: JSON.stringify({
          name,
          mobile,
          email,
          role: role === "__custom__" ? customRole.trim() || "technician" : role,
          staffType: staffType === "__custom__" ? customStaffType.trim() || StaffType.TEMPORARY : staffType,
          projectCategory,
          jurisdiction: {
            state: geoJurisdiction?.stateName || "West Bengal",
            district: geoJurisdiction?.districtName || district,
            block: geoJurisdiction?.blockName || null,
            municipality: geoJurisdiction?.municipalityName || null,
            village: geoJurisdiction?.villageName || null,
            pin: geoJurisdiction?.pin || null,
            ...(isAuthority
              ? {
                  authorityPosition,
                  authorityDepartment,
                  authorityOrderRef,
                }
              : {}),
          },
          wagesOrContractPaise: Number(wagesPaise),
          validityDays: isPermanent ? 3650 : Number(validityDays),
        }),
      });
      setShowAddModal(false);
      if (data.initialCredentials?.tempPassword) {
        alert(
          `Profile Created (${data.initialCredentials.id})!\n\n` +
            `Email: ${data.initialCredentials.email || data.initialCredentials.mobile}\n` +
            `Auto-Generated PIN: ${data.initialCredentials.pin || "Generated"}\n` +
            `Auto-Generated Temp Password: ${data.initialCredentials.tempPassword}\n\n` +
            `They can sign in with PIN or Password and update credentials on 1st login.`
        );
      }
      setName("");
      setMobile("");
      setEmail("");
      setAuthorityPosition("");
      setAuthorityDepartment("");
      setAuthorityOrderRef("");
      reloadStaff();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleInspectKyc = async (staff) => {
    const reason = prompt("Enter official reason for KYC inspection (Audit Logged):", "Compliance Audit");
    if (!reason) return;
    try {
      const data = await portalFetch(
        `/api/v1/staff/kyc?staffId=${encodeURIComponent(staff.id)}&reason=${encodeURIComponent(reason)}`
      );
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
      if (e?.status !== 401) console.error(e);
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
        await portalFetch("/api/v1/staff/extend", {
          method: "POST",
          body: JSON.stringify({
            staffId: id,
            additionalDays: Number(days),
          }),
        });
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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          width: "100%",
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: 14,
          padding: "16px 20px",
        }}
      >
        <div style={{ flex: "1 1 280px" }}>
          <h2
            style={{
              margin: 0,
              fontSize: 18,
              fontWeight: 700,
              color: "var(--color-text)",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: "var(--color-primary)",
                display: "inline-block",
              }}
            ></span>
            Staff Roster, KYC &amp; ID Pass Management
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--color-text-muted)" }}>
            Manage technicians, supervisors, authority passes, equipment kit dispatches, and inspect encrypted KYC
            records.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginLeft: "auto", flexWrap: "wrap" }}>
          {onOpenScanner && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => onOpenScanner((val) => setSearchQuery(val))}
            >
              <Camera size={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 5 }} /> Scan Staff ID
            </Button>
          )}
          <Button type="button" variant="primary" size="md" onClick={() => setShowAddModal(true)}>
            + Register Staff
          </Button>
        </div>
      </div>

      {/* Filter and Search */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12, alignItems: "center" }}>
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, ID (e.g. DS-), or mobile..."
        />

        <Select
          value={filterRole}
          onChange={setFilterRole}
          placeholder=""
          options={[
            { value: "ALL", label: "All Roles" },
            { value: "technician", label: "Technicians" },
            { value: "stock_manager", label: "Stock Managers" },
            { value: "deo", label: "District Officers (DEO)" },
            { value: "block_officer", label: "Block Officers (BDO)" },
            { value: "authority", label: "District / State Authority" },
            { value: "owner", label: "Owners / Admins" },
          ]}
        />
      </div>

      {/* Roster Table */}
      <div
        style={{
          overflowX: "auto",
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: 14,
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
            fontSize: 12,
            color: "var(--color-text)",
          }}
        >
          <thead>
            <tr
              style={{
                background: "var(--color-surface-2)",
                color: "var(--color-text-muted)",
                fontWeight: 700,
                textTransform: "uppercase",
                borderBottom: "1px solid var(--color-border)",
              }}
            >
              <th style={{ padding: "12px 14px" }}>Staff ID &amp; Name</th>
              <th style={{ padding: "12px 14px" }}>Contact</th>
              <th style={{ padding: "12px 14px" }}>Role &amp; Type</th>
              <th style={{ padding: "12px 14px" }}>Jurisdiction</th>
              <th style={{ padding: "12px 14px" }}>Account Gate</th>
              <th style={{ padding: "12px 14px" }}>Validity</th>
              <th style={{ padding: "12px 14px", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 28, textAlign: "center", color: "var(--color-text-muted)" }}>
                  No staff members match the query.
                </td>
              </tr>
            ) : (
              filtered.map((staff) => (
                <tr key={staff.id} style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
                  <td style={{ padding: "12px 14px", fontWeight: 600, color: "var(--color-text)" }}>
                    <div>{staff.name}</div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--color-primary)" }}>
                      {staff.id}
                    </div>
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <div>{staff.mobile}</div>
                    {staff.email && <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{staff.email}</div>}
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <span
                      style={{
                        textTransform: "capitalize",
                        padding: "2px 8px",
                        borderRadius: 6,
                        background: "var(--color-surface-2)",
                        border: "1px solid var(--color-border-subtle)",
                        color: "var(--color-text)",
                      }}
                    >
                      {staff.role}
                    </span>
                    <div style={{ fontSize: 11, color: "var(--color-text-muted)", marginTop: 2 }}>
                      {staff.staffType}
                    </div>
                  </td>
                  <td style={{ padding: "12px 14px", color: "var(--color-text)" }}>
                    {staff.jurisdiction?.district || "Purba Bardhaman"}
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 6,
                        fontSize: 11,
                        fontFamily: "var(--font-mono)",
                        fontWeight: 600,
                        background:
                          staff.accountState === "ACTIVE" ? "var(--color-success-bg)" : "var(--color-warning-bg)",
                        color: staff.accountState === "ACTIVE" ? "var(--color-success)" : "var(--color-warning)",
                      }}
                    >
                      {staff.accountState || "TEMP_PIN"}
                    </span>
                  </td>
                  <td style={{ padding: "12px 14px", fontSize: 12, color: "var(--color-text)" }}>
                    <div>{staff.validUntil ? new Date(staff.validUntil).toLocaleDateString("en-IN") : "Permanent"}</div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="ds-row-actions">
                      <button
                        onClick={() => setKitTargetStaff(staff)}
                        title="Assign Cameras, Adapters, Bags, Powerbanks & Destination"
                        className="px-2 py-1 bg-teal-700 hover:bg-teal-600 rounded text-white text-[11px] font-medium"
                      >
                        Assign Kit
                      </button>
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
                    </div>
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
              <button onClick={() => setShowKycModal(false)} className="text-slate-400 hover:text-white">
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
                      <div
                        key={idx}
                        className="p-3 bg-slate-950 border border-slate-800 rounded flex justify-between items-center"
                      >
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
              <button onClick={() => setSelectedStaffCard(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="bg-gradient-to-b from-slate-950 to-slate-900 p-6 rounded-xl border border-slate-700 shadow-inner">
              <div className="w-16 h-16 rounded-full bg-blue-600/20 border-2 border-blue-500 flex items-center justify-center mx-auto mb-3 text-blue-400 font-bold text-xl">
                {selectedStaffCard.name.slice(0, 1)}
              </div>

              <h4 className="text-base font-bold text-white">{selectedStaffCard.name}</h4>
              <p className="text-xs font-mono text-blue-400 mb-1">{selectedStaffCard.id}</p>
              <p className="text-[11px] text-slate-400 capitalize mb-4">
                {selectedStaffCard.role} • {selectedStaffCard.staffType}
              </p>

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

      {/* Register Staff Modal (Spatial Modal via createPortal) */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Register New Staff Member"
        maxWidth={680}
      >
        <form onSubmit={handleCreateStaff} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "start" }}>
            <Field label="Full Legal Name" required style={{ marginBottom: 0 }}>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Subir Ghosh"
                required
              />
            </Field>

            <Field label="Mobile (+91)" required style={{ marginBottom: 0 }}>
              <Input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                pattern="[0-9]{10}"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="10 digit mobile"
                required
              />
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "start" }}>
            <Field label="Email ID (Auto-Password Sent)" required style={{ marginBottom: 0 }}>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@domain.com"
                required
              />
            </Field>

            <Field label="Operational Role" required style={{ marginBottom: 0 }}>
              <Select
                value={role}
                onChange={setRole}
                allowCustom
                customValue={customRole}
                onCustomChange={setCustomRole}
                customOptionLabel="+ Custom Role (Add Manual)"
                customPlaceholder="Enter custom role (e.g. Site Supervisor)"
                placeholder=""
                options={[
                  { value: "technician", label: "Technician" },
                  { value: "stock_manager", label: "Stock Manager" },
                  { value: "deo", label: "District Officer (DEO)" },
                  { value: "block_officer", label: "Block Officer (BDO)" },
                  { value: "authority", label: "Authority Observer" },
                  { value: "technical_admin", label: "Technical Admin" },
                ]}
              />
            </Field>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: isPermanent ? "1fr" : "1fr 1fr",
              gap: 12,
              alignItems: "start",
            }}
          >
            <Field label="Staff Type" required style={{ marginBottom: 0 }}>
              <Select
                value={staffType}
                onChange={setStaffType}
                allowCustom
                customValue={customStaffType}
                onCustomChange={setCustomStaffType}
                customOptionLabel="+ Custom Staff Type (Add Manual)"
                customPlaceholder="Enter custom staff type"
                placeholder=""
                options={[
                  { value: StaffType.TEMPORARY, label: "Temporary / Event" },
                  { value: StaffType.PERMANENT, label: "Permanent (No Expiry Period)" },
                  { value: StaffType.AUTHORITY, label: "Authority Observer" },
                ]}
              />
            </Field>

            {!isPermanent && (
              <Field label="Validity Days" required style={{ marginBottom: 0 }}>
                <Input
                  type="number"
                  value={validityDays}
                  onChange={(e) => setValidityDays(e.target.value)}
                  min={1}
                  max={3650}
                  required
                />
              </Field>
            )}
          </div>

          {/* Full Pan-India Cascading Geo Jurisdiction (State -> District -> Block/Municipality -> Village -> PIN) */}
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-border-subtle)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.06em",
                color: "var(--color-primary)",
                marginBottom: 8,
              }}
            >
              JURISDICTION (ALL STATES, DISTRICTS, BLOCKS, MUNICIPALITIES, VILLAGES &amp; PIN)
            </div>
            <CascadingGeoDropdown
              value={geoJurisdiction}
              onChange={(val) => {
                setGeoJurisdiction(val);
                if (val?.districtName) setDistrict(val.districtName);
              }}
            />
          </div>

          {/* Authority-specific Position & Department Fields */}
          {isAuthority && (
            <div
              style={{
                padding: 12,
                borderRadius: 10,
                background: "var(--color-surface-2)",
                border: "1px solid var(--color-border-subtle)",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
                alignItems: "start",
              }}
            >
              <Field label="Authority Position / Designation" required style={{ marginBottom: 0 }}>
                <Input
                  type="text"
                  value={authorityPosition}
                  onChange={(e) => setAuthorityPosition(e.target.value)}
                  placeholder="e.g. District Magistrate / DEO / BDO / OC"
                  required
                />
              </Field>
              <Field label="Department / Office Name" required style={{ marginBottom: 0 }}>
                <Input
                  type="text"
                  value={authorityDepartment}
                  onChange={(e) => setAuthorityDepartment(e.target.value)}
                  placeholder="e.g. Office of the DEO, Purba Bardhaman"
                  required
                />
              </Field>
              <Field label="Official Memo / Order Reference" style={{ marginBottom: 0 }}>
                <Input
                  type="text"
                  value={authorityOrderRef}
                  onChange={(e) => setAuthorityOrderRef(e.target.value)}
                  placeholder="e.g. ECI/WB/2026/04"
                />
              </Field>
            </div>
          )}

          <Field label="Daily Wage / Contract Rate (Paise)" required style={{ marginBottom: 0 }}>
            <Input
              type="number"
              value={wagesPaise}
              onChange={(e) => setWagesPaise(e.target.value)}
              step={100}
              required
            />
            <span style={{ fontSize: 11, color: "var(--color-text-muted)", marginTop: 2, display: "block" }}>
              ₹{(Number(wagesPaise || 0) / 100).toFixed(2)} per day
            </span>
          </Field>

          <div
            style={{
              fontSize: 12,
              color: "var(--color-text-muted)",
              background: "var(--color-surface-2)",
              padding: "10px 12px",
              borderRadius: 8,
            }}
          >
            A secure temporary password is auto-generated and emailed to the staff member. On first login, they must
            change it to their own password before accessing the portal.
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 6 }}>
            <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Confirm Registration
            </Button>
          </div>
        </form>
      </Modal>

      {/* Staff Workload, Products Held & Busy Rate Summary */}
      <div
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: 14,
          padding: 18,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "var(--color-text)" }}>
            <BarChart3 size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} /> Staff Product
            Load &amp; Busy Rate
          </h3>
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--color-text-muted)" }}>
            Live count of active products assigned per person and current field busy rate.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          {staffList.map((staff) => {
            const activeKits = kitAssignments.filter((k) => k.staffId === staff.id && k.status !== "RETURNED");
            const totalProducts = activeKits.reduce((sum, k) => {
              const q = k.quantities || {};
              const std =
                Number(q.cameras || 0) +
                Number(q.adapters || 0) +
                Number(q.bags || 0) +
                Number(q.powerbanks || 0) +
                Number(q.nvrs || 0) +
                Number(q.routers || 0) +
                Number(q.cables || 0);
              const custom = (k.customFields || []).reduce((cs, cf) => cs + Number(cf.qty || 0), 0);
              return sum + std + custom;
            }, 0);
            const busyRate = Math.min(100, Math.round((totalProducts / 20) * 100));
            const barColor =
              busyRate >= 75 ? "var(--color-danger)" : busyRate >= 40 ? "var(--color-warning)" : "var(--color-success)";

            return (
              <div
                key={staff.id}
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
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: 13, color: "var(--color-text)" }}>{staff.name}</strong>
                  <span style={{ fontSize: 11, fontWeight: 700, color: barColor }}>{busyRate}% Busy</span>
                </div>
                <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                  {activeKits.length} active dispatch(es) •{" "}
                  <strong style={{ color: "var(--color-text)" }}>{totalProducts}</strong> products held
                </div>
                <div
                  style={{
                    width: "100%",
                    height: 6,
                    borderRadius: 999,
                    background: "var(--color-border-subtle)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${busyRate}%`,
                      height: "100%",
                      background: barColor,
                      transition: "width 0.2s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Equipment & Kit Dispatch Ledger */}
      <div
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: 14,
          padding: 18,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "var(--color-text)" }}>
              <Package size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} /> Staff Equipment
              &amp; Kit Dispatch Ledger
            </h3>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--color-text-muted)" }}>
              Track which person was assigned how many cameras, adapters, bags, powerbanks, custom items, and
              destination location.
            </p>
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--color-primary)" }}>
            {kitAssignments.length} Dispatch Record(s)
          </span>
        </div>

        {kitAssignments.length === 0 ? (
          <div
            style={{
              padding: 20,
              textAlign: "center",
              fontSize: 13,
              color: "var(--color-text-muted)",
              background: "var(--color-surface-2)",
              borderRadius: 10,
            }}
          >
            No equipment kits dispatched yet. Click <strong>Assign Kit</strong> on any staff row above.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, textAlign: "left" }}>
              <thead>
                <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
                  <th style={{ padding: "10px 12px", color: "var(--color-text-muted)" }}>Assigned Person</th>
                  <th style={{ padding: "10px 12px", color: "var(--color-text-muted)" }}>Destination Location</th>
                  <th style={{ padding: "10px 12px", color: "var(--color-text-muted)" }}>
                    Equipment &amp; Custom Items
                  </th>
                  <th style={{ padding: "10px 12px", color: "var(--color-text-muted)" }}>Status</th>
                  <th style={{ padding: "10px 12px", color: "var(--color-text-muted)", textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {kitAssignments.map((kit) => (
                  <tr key={kit.id} style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
                    <td style={{ padding: "10px 12px" }}>
                      <div style={{ fontWeight: 700, color: "var(--color-text)" }}>{kit.staffName}</div>
                      <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                        {kit.staffId} • {kit.id}
                      </div>
                    </td>
                    <td style={{ padding: "10px 12px", color: "var(--color-text)" }}>
                      <div>
                        {[
                          kit.destination?.villageName,
                          kit.destination?.blockName,
                          kit.destination?.districtName,
                          kit.destination?.stateName,
                        ]
                          .filter(Boolean)
                          .join(", ") || "Purba Bardhaman"}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                        {kit.destination?.policeStation ? `PS: ${kit.destination.policeStation}` : ""}
                        {kit.destination?.pin ? ` • PIN: ${kit.destination.pin}` : ""}
                      </div>
                    </td>
                    <td style={{ padding: "10px 12px", color: "var(--color-text)" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {kit.quantities?.cameras > 0 && (
                          <span>
                            Cameras: <strong>{kit.quantities.cameras}</strong>
                          </span>
                        )}
                        {kit.quantities?.adapters > 0 && (
                          <span>
                            • Adapters: <strong>{kit.quantities.adapters}</strong>
                          </span>
                        )}
                        {kit.quantities?.bags > 0 && (
                          <span>
                            • Bags: <strong>{kit.quantities.bags}</strong>
                          </span>
                        )}
                        {kit.quantities?.powerbanks > 0 && (
                          <span>
                            • Powerbanks: <strong>{kit.quantities.powerbanks}</strong>
                          </span>
                        )}
                        {kit.quantities?.nvrs > 0 && (
                          <span>
                            • NVRs: <strong>{kit.quantities.nvrs}</strong>
                          </span>
                        )}
                        {kit.quantities?.routers > 0 && (
                          <span>
                            • 4G Routers: <strong>{kit.quantities.routers}</strong>
                          </span>
                        )}
                        {kit.quantities?.cables > 0 && (
                          <span>
                            • Cables: <strong>{kit.quantities.cables}</strong>
                          </span>
                        )}
                        {(kit.customFields || []).map((cf, i) => (
                          <span key={i}>
                            • {cf.label}:{" "}
                            <strong>
                              {cf.qty} {cf.unit || ""}
                            </strong>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: "10px 12px" }}>
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: 999,
                          fontSize: 11,
                          fontWeight: 700,
                          background: kit.status === "RETURNED" ? "var(--color-success-bg)" : "var(--color-warning-bg)",
                          color: kit.status === "RETURNED" ? "var(--color-success)" : "var(--color-warning)",
                        }}
                      >
                        {kit.status}
                      </span>
                    </td>
                    <td style={{ padding: "10px 12px", textAlign: "right" }}>
                      {kit.status !== "RETURNED" && (
                        <Button type="button" size="sm" variant="secondary" onClick={() => handleReturnKit(kit.id)}>
                          Mark Returned
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assign Equipment Kit Modal */}
      <Modal
        isOpen={Boolean(kitTargetStaff)}
        onClose={() => setKitTargetStaff(null)}
        title={
          kitTargetStaff
            ? `Assign Equipment Kit — ${kitTargetStaff.name} (${kitTargetStaff.id})`
            : "Assign Equipment Kit"
        }
        maxWidth={680}
      >
        <form onSubmit={handleAssignKit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, alignItems: "start" }}>
            <Field label="Cameras" required style={{ marginBottom: 0 }}>
              <Input
                type="number"
                min={0}
                value={kitQuantities.cameras}
                onChange={(e) => setKitQuantities({ ...kitQuantities, cameras: Number(e.target.value) })}
              />
            </Field>
            <Field label="Adapters" required style={{ marginBottom: 0 }}>
              <Input
                type="number"
                min={0}
                value={kitQuantities.adapters}
                onChange={(e) => setKitQuantities({ ...kitQuantities, adapters: Number(e.target.value) })}
              />
            </Field>
            <Field label="Camera Bags" required style={{ marginBottom: 0 }}>
              <Input
                type="number"
                min={0}
                value={kitQuantities.bags}
                onChange={(e) => setKitQuantities({ ...kitQuantities, bags: Number(e.target.value) })}
              />
            </Field>
            <Field label="Powerbanks" required style={{ marginBottom: 0 }}>
              <Input
                type="number"
                min={0}
                value={kitQuantities.powerbanks}
                onChange={(e) => setKitQuantities({ ...kitQuantities, powerbanks: Number(e.target.value) })}
              />
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, alignItems: "start" }}>
            <Field label="NVRs / DVRs" style={{ marginBottom: 0 }}>
              <Input
                type="number"
                min={0}
                value={kitQuantities.nvrs}
                onChange={(e) => setKitQuantities({ ...kitQuantities, nvrs: Number(e.target.value) })}
              />
            </Field>
            <Field label="4G Routers / SIM" style={{ marginBottom: 0 }}>
              <Input
                type="number"
                min={0}
                value={kitQuantities.routers}
                onChange={(e) => setKitQuantities({ ...kitQuantities, routers: Number(e.target.value) })}
              />
            </Field>
            <Field label="Cables / BNC" style={{ marginBottom: 0 }}>
              <Input
                type="number"
                min={0}
                value={kitQuantities.cables}
                onChange={(e) => setKitQuantities({ ...kitQuantities, cables: Number(e.target.value) })}
              />
            </Field>
          </div>

          {/* Custom Equipment Fields */}
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-border-subtle)",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--color-primary)" }}>
                CUSTOM EQUIPMENT / ACCESSORY FIELDS
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setKitCustomFields([...kitCustomFields, { label: "", qty: 1, unit: "Nos" }])}
              >
                + Add Custom Item
              </Button>
            </div>
            {kitCustomFields.map((cf, idx) => (
              <div
                key={idx}
                style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 8, alignItems: "center" }}
              >
                <Input
                  placeholder="Item name (e.g. Extension Cord / Tripod)"
                  value={cf.label}
                  onChange={(e) => {
                    const next = [...kitCustomFields];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setKitCustomFields(next);
                  }}
                />
                <Input
                  type="number"
                  min={0}
                  placeholder="Qty"
                  value={cf.qty}
                  onChange={(e) => {
                    const next = [...kitCustomFields];
                    next[idx] = { ...next[idx], qty: Number(e.target.value) };
                    setKitCustomFields(next);
                  }}
                />
                <Input
                  placeholder="Unit"
                  value={cf.unit}
                  onChange={(e) => {
                    const next = [...kitCustomFields];
                    next[idx] = { ...next[idx], unit: e.target.value };
                    setKitCustomFields(next);
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setKitCustomFields(kitCustomFields.filter((_, i) => i !== idx))}
                >
                  ✕
                </Button>
              </div>
            ))}
          </div>

          {/* Destination Location */}
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-border-subtle)",
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.06em",
                color: "var(--color-primary)",
                marginBottom: 8,
              }}
            >
              DESTINATION LOCATION (WHERE SENT — STATE, DISTRICT, BLOCK, VILLAGE, PS, PIN)
            </div>
            <CascadingGeoDropdown value={kitDestination} onChange={setKitDestination} />
          </div>

          <Field label="Dispatch Notes / Site Reference" style={{ marginBottom: 0 }}>
            <Input
              placeholder="e.g. Booth #42-48, handover to Booth Officer"
              value={kitNotes}
              onChange={(e) => setKitNotes(e.target.value)}
            />
          </Field>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 6 }}>
            <Button type="button" variant="outline" onClick={() => setKitTargetStaff(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Confirm Kit Dispatch
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
