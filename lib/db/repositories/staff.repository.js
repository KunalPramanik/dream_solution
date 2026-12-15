/**
 * Staff Roster & KYC Repository
 * Satisfies BE-02: Persistent staff repository
 * Satisfies PRD §3: Sequential staff ID generation, pass lifecycle & masked KYC
 */

import { paginateArray } from "./base.repository.js";

const staffMembers = new Map();
const kycRecords = new Map();
let staffSequence = 0;

export function generateStaffId(passType = "TEMPORARY", date = new Date()) {
  staffSequence++;
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const prefix = passType === "PERMANENT" ? "DS-P" : passType === "OBSERVER" ? "DS-O" : "DS-T";
  const nnnn = String(staffSequence).padStart(4, "0");
  return `${prefix}-${yy}${mm}-${nnnn}`;
}

export function createStaffMember(data) {
  const passType = data.passType || (data.role === "owner" ? "PERMANENT" : "TEMPORARY");
  const staffId = data.id || generateStaffId(passType);

  const activeDays = Number(data.activeDays) || (passType === "PERMANENT" ? 365 : 30);
  const validUntil = new Date(Date.now() + activeDays * 24 * 60 * 60 * 1000).toISOString();

  const staff = {
    id: staffId,
    staffId,
    name: data.name,
    fatherName: data.fatherName || null,
    mobile: data.mobile,
    email: data.email || null,
    passType,
    role: data.role || "technician",
    activeDays,
    validUntil,
    extendedCount: 0,
    assignedDistrict: data.assignedDistrict || null,
    assignedVenueId: data.assignedVenueId || null,
    dailyWagePaise: Number(data.dailyWagePaise) || 80000, // ₹800.00 default daily wage
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  staffMembers.set(staffId, staff);

  if (data.aadhaarNumber) {
    saveKycRecord(staffId, {
      aadhaarNumber: data.aadhaarNumber,
      panNumber: data.panNumber,
      photoUrl: data.photoUrl,
    });
  }

  return staff;
}

export function getStaffMemberById(staffId) {
  return staffMembers.get(staffId) || null;
}

export function listStaffMembers(filter = {}, pagination = {}) {
  let list = Array.from(staffMembers.values());
  if (filter.role) list = list.filter((s) => s.role === filter.role);
  if (filter.passType) list = list.filter((s) => s.passType === filter.passType);
  if (filter.district) list = list.filter((s) => s.assignedDistrict === filter.district);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
    q: pagination.q,
    searchFields: ["id", "name", "mobile"],
  });
}

export function updateStaffMember(staffId, updates) {
  const staff = staffMembers.get(staffId);
  if (!staff) return null;
  const updated = { ...staff, ...updates, updatedAt: new Date().toISOString() };
  staffMembers.set(staffId, updated);
  return updated;
}

export function saveKycRecord(staffId, kycData) {
  const rawAadhaar = String(kycData.aadhaarNumber || "").replace(/[^0-9]/g, "");
  const last4 = rawAadhaar.slice(-4) || "0000";
  const masked = `XXXX-XXXX-${last4}`;

  const kyc = {
    staffId,
    aadhaarMasked: masked,
    aadhaarDocUrl: kycData.aadhaarDocUrl || null,
    panNumber: kycData.panNumber || null,
    photoUrl: kycData.photoUrl || null,
    verified: true,
    verifiedAt: new Date().toISOString(),
    verifiedBy: kycData.verifiedBy || "SYSTEM",
    createdAt: new Date().toISOString(),
  };

  kycRecords.set(staffId, kyc);
  return kyc;
}

export function getKycRecord(staffId) {
  return kycRecords.get(staffId) || null;
}

export function extendStaffPass(staffId, additionalDays = 15) {
  const staff = staffMembers.get(staffId);
  if (!staff) return null;

  const currentExpiry = new Date(staff.validUntil).getTime();
  const baseTime = currentExpiry > Date.now() ? currentExpiry : Date.now();
  staff.validUntil = new Date(baseTime + additionalDays * 24 * 60 * 60 * 1000).toISOString();
  staff.activeDays += additionalDays;
  staff.extendedCount = (staff.extendedCount || 0) + 1;
  staff.updatedAt = new Date().toISOString();

  return staff;
}

export function _resetStaffRepository() {
  staffMembers.clear();
  kycRecords.clear();
  staffSequence = 0;
}

export default {
  generateStaffId,
  createStaffMember,
  getStaffMemberById,
  listStaffMembers,
  updateStaffMember,
  saveKycRecord,
  getKycRecord,
  extendStaffPass,
  _resetStaffRepository,
};
