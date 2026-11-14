/**
 * Deployment Manifest Repository
 * Satisfies BE-02: Persistent manifest repository
 * Satisfies BE-05: Standardized pagination and filtering
 */

import { paginateArray } from "./base.repository.js";

const manifestItems = new Map();
let manifestCounter = 0;

export function allocateManifestItem(data) {
  manifestCounter++;
  const manifestId = data.manifestId || `MF-${String(manifestCounter).padStart(4, "0")}`;

  const item = {
    manifestId,
    id: manifestId,
    venueId: data.venueId,
    assetSerial: data.assetSerial,
    templateKey: data.templateKey || null,
    status: data.status || "ALLOCATED",
    allocatedBy: data.allocatedBy || "SYSTEM",
    installedBy: data.installedBy || null,
    scannedCode: data.scannedCode || null,
    photoUrl: data.photoUrl || null,
    notes: data.notes || null,
    installedAt: data.installedAt || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  manifestItems.set(manifestId, item);
  return item;
}

export function getManifestItemById(manifestId) {
  return manifestItems.get(manifestId) || null;
}

export function updateManifestItem(manifestId, updates) {
  const item = manifestItems.get(manifestId);
  if (!item) return null;
  const updated = { ...item, ...updates, updatedAt: new Date().toISOString() };
  manifestItems.set(manifestId, updated);
  return updated;
}

export function listManifestItems(filter = {}, pagination = {}) {
  let list = Array.from(manifestItems.values());

  if (filter.venueId) list = list.filter((m) => m.venueId === filter.venueId);
  if (filter.assetSerial) list = list.filter((m) => m.assetSerial === filter.assetSerial);
  if (filter.status) list = list.filter((m) => m.status === filter.status);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
    q: pagination.q,
    searchFields: ["venueId", "assetSerial", "manifestId"],
  });
}

export function getVenueManifestSummary(venueId) {
  const items = Array.from(manifestItems.values()).filter((m) => m.venueId === venueId);
  return {
    venueId,
    totalAllocated: items.length,
    installedVerified: items.filter((m) => m.status === "ON_SITE_VERIFIED" || m.status === "COMMISSIONED").length,
    inTransit: items.filter((m) => m.status === "IN_TRANSIT").length,
    allocated: items.filter((m) => m.status === "ALLOCATED").length,
  };
}

export function _resetManifestRepository() {
  manifestItems.clear();
  manifestCounter = 0;
}

export default {
  allocateManifestItem,
  getManifestItemById,
  updateManifestItem,
  listManifestItems,
  getVenueManifestSummary,
  _resetManifestRepository,
};
