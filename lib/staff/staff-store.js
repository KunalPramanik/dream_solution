import crypto from "crypto";
import { generateStaffId, StaffType } from "./id-generator.js";
export { StaffType };
import { generateSignedPassPayload } from "./pass-crypto.js";
import { appendAuditLog } from "../audit/hash-chain.js";
import { GateState } from "../auth/gate-state-machine.js";
import { registerUser, updateUser } from "../auth/user-store.js";
import { hashPassword, validatePassword } from "../auth/password-policy.js";
import { hashPin, generateSecureTempPin } from "../auth/pin-policy.js";

// staffId -> staffRecord
const roster = new Map();

export const ProjectCategory = {
  ELECTION: "ELECTION",
  BOARD_EXAM: "BOARD_EXAM",
  DURGA_PUJA: "DURGA_PUJA",
  INDUSTRIAL: "INDUSTRIAL",
  HOUSE: "HOUSE",
  MELA: "MELA",
};

export const StaffPermission = {
  ID_CREATION: "ID_CREATION",
  LIVE_CCTV_VIEW: "LIVE_CCTV_VIEW",
  FAULT_LOGGING: "FAULT_LOGGING",
  INVOICE_GENERATION: "INVOICE_GENERATION",
  GEOFENCE_OVERRIDE: "GEOFENCE_OVERRIDE",
};

export function createStaffMember({
  name,
  mobile,
  email,
  role = "technician",
  staffType = StaffType.TEMPORARY,
  projectCategory = ProjectCategory.ELECTION,
  jurisdiction = {},
  permissions = [],
  validityDays = 30,
  wagesOrContractPaise = 0,
  profileDetails = null,
  createdBy = "DS-OWNER-01",
}) {
  if (!name || !mobile) {
    throw new Error("Name and mobile are mandatory for staff registration.");
  }

  const id = generateStaffId(staffType);
  const now = new Date();
  const validUntil = new Date(now.getTime() + Number(validityDays) * 24 * 60 * 60 * 1000).toISOString();

  let qrPackage = null;
  if (staffType === StaffType.AUTHORITY) {
    qrPackage = generateSignedPassPayload({
      passId: `PASS-${Date.now()}`,
      empId: id,
      name,
      role,
      jurisdiction,
      validUntil,
    });
  }

  const record = {
    id,
    name: String(name).trim(),
    mobile: String(mobile).trim(),
    email: email ? String(email).trim().toLowerCase() : null,
    role,
    staffType,
    projectCategory,
    jurisdiction,
    permissions: Array.isArray(permissions) ? permissions : [],
    accountState: GateState.TEMP_PIN, // Forced first-login gate
    validFrom: now.toISOString(),
    validUntil,
    activeDaysCount: 0,
    wagesOrContractPaise: Number(wagesOrContractPaise) || 0,
    profileDetails: profileDetails || null,
    qrPackage,
    createdAt: now.toISOString(),
    createdBy,
  };

  roster.set(id, record);
  roster.set(`mobile:${record.mobile}`, record);
  if (record.email) {
    roster.set(`email:${record.email}`, record);
  }

  // Auto-generate CSPRNG temporary password & 6-digit numeric PIN
  const randHex = crypto.randomBytes(4).toString("hex");
  const generatedTempPassword = `Ds@${randHex}9!`;
  const generatedPin = generateSecureTempPin();
  const pwdHashed = hashPassword(generatedTempPassword);
  const pinHashed = hashPin(generatedPin);

  // Register in user auth store with forced 1st-login password change
  registerUser({
    id: record.id,
    name: record.name,
    mobile: record.mobile,
    email: record.email,
    role: record.role,
    accountState: record.accountState,
    mustChangePassword: true,
    tempPasswordExpiresAt: Date.now() + 72 * 60 * 60 * 1000,
    passwordSalt: pwdHashed.salt,
    passwordHash: pwdHashed.hash,
    salt: pinHashed.salt,
    pinHash: pinHashed.hash,
    validUntil: record.validUntil,
    failedLoginAttempts: 0,
    lockoutUntil: 0,
  });

  appendAuditLog({
    actorId: createdBy,
    actorRole: "owner",
    action: "STAFF_MEMBER_CREATED",
    entityType: "staff",
    entityId: id,
    payload: { name: record.name, email: record.email, staffType, role, validUntil },
  });

  return {
    ...record,
    generatedTempPassword,
    generatedPin,
  };
}

export function isStaffExpired(staffOrId) {
  const staff = typeof staffOrId === "string" ? roster.get(staffOrId) : staffOrId;
  if (!staff || !staff.validUntil) return false;
  return new Date() > new Date(staff.validUntil);
}

/**
 * One-click extension of validity period.
 * Restores expired accounts immediately.
 */
export function extendStaffValidity(staffId, additionalDays = 7, actorId = "DS-OWNER-01") {
  const staff = roster.get(staffId);
  if (!staff) {
    throw new Error(`Staff member ${staffId} not found.`);
  }

  const currentExpiry = new Date(staff.validUntil);
  const baseTime = currentExpiry > new Date() ? currentExpiry.getTime() : Date.now();
  const newValidUntil = new Date(baseTime + Number(additionalDays) * 24 * 60 * 60 * 1000).toISOString();

  staff.validUntil = newValidUntil;
  roster.set(staffId, staff);

  // Synchronize with user auth store to restore login access
  updateUser(staffId, { validUntil: newValidUntil });

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "STAFF_VALIDITY_EXTENDED",
    entityType: "staff",
    entityId: staffId,
    payload: { additionalDays, newValidUntil },
  });

  return {
    success: true,
    staffId: staff.id,
    extendedUntil: newValidUntil,
    isExpired: false,
  };
}

export function deactivateStaff(staffId, reason = "Deactivated by Administrator", actorId = "DS-OWNER-01") {
  const staff = roster.get(staffId);
  if (!staff) {
    throw new Error(`Staff member ${staffId} not found.`);
  }

  const now = new Date(Date.now() - 1000).toISOString();
  staff.validUntil = now;
  staff.deactivated = true;
  staff.deactivatedReason = reason;
  roster.set(staffId, staff);

  updateUser(staffId, { validUntil: now, deactivated: true });

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "STAFF_DEACTIVATED",
    entityType: "staff",
    entityId: staffId,
    payload: { reason, deactivatedAt: now },
  });

  return { success: true, staffId, deactivated: true };
}

export function getStaffById(id) {
  return roster.get(id) || null;
}

export function getStaffList(filter = {}) {
  const unique = new Map();
  for (const v of roster.values()) {
    if (v.id && v.id.startsWith("DS-")) {
      unique.set(v.id, v);
    }
  }
  const all = Array.from(unique.values());

  let filtered = all;
  if (filter.staffType) {
    filtered = filtered.filter((s) => s.staffType === filter.staffType);
  }
  if (filter.role) {
    filtered = filtered.filter((s) => s.role === filter.role);
  }
  if (filter.projectCategory) {
    filtered = filtered.filter((s) => s.projectCategory === filter.projectCategory);
  }
  if (filter.status === "ACTIVE") {
    filtered = filtered.filter((s) => !isStaffExpired(s));
  } else if (filter.status === "EXPIRED") {
    filtered = filtered.filter((s) => isStaffExpired(s));
  }
  if (filter.district) {
    filtered = filtered.filter((s) => s.jurisdiction?.district === filter.district);
  }

  return filtered;
}

export function setupStaffPassword({ staffId, newPassword, activateAccount = true, actorId = "DS-OWNER-01" }) {
  const staff = roster.get(staffId);
  if (!staff) {
    throw new Error(`Staff ID ${staffId} not found.`);
  }
  const check = validatePassword(newPassword, {
    identifier: staff.email || staff.mobile || "",
    name: staff.name || "",
  });
  if (!check.valid) {
    throw new Error(check.errors.join(" "));
  }
  const pwdHashed = hashPassword(newPassword);
  const nextState = activateAccount ? GateState.ACTIVE : GateState.PIN_CHANGED;
  staff.accountState = nextState;
  roster.set(staffId, staff);

  updateUser(staffId, {
    passwordSalt: pwdHashed.salt,
    passwordHash: pwdHashed.hash,
    mustChangePassword: false,
    accountState: nextState,
  });

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "STAFF_PASSWORD_CONFIGURED",
    entityType: "staff",
    entityId: staffId,
    payload: { activateAccount, accountState: nextState },
  });

  return { success: true, staffId, accountState: nextState };
}

export function _resetStaffRoster() {
  roster.clear();
}
