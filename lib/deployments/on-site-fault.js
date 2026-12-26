/**
 * On-Site Fault Logging & Instant Warehouse Dispatch Engine
 * Implements PRD v2 §3, §4.6 and SPRINT.md Sprint 6
 * Handles 5 on-site fault audit statuses and triggers instant dispatch requests to the warehouse.
 */

import { getVenueById } from "./venue-registry.js";
import { getAssetBySerial, updateAssetCondition } from "../inventory/stock-ledger.js";
import { AssetCondition } from "../inventory/asset-schema.js";
import { listManifestItems, transitionManifestStatus, ManifestStatus } from "./manifest-allocator.js";
import { createAlert, AlertType, AlertSeverity } from "../alerts/alert-center.js";
import { appendAuditLog } from "../audit/hash-chain.js";

export const OnSiteFaultStatus = {
  FULLY_OPERATIONAL: "FULLY_OPERATIONAL",
  SIGNAL_LOST: "SIGNAL_LOST",
  FAULTY_POWER_ADAPTER: "FAULTY_POWER_ADAPTER",
  BROKEN_LENS_MOISTURE: "BROKEN_LENS_MOISTURE",
  PHYSICAL_TAMPER_ALERT: "PHYSICAL_TAMPER_ALERT",
};

export const DispatchUrgency = {
  STANDARD: "STANDARD",
  HIGH: "HIGH",
  URGENT: "URGENT",
};

export const DispatchStatus = {
  PENDING_DISPATCH: "PENDING_DISPATCH",
  DISPATCHED: "DISPATCHED",
  REPLACED_ON_SITE: "REPLACED_ON_SITE",
  CANCELLED: "CANCELLED",
};

let faultLogSequence = 0;
let dispatchSequence = 0;

let faultLogs = [];
let dispatchRequests = new Map(); // dispatchId -> request

function generateDispatchId() {
  dispatchSequence++;
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const nnnn = String(dispatchSequence).padStart(4, "0");
  return `DSP-${yy}${mm}-${nnnn}`;
}

/**
 * Logs an on-site audit status for a deployed asset.
 * If faulty, automatically initiates an Instant Dispatch Request to the warehouse.
 */
export function logOnSiteFault({
  venueId,
  assetSerial,
  faultStatus = OnSiteFaultStatus.SIGNAL_LOST,
  reportedBy = "DS-TECH-01",
  notes = "",
  photoUrl = null,
  latitude = null,
  longitude = null,
}) {
  if (!venueId || !assetSerial) {
    throw new Error("venueId and assetSerial are required.");
  }

  if (!Object.values(OnSiteFaultStatus).includes(faultStatus)) {
    throw new Error(`Invalid fault audit status: ${faultStatus}`);
  }

  const venue = getVenueById(venueId);
  const cleanSerial = String(assetSerial).trim().toUpperCase();
  const asset = getAssetBySerial(cleanSerial);

  faultLogSequence++;
  const faultId = `FLT-${Date.now()}-${String(faultLogSequence).padStart(4, "0")}`;

  const isFaulty = faultStatus !== OnSiteFaultStatus.FULLY_OPERATIONAL;

  const faultRecord = {
    faultId,
    venueId,
    venueName: venue ? venue.name : "Unknown Venue",
    district: venue ? venue.district : "Unknown District",
    assetSerial: cleanSerial,
    category: asset ? asset.category : "Unknown Category",
    brand: asset ? asset.brand : "Unknown",
    model: asset ? asset.model : "Unknown",
    faultStatus,
    isFaulty,
    reportedBy,
    notes: String(notes || "").trim(),
    photoUrl,
    latitude: latitude !== null ? Number(latitude) : null,
    longitude: longitude !== null ? Number(longitude) : null,
    timestamp: new Date().toISOString(),
    dispatchRequestId: null,
  };

  let dispatchRequest = null;

  if (isFaulty) {
    // 1. Transition manifest item to FAULTY if active
    const manifestItems = listManifestItems({ venueId });
    const activeItem = manifestItems.find(
      (m) => m.assetSerial === cleanSerial && m.status !== ManifestStatus.RETURNED_TO_DEPOT
    );

    if (activeItem && activeItem.status !== ManifestStatus.FAULTY) {
      transitionManifestStatus({
        manifestId: activeItem.manifestId,
        nextStatus: ManifestStatus.FAULTY,
        actorId: reportedBy,
        reason: `On-site fault reported: ${faultStatus}`,
      });
    }

    // 2. Update condition in stock ledger
    try {
      const conditionToSet =
        faultStatus === OnSiteFaultStatus.BROKEN_LENS_MOISTURE ||
        faultStatus === OnSiteFaultStatus.PHYSICAL_TAMPER_ALERT
          ? AssetCondition.DAMAGED
          : AssetCondition.FAULTY;

      updateAssetCondition(
        cleanSerial,
        conditionToSet,
        reportedBy,
        `On-site fault audit: ${faultStatus}. Notes: ${notes}`
      );
    } catch {
      // In-memory or unregistered fallback
    }

    // 3. Generate Instant Dispatch Request to Warehouse
    const dispatchId = generateDispatchId();
    const urgency =
      faultStatus === OnSiteFaultStatus.PHYSICAL_TAMPER_ALERT || faultStatus === OnSiteFaultStatus.SIGNAL_LOST
        ? DispatchUrgency.URGENT
        : DispatchUrgency.HIGH;

    dispatchRequest = {
      dispatchId,
      faultId,
      venueId,
      venueName: venue ? venue.name : "Unknown Venue",
      district: venue ? venue.district : "Unknown District",
      faultyAssetSerial: cleanSerial,
      replacementCategory: asset ? asset.category : "CCTV_CAMERA",
      faultDescription: faultStatus,
      urgency,
      status: DispatchStatus.PENDING_DISPATCH,
      requestedBy: reportedBy,
      notes: notes || `Immediate replacement requested for ${cleanSerial} at ${venue ? venue.name : venueId}`,
      dispatchedSerial: null,
      dispatchedBy: null,
      dispatchedAt: null,
      createdAt: new Date().toISOString(),
    };

    dispatchRequests.set(dispatchId, dispatchRequest);
    faultRecord.dispatchRequestId = dispatchId;

    // 4. Alert Center Notification
    createAlert({
      type: AlertType.INSTANT_DISPATCH_ALERT,
      severity: urgency === DispatchUrgency.URGENT ? AlertSeverity.CRITICAL : AlertSeverity.HIGH,
      title: `Instant Dispatch Required (${urgency})`,
      message: `${faultStatus} on ${cleanSerial} at ${venue ? venue.name : venueId}. Dispatch ${dispatchId} opened.`,
      entityId: dispatchId,
      district: venue ? venue.district : "Pan-India",
      metadata: { venueId, assetSerial: cleanSerial, faultStatus },
    });
  }

  faultLogs.push(faultRecord);

  appendAuditLog({
    actorId: reportedBy,
    actorRole: "technician",
    action: "ON_SITE_FAULT_LOGGED",
    entityType: "ASSET_FAULT",
    entityId: faultId,
    payload: {
      venueId,
      assetSerial: cleanSerial,
      faultStatus,
      dispatchRequestId: dispatchRequest ? dispatchRequest.dispatchId : null,
    },
  });

  return { faultRecord, dispatchRequest };
}

export function listFaultLogs({ venueId = null, district = null, faultyOnly = false } = {}) {
  let list = [...faultLogs];
  if (venueId) {
    list = list.filter((f) => f.venueId === venueId);
  }
  if (district && district !== "Pan-India") {
    list = list.filter((f) => f.district === district);
  }
  if (faultyOnly) {
    list = list.filter((f) => f.isFaulty);
  }
  return list.reverse();
}

export function listDispatchRequests({ venueId = null, status = null, urgency = null } = {}) {
  let list = Array.from(dispatchRequests.values());
  if (venueId) {
    list = list.filter((d) => d.venueId === venueId);
  }
  if (status) {
    list = list.filter((d) => d.status === status);
  }
  if (urgency) {
    list = list.filter((d) => d.urgency === urgency);
  }
  return list.reverse();
}

export function updateDispatchStatus({
  dispatchId,
  status,
  dispatchedSerial = null,
  actorId = "DS-OWNER-01",
  notes = "",
}) {
  const request = dispatchRequests.get(dispatchId);
  if (!request) {
    throw new Error(`Dispatch request ${dispatchId} not found.`);
  }

  request.status = status;
  if (dispatchedSerial) {
    request.dispatchedSerial = String(dispatchedSerial).trim().toUpperCase();
  }
  if (status === DispatchStatus.DISPATCHED) {
    request.dispatchedBy = actorId;
    request.dispatchedAt = new Date().toISOString();
  }
  if (notes) {
    request.notes = `${request.notes} | Update: ${notes}`;
  }

  appendAuditLog({
    actorId,
    actorRole: "stock_manager",
    action: "DISPATCH_REQUEST_UPDATED",
    entityType: "DISPATCH_REQUEST",
    entityId: dispatchId,
    payload: { status, dispatchedSerial, notes },
  });

  return request;
}

export function _resetFaultStore() {
  faultLogSequence = 0;
  dispatchSequence = 0;
  faultLogs = [];
  dispatchRequests.clear();
}
