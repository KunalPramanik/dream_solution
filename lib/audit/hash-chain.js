import crypto from "crypto";

const GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000";

let auditChain = [];

/**
 * Appends an event to the hash-chained audit ledger.
 */
export function appendAuditLog(entry) {
  const { actorId, actorRole, action, entityType, entityId, payload, ipAddress } = entry;
  const timestamp = new Date().toISOString();

  const prevHash = auditChain.length > 0 ? auditChain[auditChain.length - 1].hash : GENESIS_HASH;

  // Compute tamper-evident hash
  const canonicalString = `${prevHash}|${actorId}|${actorRole}|${action}|${entityType}|${entityId || ""}|${JSON.stringify(payload || {})}|${timestamp}`;
  const hash = crypto.createHash("sha256").update(canonicalString).digest("hex");

  const record = {
    id: `AUDIT-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`,
    prevHash,
    hash,
    actorId,
    actorRole,
    action,
    entityType,
    entityId,
    payload,
    ipAddress: ipAddress || "127.0.0.1",
    timestamp,
  };

  auditChain.push(record);
  return record;
}

/**
 * Verifies the integrity of the audit chain from genesis to head.
 * Returns { valid: boolean, brokenIndex: number | null, count: number }
 */
export function verifyAuditChain(chain = auditChain) {
  if (chain.length === 0) {
    return { valid: true, count: 0, brokenIndex: null };
  }

  for (let i = 0; i < chain.length; i++) {
    const record = chain[i];
    const expectedPrev = i === 0 ? GENESIS_HASH : chain[i - 1].hash;

    if (record.prevHash !== expectedPrev) {
      return { valid: false, brokenIndex: i, reason: "prevHash mismatch" };
    }

    const canonicalString = `${expectedPrev}|${record.actorId}|${record.actorRole}|${record.action}|${record.entityType}|${record.entityId || ""}|${JSON.stringify(record.payload || {})}|${record.timestamp}`;
    const recalculatedHash = crypto.createHash("sha256").update(canonicalString).digest("hex");

    if (record.hash !== recalculatedHash) {
      return { valid: false, brokenIndex: i, reason: "hash checksum mismatch (tampered record)" };
    }
  }

  return { valid: true, count: chain.length, brokenIndex: null };
}

/**
 * Testing helper: retrieves current chain copy.
 */
export function getAuditChain() {
  return [...auditChain];
}

export const getAuditLogs = getAuditChain;

export { runAuditTamperCheckJob, getLastAuditVerificationReport } from "./tamper-check-job.js";

/**
 * Testing helper: resets the chain.
 */
export function _resetAuditChain() {
  auditChain = [];
}
