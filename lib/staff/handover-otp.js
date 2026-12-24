import crypto from "crypto";
import { createOtp, verifyOtp } from "../auth/otp-service.js";
import { appendAuditLog } from "../audit/hash-chain.js";

// staffId -> [{ handoverId, items, timestamp, receiptHash }]
const handoverReceipts = new Map();

/**
 * Initiates 2-Factor OTP for hardware equipment handover
 */
const HANDOVER_OTP_PURPOSE = "staff_handover";

export async function dispatchHandoverOtp(staffId, mobile) {
  if (!staffId || !mobile) {
    throw new Error("staffId and mobile are required for handover OTP.");
  }

  const otpKey = `handover:${staffId}:${mobile}`;
  const res = await createOtp(otpKey, "sms", HANDOVER_OTP_PURPOSE);
  return {
    success: res.success,
    cooldownSec: res.cooldownSec,
    expiresAt: res.expiresAt,
    _testCode: res._testCode,
  };
}

/**
 * Verifies the handover OTP and generates a signed receipt token
 */
export function verifyAndCompleteHandover(
  staffId,
  mobile,
  otpCode,
  { items, jobVenue, notes, issuerId = "DS-OWNER-01" }
) {
  const otpKey = `handover:${staffId}:${mobile}`;
  const verifyRes = verifyOtp(otpKey, otpCode, HANDOVER_OTP_PURPOSE);

  if (!verifyRes.success) {
    return {
      success: false,
      error: verifyRes.error || "Invalid or expired handover OTP code.",
      attemptsRemaining: verifyRes.attemptsRemaining,
    };
  }

  const handoverId = `HO-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const timestamp = new Date().toISOString();

  // Receipt checksum
  const canonicalReceipt = `${handoverId}|${staffId}|${JSON.stringify(items)}|${timestamp}|${issuerId}`;
  const receiptHash = crypto.createHash("sha256").update(canonicalReceipt).digest("hex");

  const receipt = {
    handoverId,
    staffId,
    items: items || [],
    jobVenue: jobVenue || "Depot",
    issuerId,
    timestamp,
    receiptHash,
    notes: notes || "Equipment handed over with verified staff 2-factor OTP",
  };

  const list = handoverReceipts.get(staffId) || [];
  list.push(receipt);
  handoverReceipts.set(staffId, list);

  appendAuditLog({
    actorId: issuerId,
    actorRole: "store_manager",
    action: "HARDWARE_HANDOVER_VERIFIED",
    entityType: "equipment_handover",
    entityId: handoverId,
    payload: { staffId, itemCount: items ? items.length : 0, receiptHash },
  });

  return {
    success: true,
    receipt,
  };
}

export function getHandoverReceipts(staffId) {
  return handoverReceipts.get(staffId) || [];
}

export function _resetHandoverStore() {
  handoverReceipts.clear();
}
