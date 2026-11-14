/**
 * Role-Based Access Control (RBAC) & Row-Level Security (RLS) Filter Engine
 * Implements jurisdiction isolation per PRD v2 §1.4 and CODING_STANDARDS.md §20
 */

export const Roles = {
  OWNER: "owner",
  TECHNICAL_ADMIN: "technical_admin",
  STOCK_MANAGER: "stock_manager",
  DEO: "deo",
  AUTHORITY: "authority",
  BLOCK_OFFICER: "block_officer",
  EXAM_SUPERINTENDENT: "exam_superintendent",
  PUJA_ORGANIZER: "puja_organizer",
  TECHNICIAN: "technician",
};

// Global permissions allowed per role
export const ROLE_PERMISSIONS = {
  [Roles.OWNER]: [
    "view_dashboard",
    "manage_staff",
    "manage_stock",
    "manage_rates",
    "manage_billing",
    "view_audit_log",
    "manage_jurisdictions",
    "view_cctv_all",
    "override_geofence",
  ],
  [Roles.TECHNICAL_ADMIN]: [
    "view_dashboard",
    "manage_staff",
    "manage_stock",
    "manage_jurisdictions",
    "view_cctv_all",
    "issue_passes",
  ],
  [Roles.STOCK_MANAGER]: [
    "view_dashboard",
    "manage_stock",
    "issue_hardware",
    "receive_hardware",
  ],
  [Roles.DEO]: [
    "view_dashboard",
    "view_district_venues",
    "view_district_cctv",
    "audit_district_faults",
  ],
  [Roles.AUTHORITY]: [
    "view_dashboard",
    "view_district_venues",
    "view_district_cctv",
    "audit_district_faults",
  ],
  [Roles.BLOCK_OFFICER]: [
    "view_dashboard",
    "view_block_venues",
    "view_block_cctv",
    "audit_block_faults",
  ],
  [Roles.EXAM_SUPERINTENDENT]: [
    "view_dashboard",
    "view_assigned_venue",
    "view_seal_room_cctv",
  ],
  [Roles.PUJA_ORGANIZER]: [
    "view_dashboard",
    "view_assigned_venue",
    "view_pandal_cctv",
  ],
  [Roles.TECHNICIAN]: [
    "view_assigned_duty",
    "log_attendance",
    "report_hardware_fault",
  ],
};

/**
 * Checks if a user has a specific permission.
 */
export function hasPermission(user, permission) {
  if (!user || !user.role) return false;
  const perms = ROLE_PERMISSIONS[user.role] || [];
  return perms.includes(permission);
}

/**
 * Applies Row-Level Security (RLS) jurisdiction filter to a record set.
 * Enforces that DEO can only see their district, Block officer only their block, etc.
 */
export function applyJurisdictionFilter(user, records, recordType = "venue") {
  if (!user || !user.role) return [];

  // Owner and Technical Admin have statewide pan-India visibility
  if (user.role === Roles.OWNER || user.role === Roles.TECHNICAL_ADMIN) {
    return records;
  }

  const jurisdiction = user.jurisdiction || {};

  return records.filter((rec) => {
    switch (user.role) {
      case Roles.DEO:
      case Roles.AUTHORITY:
        // Must match user's assigned district
        return rec.district && rec.district.toLowerCase() === (jurisdiction.district || "").toLowerCase();

      case Roles.BLOCK_OFFICER:
        // Must match user's assigned district AND block
        const distMatch = rec.district && rec.district.toLowerCase() === (jurisdiction.district || "").toLowerCase();
        const blockMatch = rec.block && rec.block.toLowerCase() === (jurisdiction.block || "").toLowerCase();
        return distMatch && blockMatch;

      case Roles.EXAM_SUPERINTENDENT:
      case Roles.PUJA_ORGANIZER:
        // Must match user's assigned specific venue ID
        return rec.id === jurisdiction.venueId || rec.venueId === jurisdiction.venueId;

      case Roles.TECHNICIAN:
        // Must match technician's assigned duty ID or venue
        return (
          rec.assignedTechnicianId === user.id ||
          rec.id === jurisdiction.venueId ||
          (rec.assignedWorkers && rec.assignedWorkers.includes(user.id))
        );

      default:
        return false;
    }
  });
}
