import { isStaffExpired } from "./staff-store.js";
import { toRupees } from "./advance-ledger.js";

/**
 * Generates an RFC-4180 compliant CSV string of staff records
 */
export function exportStaffRosterToCSV(staffRecords = []) {
  const headers = [
    "Staff ID",
    "Full Name",
    "Mobile",
    "Email",
    "Staff Type",
    "Role",
    "Project Category",
    "Jurisdiction District",
    "Status",
    "Valid Until",
    "Wages (INR)",
    "Created At",
  ];

  const rows = staffRecords.map((s) => {
    const expired = isStaffExpired(s);
    const district = s.jurisdiction?.district || "All India";
    const status = expired ? "EXPIRED" : "ACTIVE";
    const wages = s.wagesOrContractPaise ? toRupees(s.wagesOrContractPaise) : "0.00";

    return [
      s.id,
      escapeCSV(s.name),
      s.mobile,
      s.email || "",
      s.staffType,
      s.role,
      s.projectCategory,
      escapeCSV(district),
      status,
      s.validUntil,
      wages,
      s.createdAt,
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\r\n");
}

function escapeCSV(val) {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
