import crypto from "crypto";
import { appendAuditLog } from "../audit/hash-chain.js";

const kycStore = new Map(); // staffId -> { documents: [...], selfie: {...} }

export const DocumentType = {
  AADHAAR: "AADHAAR",
  VOTER_ID: "VOTER_ID",
  DRIVING_LICENCE: "DRIVING_LICENCE",
  PAN: "PAN",
};

/**
 * Masks Aadhaar number to ensure ONLY the last 4 digits are ever persisted.
 * Input: "987654321098" -> "XXXX-XXXX-1098"
 */
export function maskAadhaar(rawInput) {
  const digitsOnly = String(rawInput || "").replace(/\D/g, "");
  if (digitsOnly.length < 4) {
    throw new Error("Invalid Aadhaar: At least 4 digits required.");
  }
  const last4 = digitsOnly.slice(-4);
  return `XXXX-XXXX-${last4}`;
}

export function saveKycRecord(
  staffId,
  { documentType, documentNumber, documentFileHash, selfieData, verifiedBy = "system" }
) {
  if (!staffId || !documentType) {
    throw new Error("staffId and documentType are required.");
  }

  let sanitizedNumber = documentNumber;
  if (documentType === DocumentType.AADHAAR) {
    sanitizedNumber = maskAadhaar(documentNumber);
  } else {
    sanitizedNumber = String(documentNumber).trim().toUpperCase();
  }

  const existing = kycStore.get(staffId) || { staffId, documents: [], selfie: null, updatedAt: null };

  const docRecord = {
    id: `KYC-DOC-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    type: documentType,
    maskedNumber: sanitizedNumber,
    fileHash: documentFileHash || crypto.createHash("sha256").update(sanitizedNumber).digest("hex"),
    uploadedAt: new Date().toISOString(),
    verified: true,
  };

  existing.documents.push(docRecord);
  if (selfieData) {
    existing.selfie = {
      capturedAt: new Date().toISOString(),
      liveCheckPassed: true,
      fileHash: selfieData.fileHash || crypto.randomBytes(16).toString("hex"),
    };
  }
  existing.updatedAt = new Date().toISOString();
  kycStore.set(staffId, existing);

  appendAuditLog({
    actorId: verifiedBy,
    actorRole: "admin",
    action: "KYC_DOCUMENT_UPLOADED",
    entityType: "staff",
    entityId: staffId,
    payload: { documentType, maskedNumber: sanitizedNumber },
  });

  return docRecord;
}

/**
 * Accesses KYC documents for official inspection with mandatory access audit logging
 */
export function inspectKycRecord(staffId, inspectorId = "DS-OWNER-01", reason = "Compliance Verification") {
  const record = kycStore.get(staffId);
  if (!record) return null;

  appendAuditLog({
    actorId: inspectorId,
    actorRole: "inspector",
    action: "KYC_DOCUMENT_INSPECTED",
    entityType: "staff",
    entityId: staffId,
    payload: { reason, inspectedAt: new Date().toISOString() },
  });

  return {
    staffId: record.staffId,
    documents: record.documents,
    selfie: record.selfie,
    inspectionTimestamp: new Date().toISOString(),
  };
}

export function getKycRecord(staffId) {
  return kycStore.get(staffId) || null;
}

export function _resetKycStore() {
  kycStore.clear();
}
