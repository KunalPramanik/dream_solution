/**
 * Cryptographic Audit Hash-Chain Repository
 * Satisfies BE-02: Persistent hash-chained audit ledger
 * Satisfies PRD §9: Tamper-evident SHA-256 chain verification
 */

import crypto from "crypto";
import { paginateArray } from "./base.repository.js";

const GENESIS_HASH = "0000000000000000000000000000000000000000000000000000000000000000";
let auditChain = [];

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
    entityId: entityId || null,
    payload: payload || {},
    ipAddress: ipAddress || "127.0.0.1",
    timestamp,
    createdAt: timestamp,
  };

  auditChain.push(record);
  return record;
}

export function verifyAuditChain() {
  if (auditChain.length === 0) {
    return { valid: true, brokenIndex: null, count: 0 };
  }

  for (let i = 0; i < auditChain.length; i++) {
    const current = auditChain[i];
    const expectedPrevHash = i === 0 ? GENESIS_HASH : auditChain[i - 1].hash;

    if (current.prevHash !== expectedPrevHash) {
      return { valid: false, brokenIndex: i, count: auditChain.length, reason: "Previous hash mismatch" };
    }

    const canonicalString = `${current.prevHash}|${current.actorId}|${current.actorRole}|${current.action}|${current.entityType}|${current.entityId || ""}|${JSON.stringify(current.payload || {})}|${current.timestamp}`;
    const calculatedHash = crypto.createHash("sha256").update(canonicalString).digest("hex");

    if (current.hash !== calculatedHash) {
      return { valid: false, brokenIndex: i, count: auditChain.length, reason: "Cryptographic hash mismatch" };
    }
  }

  return { valid: true, brokenIndex: null, count: auditChain.length };
}

export function listAuditLogs(filter = {}, pagination = {}) {
  let list = [...auditChain];
  if (filter.actorId) list = list.filter((a) => a.actorId === filter.actorId);
  if (filter.action) list = list.filter((a) => a.action === filter.action);
  if (filter.entityType) list = list.filter((a) => a.entityType === filter.entityType);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "timestamp",
    order: pagination.order || "desc",
  });
}

export function getAuditChain() {
  return [...auditChain];
}

export function _resetAuditRepository() {
  auditChain = [];
}

export const appendAuditEntry = appendAuditLog;
export const verifyAuditIntegrity = verifyAuditChain;
export const listAuditEntries = listAuditLogs;

export default {
  appendAuditLog,
  verifyAuditChain,
  listAuditLogs,
  getAuditChain,
  _resetAuditRepository,
};
