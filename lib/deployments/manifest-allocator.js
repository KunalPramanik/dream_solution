/**
 * Manifest Allocator & Live Hardware Deployment Engine
 * Implements PRD v2 §4.4, §4.3 and SPRINT.md Sprint 6
 * Manages allocation of serials/barcodes to venues, status lifecycle transitions,
 * barcode scanning verification, and configuration template pre-checks.
 */

import { getAssetBySerial, updateAssetCondition } from "../inventory/stock-ledger.js";
import { AssetCategory, AssetCondition, DeploymentStatus } from "../inventory/asset-schema.js";
import { evaluateConfigTemplate } from "../inventory/config-templates.js";
import { getVenueById } from "./venue-registry.js";
import { appendAuditLog } from "../audit/hash-chain.js";

export const ManifestStatus = {
  ALLOCATED: "ALLOCATED",
  IN_TRANSIT: "IN_TRANSIT",
  INSTALLED_VERIFIED: "INSTALLED_VERIFIED",
  FAULTY: "FAULTY",
  RETURNED_TO_DEPOT: "RETURNED_TO_DEPOT",
};

let manifestSequence = 0;
let manifestItems = new Map(); // manifestId -> item

function generateManifestId() {
  manifestSequence++;
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const nnnn = String(manifestSequence).padStart(4, "0");
  return `MF-${yy}${mm}-${nnnn}`;
}

const VALID_TRANSITIONS = {
  [ManifestStatus.ALLOCATED]: [ManifestStatus.IN_TRANSIT, ManifestStatus.FAULTY, ManifestStatus.RETURNED_TO_DEPOT],
  [ManifestStatus.IN_TRANSIT]: [ManifestStatus.INSTALLED_VERIFIED, ManifestStatus.FAULTY, ManifestStatus.RETURNED_TO_DEPOT],
  [ManifestStatus.INSTALLED_VERIFIED]: [ManifestStatus.FAULTY, ManifestStatus.RETURNED_TO_DEPOT],
  [ManifestStatus.FAULTY]: [ManifestStatus.RETURNED_TO_DEPOT],
  [ManifestStatus.RETURNED_TO_DEPOT]: [],
};

/**
 * Allocates an inventory asset to a specific venue manifest.
 * Pre-checks:
 * 1. Venue exists
 * 2. Asset exists in inventory
 * 3. Asset condition is WORKING
 * 4. If laptop/desktop, runs config template check (must PASS)
 */
export function allocateManifestItem({
  venueId,
  assetSerial,
  allocatedBy = "DS-OWNER-01",
  templateKey = null,
  notes = "",
}) {
  const venue = getVenueById(venueId);
  if (!venue) {
    throw new Error(`Venue ${venueId} does not exist.`);
  }

  const cleanSerial = String(assetSerial).trim().toUpperCase();
  const asset = getAssetBySerial(cleanSerial);
  if (!asset) {
    throw new Error(`Asset with serial ${cleanSerial} was not found in inventory.`);
  }

  if (asset.condition !== AssetCondition.WORKING) {
    throw new Error(`Cannot allocate asset ${cleanSerial} with condition ${asset.condition}. Must be WORKING.`);
  }

  // Pre-allocation config template evaluation for computing devices
  if (
    asset.category === AssetCategory.LAPTOP ||
    asset.category === AssetCategory.DESKTOP ||
    templateKey
  ) {
    const activeTemplate = templateKey || "WEBCASTING_LAPTOP";
    const evalResult = evaluateConfigTemplate(asset.specs || {}, activeTemplate);
    if (!evalResult.passed) {
      const reasons = evalResult.failedReasons.join("; ");
      throw new Error(`Configuration template pre-check FAILED for ${cleanSerial}: ${reasons}`);
    }
  }

  // Check if asset is already allocated and not yet returned
  for (const item of manifestItems.values()) {
    if (
      item.assetSerial === cleanSerial &&
      item.status !== ManifestStatus.RETURNED_TO_DEPOT
    ) {
      throw new Error(`Asset ${cleanSerial} is already allocated under active manifest ${item.manifestId}.`);
    }
  }

  const manifestId = generateManifestId();
  const manifestItem = {
    manifestId,
    venueId,
    venueName: venue.name,
    district: venue.district,
    assetSerial: cleanSerial,
    barcode: asset.barcode || cleanSerial,
    category: asset.category,
    brand: asset.brand,
    model: asset.model,
    status: ManifestStatus.ALLOCATED,
    allocatedBy,
    allocatedAt: new Date().toISOString(),
    inTransitAt: null,
    installedAt: null,
    verifiedBy: null,
    technicianNotes: notes || "",
    photoUrl: null,
    updatedAt: new Date().toISOString(),
  };

  manifestItems.set(manifestId, manifestItem);

  appendAuditLog({
    actorId: allocatedBy,
    actorRole: "stock_manager",
    action: "MANIFEST_ALLOCATED",
    entityType: "MANIFEST",
    entityId: manifestId,
    payload: { venueId, assetSerial: cleanSerial, barcode: manifestItem.barcode },
  });

  return manifestItem;
}

/**
 * Transitions manifest status according to strict state machine rules.
 */
export function transitionManifestStatus({
  manifestId,
  nextStatus,
  actorId = "DS-TECH-01",
  actorRole = "technician",
  reason = "",
}) {
  const item = manifestItems.get(manifestId);
  if (!item) {
    throw new Error(`Manifest item ${manifestId} not found.`);
  }

  const allowed = VALID_TRANSITIONS[item.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw new Error(`Illegal status transition from ${item.status} to ${nextStatus} for manifest ${manifestId}.`);
  }

  item.status = nextStatus;
  item.updatedAt = new Date().toISOString();

  if (nextStatus === ManifestStatus.IN_TRANSIT) {
    item.inTransitAt = new Date().toISOString();
  }

  appendAuditLog({
    actorId,
    actorRole,
    action: "MANIFEST_STATUS_TRANSITION",
    entityType: "MANIFEST",
    entityId: manifestId,
    payload: { previousStatus: item.status, nextStatus, reason },
  });

  return item;
}

/**
 * On-site barcode scanner verification.
 * Technician scans physical QR/Barcode on site; confirms asset match
 * and transitions status to INSTALLED_VERIFIED.
 */
export function verifyAndInstallItem({
  manifestId,
  scannedCode,
  technicianStaffId,
  technicianNotes = "",
  photoUrl = null,
}) {
  const item = manifestItems.get(manifestId);
  if (!item) {
    throw new Error(`Manifest item ${manifestId} not found.`);
  }

  const cleanScan = String(scannedCode).trim().toUpperCase();
  const expectedBarcode = String(item.barcode).trim().toUpperCase();
  const expectedSerial = String(item.assetSerial).trim().toUpperCase();

  if (cleanScan !== expectedBarcode && cleanScan !== expectedSerial) {
    throw new Error(`Scanned code '${cleanScan}' does not match allocated asset barcode '${expectedBarcode}' or serial '${expectedSerial}'.`);
  }

  if (item.status !== ManifestStatus.IN_TRANSIT && item.status !== ManifestStatus.ALLOCATED) {
    throw new Error(`Cannot verify installation for item in status ${item.status}.`);
  }

  item.status = ManifestStatus.INSTALLED_VERIFIED;
  item.verifiedBy = technicianStaffId;
  item.technicianNotes = technicianNotes || item.technicianNotes;
  item.photoUrl = photoUrl;
  item.installedAt = new Date().toISOString();
  item.updatedAt = new Date().toISOString();

  appendAuditLog({
    actorId: technicianStaffId,
    actorRole: "technician",
    action: "MANIFEST_INSTALLED_VERIFIED",
    entityType: "MANIFEST",
    entityId: manifestId,
    payload: { assetSerial: item.assetSerial, barcode: item.barcode, venueId: item.venueId },
  });

  return item;
}

export function verifyInstallScan({ venueId, assetSerial, staffId = "DS-TECH-01" }) {
  const item = Array.from(manifestItems.values()).find(
    (m) => m.venueId === venueId && (m.assetSerial === assetSerial || m.barcode === assetSerial)
  );
  if (!item) {
    throw new Error(`Item with serial ${assetSerial} not found in venue ${venueId}`);
  }
  return verifyAndInstallItem({
    manifestId: item.manifestId,
    scannedCode: assetSerial,
    technicianStaffId: staffId,
  });
}

/**
 * Retrieves all manifest items for a venue with summary counts.
 */
export function getVenueManifestSummary(venueId) {
  const venue = getVenueById(venueId);
  const items = Array.from(manifestItems.values()).filter((i) => i.venueId === venueId);

  const summary = {
    totalAllocated: items.length,
    inTransit: items.filter((i) => i.status === ManifestStatus.IN_TRANSIT).length,
    installedVerified: items.filter((i) => i.status === ManifestStatus.INSTALLED_VERIFIED).length,
    faulty: items.filter((i) => i.status === ManifestStatus.FAULTY).length,
    returnedToDepot: items.filter((i) => i.status === ManifestStatus.RETURNED_TO_DEPOT).length,
  };

  return {
    venueId,
    venueName: venue ? venue.name : "Unknown",
    district: venue ? venue.district : "Unknown",
    summary,
    items,
  };
}

export function listManifestItems({ venueId = null, district = null, status = null } = {}) {
  let list = Array.from(manifestItems.values());
  if (venueId) {
    list = list.filter((i) => i.venueId === venueId);
  }
  if (district && district !== "Pan-India") {
    list = list.filter((i) => i.district === district);
  }
  if (status) {
    list = list.filter((i) => i.status === status);
  }
  return list;
}

export function _resetManifestStore() {
  manifestSequence = 0;
  manifestItems.clear();
}
export const _resetManifestAllocator = _resetManifestStore;
