import crypto from "crypto";
import { appendAuditLog } from "../audit/hash-chain.js";

// In-memory store for custom-added locations
const customLocations = new Map();

export const CustomLocationStatus = {
  PENDING_REVIEW: "PENDING_REVIEW",
  APPROVED: "APPROVED",
  ACTIVE: "ACTIVE",
  REJECTED: "REJECTED",
};

export function addCustomLocation({
  parentId,
  parentType,
  name,
  type,
  pin,
  policeStation,
  boothCount = 1,
  createdBy = "system",
  meta = {},
}) {
  if (!name || !parentId || !type) {
    throw new Error("name, parentId, and type are mandatory for custom locations.");
  }

  const id = `CUSTOM-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const record = {
    id,
    parentId,
    parentType,
    name: String(name).trim(),
    type,
    pin: pin ? String(pin).trim() : null,
    policeStation: policeStation ? String(policeStation).trim() : null,
    boothCount: Number(boothCount) || 1,
    status: CustomLocationStatus.PENDING_REVIEW,
    isCustom: true,
    createdBy,
    createdAt: new Date().toISOString(),
    reviewedBy: null,
    reviewedAt: null,
    meta,
  };

  customLocations.set(id, record);

  appendAuditLog({
    actorId: createdBy,
    actorRole: "user",
    action: "CUSTOM_LOCATION_CREATED",
    entityType: "location",
    entityId: id,
    payload: { name: record.name, type: record.type, parentId, status: record.status },
  });

  return record;
}

export function updateCustomLocationStatus(id, newStatus, reviewerId = "DS-OWNER-01") {
  const loc = customLocations.get(id);
  if (!loc) return null;

  if (!Object.values(CustomLocationStatus).includes(newStatus)) {
    throw new Error(`Invalid status: ${newStatus}`);
  }

  loc.status = newStatus;
  loc.reviewedBy = reviewerId;
  loc.reviewedAt = new Date().toISOString();
  customLocations.set(id, loc);

  appendAuditLog({
    actorId: reviewerId,
    actorRole: "owner",
    action: `CUSTOM_LOCATION_${newStatus}`,
    entityType: "location",
    entityId: id,
    payload: { newStatus },
  });

  return loc;
}

export function getCustomLocations(filter = {}) {
  let list = Array.from(customLocations.values());
  if (filter.status) {
    list = list.filter((l) => l.status === filter.status);
  }
  if (filter.parentId) {
    list = list.filter((l) => l.parentId === filter.parentId);
  }
  return list;
}

export function getCustomLocationById(id) {
  return customLocations.get(id) || null;
}

export function _resetCustomLocations() {
  customLocations.clear();
}
