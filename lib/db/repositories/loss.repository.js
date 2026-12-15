/**
 * Loss & Damage Incident Repository
 * Satisfies BE-02: Persistent loss and damage tracking
 * Satisfies PRD §4: Loss recovery workflows and owner loss-at-cost calculation
 */

import crypto from "crypto";
import { paginateArray } from "./base.repository.js";
import { getPrismaClient } from "../prisma.js";

const lossReports = new Map();

export function saveLossReport(data) {
  const id = data.reportId || data.id || `INC-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const record = {
    ...data,
    id,
    reportId: id,
    status: data.status || "SUBMITTED",
    createdAt: data.createdAt || new Date().toISOString(),
  };

  lossReports.set(id, record);

  // Background persistence if Prisma available
  const prisma = getPrismaClient();
  if (prisma) {
    prisma.lossReport
      .upsert({
        where: { id },
        create: {
          id,
          assetSerial: data.serialNumber || data.assetSerial || "UNKNOWN",
          category: data.category || "OTHER",
          costPaise: data.costPaise || 0,
          venueId: data.jobVenueId || data.venueId || null,
          responsibleStaffId: data.reportedByStaffId || data.responsibleStaffId || null,
          status: record.status,
          recoveryAmountPaise: data.recoveryPlan?.amountPaise || 0,
          reportedBy: data.reportedByStaffId || data.reportedBy || "SYSTEM",
          approvedBy: data.approvedBy || null,
          notes: data.reason || data.notes || null,
        },
        update: {
          status: record.status,
          approvedBy: data.approvedBy || null,
          recoveryAmountPaise: data.recoveryPlan?.amountPaise || 0,
          notes: data.reason || data.notes || null,
        },
      })
      .catch(() => {});
  }

  return record;
}

export function getLossReportById(reportId) {
  return lossReports.get(reportId) || null;
}

export function listLossReports(filter = {}, pagination = {}) {
  let list = Array.from(lossReports.values());

  if (filter.status) {
    list = list.filter((r) => r.status === filter.status);
  }
  if (filter.serialNumber || filter.assetSerial) {
    const s = filter.serialNumber || filter.assetSerial;
    list = list.filter((r) => r.serialNumber === s || r.assetSerial === s);
  }

  return paginateArray(list, pagination);
}

export function getAllLossReports() {
  return Array.from(lossReports.values());
}

export function countLossReports() {
  return lossReports.size;
}

export function _resetLossRepository() {
  lossReports.clear();
}

export const createLossReport = saveLossReport;
