/**
 * On-Site Fault & Instant Dispatch Repository
 * Satisfies BE-02: Persistent fault and dispatch tracking
 * Satisfies PRD §4: Automatic warehouse dispatch requests for field hardware failures
 */

import { paginateArray } from "./base.repository.js";

const faults = [];
const dispatches = new Map();
let faultCounter = 0;
let dispatchCounter = 0;

export function logOnSiteFault(data) {
  faultCounter++;
  const faultId = `FLT-${Date.now()}-${faultCounter}`;

  const faultRecord = {
    faultId,
    id: faultId,
    venueId: data.venueId,
    assetSerial: data.assetSerial,
    faultStatus: data.faultStatus,
    reportedBy: data.reportedBy || "SYSTEM",
    notes: data.notes || null,
    photoUrl: data.photoUrl || null,
    latitude: data.latitude || null,
    longitude: data.longitude || null,
    isFaulty: true,
    createdAt: new Date().toISOString(),
  };

  faults.push(faultRecord);

  // Trigger Instant Dispatch Request
  dispatchCounter++;
  const dispatchId = `DSP-2611-${String(dispatchCounter).padStart(4, "0")}`;
  const dispatchRequest = {
    dispatchId,
    id: dispatchId,
    faultId,
    venueId: data.venueId,
    assetCategory: "CCTV_CAMERA",
    status: "PENDING_DISPATCH",
    dispatchedSerial: null,
    notes: `Triggered by on-site fault ${faultId}: ${data.faultStatus}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  dispatches.set(dispatchId, dispatchRequest);

  return {
    faultRecord,
    dispatchRequest,
  };
}

export function listFaultLogs(filter = {}, pagination = {}) {
  let list = [...faults];
  if (filter.venueId) list = list.filter((f) => f.venueId === filter.venueId);
  if (filter.assetSerial) list = list.filter((f) => f.assetSerial === filter.assetSerial);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
  });
}

export function listDispatchRequests(filter = {}, pagination = {}) {
  let list = Array.from(dispatches.values());
  if (filter.venueId) list = list.filter((d) => d.venueId === filter.venueId);
  if (filter.status) list = list.filter((d) => d.status === filter.status);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
  });
}

export function updateDispatchStatus(data) {
  const req = dispatches.get(data.dispatchId);
  if (!req) return null;

  req.status = data.status || req.status;
  if (data.dispatchedSerial) req.dispatchedSerial = data.dispatchedSerial;
  if (data.notes) req.notes = data.notes;
  req.updatedAt = new Date().toISOString();

  return req;
}

export function _resetFaultRepository() {
  faults.length = 0;
  dispatches.clear();
  faultCounter = 0;
  dispatchCounter = 0;
}

export default {
  logOnSiteFault,
  listFaultLogs,
  listDispatchRequests,
  updateDispatchStatus,
  _resetFaultRepository,
};
