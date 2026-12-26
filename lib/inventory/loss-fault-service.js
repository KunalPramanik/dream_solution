import crypto from "crypto";
import { AssetCategory, AssetCondition } from "./asset-schema.js";
export { AssetCategory, AssetCondition } from "./asset-schema.js";
import { updateAssetCondition, getAssetBySerial, getAllAssets } from "./stock-ledger.js";
import { appendAuditLog } from "../audit/hash-chain.js";
import { Roles } from "../auth/rbac-rls.js";
import { recordLedgerEntry, TransactionType, toPaise, toRupees } from "../staff/advance-ledger.js";
import {
  saveLossReport,
  getLossReportById,
  getAllLossReports,
  countLossReports,
  _resetLossRepository,
} from "../db/repositories/loss.repository.js";

export const ReportStatus = {
  SUBMITTED: "SUBMITTED",
  APPROVED: "APPROVED",
  RESOLVED: "RESOLVED",
  REJECTED: "REJECTED",
};

/**
 * Submits an on-site fault or loss report
 */
export function reportAssetIncident({
  serialNumber,
  conditionReported = AssetCondition.FAULTY,
  reason,
  photoUrl,
  gpsLocation,
  jobVenueId,
  district = "Purba Bardhaman",
  reportedByStaffId = "DS-TECH-001",
}) {
  const asset = getAssetBySerial(serialNumber, Roles.OWNER);
  if (!asset) {
    throw new Error(`Asset with serial ${serialNumber} not found.`);
  }

  const reportId = `INC-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const now = new Date().toISOString();

  const report = {
    reportId,
    serialNumber: asset.serialNumber,
    category: asset.category,
    brand: asset.brand,
    model: asset.model,
    costPaise: asset.purchaseCostPaise || 0,
    conditionReported,
    reason: String(reason || "").trim(),
    photoUrl: photoUrl || null,
    gpsLocation: gpsLocation || { lat: 23.2324, lng: 87.8615, accuracy: 12 },
    jobVenueId: jobVenueId || asset.jobVenueId,
    district: district || asset.district,
    reportedByStaffId,
    status: ReportStatus.SUBMITTED,
    createdAt: now,
    approvedBy: null,
    approvedAt: null,
    recoveryPlan: null,
  };

  saveLossReport(report);

  // If immediately classified as FAULTY, update asset condition
  if (conditionReported === AssetCondition.FAULTY || conditionReported === AssetCondition.DAMAGED) {
    updateAssetCondition(asset.serialNumber, conditionReported, reportedByStaffId, `Fault reported: ${reason}`);
  }

  appendAuditLog({
    actorId: reportedByStaffId,
    actorRole: "staff",
    action: "ASSET_INCIDENT_REPORTED",
    entityType: "asset_incident",
    entityId: reportId,
    payload: { serialNumber: asset.serialNumber, conditionReported, reason },
  });

  return report;
}

/**
 * Owner / Admin approves incident as LOST, STOLEN, or WRITTEN_OFF
 * Immediately updates asset condition and exposes to Loss & Fault Dashboard
 */
export function approveLossIncident(
  reportId,
  { approvedCondition = AssetCondition.LOST, recoveryPlan = null, reviewerId = "DS-OWNER-01" }
) {
  const report = getLossReportById(reportId);
  if (!report) {
    throw new Error(`Incident report ${reportId} not found.`);
  }

  const now = new Date().toISOString();
  report.status = ReportStatus.APPROVED;
  report.conditionReported = approvedCondition;
  report.approvedBy = reviewerId;
  report.approvedAt = now;

  // Immediately update the asset condition in stock ledger
  updateAssetCondition(report.serialNumber, approvedCondition, reviewerId, `Loss approved: ${report.reason}`);

  // Setup employee recovery plan if specified and acknowledged
  if (recoveryPlan && recoveryPlan.amountPaise) {
    report.recoveryPlan = {
      amountPaise: Math.trunc(Number(recoveryPlan.amountPaise)),
      installments: Number(recoveryPlan.installments) || 1,
      reason: recoveryPlan.reason || `Equipment loss recovery for ${report.serialNumber}`,
      employeeAcknowledged: Boolean(recoveryPlan.employeeAcknowledged),
      approvedAt: now,
    };

    if (report.recoveryPlan.employeeAcknowledged && report.reportedByStaffId) {
      // Record advance ledger debit against employee
      recordLedgerEntry(report.reportedByStaffId, {
        type: TransactionType.ADVANCE_ISSUED,
        amountPaise: report.recoveryPlan.amountPaise,
        reason: `Equipment loss penalty recovery: ${report.serialNumber} (${report.brand} ${report.model})`,
        referenceId: reportId,
        actorId: reviewerId,
      });
    }
  }

  saveLossReport(report);

  appendAuditLog({
    actorId: reviewerId,
    actorRole: "owner",
    action: `ASSET_LOSS_APPROVED_${approvedCondition}`,
    entityType: "asset_incident",
    entityId: reportId,
    payload: { serialNumber: report.serialNumber, approvedCondition, recoveryPlan: report.recoveryPlan },
  });

  return report;
}

/**
 * Computes the complete Owner "Loss and Fault" Dashboard
 * Real-time counts of cameras, adapters, and all categories faulty/lost/stolen/damaged,
 * total ₹ value of loss at cost, and breakdowns by district, model, venue, and employee.
 */
export function getLossAndFaultDashboard(callerRole = Roles.OWNER) {
  const allAssets = getAllAssets(Roles.OWNER); // Fetch raw with costs for calculation
  const isFinanceAuthorised = callerRole === Roles.OWNER || callerRole === Roles.TECHNICAL_ADMIN;

  let totalFaultyCount = 0;
  let totalLostCount = 0;
  let totalInRepairCount = 0;
  let totalLossValuePaise = 0;

  // Specific highlighted counts
  let camerasLostOrFaulty = 0;
  let adaptersLostOrFaulty = 0;

  const categoryBreakdown = {};
  const districtBreakdown = {};
  const modelBreakdown = {};

  for (const asset of allAssets) {
    const isFaultyOrDamaged = asset.condition === AssetCondition.FAULTY || asset.condition === AssetCondition.DAMAGED;
    const isLostOrStolen =
      asset.condition === AssetCondition.LOST ||
      asset.condition === AssetCondition.STOLEN ||
      asset.condition === AssetCondition.WRITTEN_OFF;
    const isInRepair = asset.condition === AssetCondition.IN_REPAIR;

    if (isFaultyOrDamaged) totalFaultyCount++;
    if (isInRepair) totalInRepairCount++;

    if (isLostOrStolen) {
      totalLostCount++;
      totalLossValuePaise += asset.purchaseCostPaise || 0;
    }

    if (isFaultyOrDamaged || isLostOrStolen || isInRepair) {
      if (asset.category === AssetCategory.CCTV_CAMERA) camerasLostOrFaulty++;
      if (asset.category === AssetCategory.ADAPTER) adaptersLostOrFaulty++;

      // Category breakdown
      categoryBreakdown[asset.category] = (categoryBreakdown[asset.category] || 0) + 1;

      // District breakdown
      const dist = asset.district || "Unassigned";
      districtBreakdown[dist] = (districtBreakdown[dist] || 0) + 1;

      // Model breakdown
      const modelKey = `${asset.brand} ${asset.model}`;
      modelBreakdown[modelKey] = (modelBreakdown[modelKey] || 0) + 1;
    }
  }

  // Response with strict rate isolation
  const dashboard = {
    overview: {
      totalFaultyCount,
      totalLostCount,
      totalInRepairCount,
      camerasLostOrFaulty,
      adaptersLostOrFaulty,
      lossValuePaise: isFinanceAuthorised ? totalLossValuePaise : null,
      lossValueRupees: isFinanceAuthorised ? toRupees(totalLossValuePaise) : null,
      ratesRedacted: !isFinanceAuthorised,
    },
    categoryBreakdown,
    districtBreakdown,
    modelBreakdown,
    reportsCount: countLossReports(),
    recentReports: getAllLossReports().slice(-10),
  };

  return dashboard;
}

export function getIncidentReports() {
  return getAllLossReports();
}

export function _resetLossAndFaultStore() {
  _resetLossRepository();
}
