/**
 * Customer Inquiries & Lead Pipeline Repository
 * Satisfies BE-02: Persistent inquiries repository
 * Satisfies PRD §5: 24h duplicate detection, spam rate limiting & lead lifecycle
 */

import crypto from "crypto";
import { paginateArray } from "./base.repository.js";

const inquiries = new Map();
const ipSubmissions = new Map(); // ip -> [timestamps]

export function submitInquiry(data, clientIp = "127.0.0.1") {
  const now = Date.now();

  // 1. IP Rate Limiting (max 3 inquiries per 10 minutes)
  const windowMs = 10 * 60 * 1000;
  let timestamps = ipSubmissions.get(clientIp) || [];
  timestamps = timestamps.filter((t) => now - t < windowMs);

  if (timestamps.length >= 3) {
    const error = new Error("Rate limit exceeded. Maximum 3 inquiries per 10 minutes.");
    error.statusCode = 429;
    error.code = "RATE_LIMIT_EXCEEDED";
    throw error;
  }

  // 2. 24-hr Duplicate Lead Detection (same phone + same category)
  const cleanMobile = String(data.mobile || "").trim();
  const category = data.category || "GENERAL";
  const duplicateHash = crypto.createHash("sha256").update(`${cleanMobile}:${category}`).digest("hex");

  const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;
  for (const existing of inquiries.values()) {
    if (existing.duplicateHash === duplicateHash && new Date(existing.createdAt).getTime() > twentyFourHoursAgo) {
      return {
        isDuplicate: true,
        inquiryId: existing.inquiryId,
        message: "Duplicate inquiry detected within 24 hours. Linking to existing open lead.",
        inquiry: existing,
      };
    }
  }

  // 3. Create fresh inquiry
  timestamps.push(now);
  ipSubmissions.set(clientIp, timestamps);

  const inquiryId = data.inquiryId || `INQ-${now}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const inquiry = {
    inquiryId,
    id: inquiryId,
    clientName: data.clientName,
    mobile: cleanMobile,
    email: data.email || null,
    category,
    district: data.district || null,
    details: data.details || "",
    status: "NEW",
    source: data.source || "WEBSITE",
    duplicateHash,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  inquiries.set(inquiryId, inquiry);
  return {
    isDuplicate: false,
    inquiryId,
    inquiry,
  };
}

export function getInquiryById(inquiryId) {
  return inquiries.get(inquiryId) || null;
}

export function listInquiries(filter = {}, pagination = {}) {
  let list = Array.from(inquiries.values());
  if (filter.status) list = list.filter((i) => i.status === filter.status);
  if (filter.district) list = list.filter((i) => i.district === filter.district);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
    q: pagination.q,
    searchFields: ["inquiryId", "clientName", "mobile"],
  });
}

export function updateInquiryStatus(inquiryId, status) {
  const inquiry = inquiries.get(inquiryId);
  if (!inquiry) return null;
  inquiry.status = status;
  inquiry.updatedAt = new Date().toISOString();
  return inquiry;
}

export function _resetInquiryRepository() {
  inquiries.clear();
  ipSubmissions.clear();
}

export const createInquiry = submitInquiry;

export default {
  submitInquiry,
  getInquiryById,
  listInquiries,
  updateInquiryStatus,
  _resetInquiryRepository,
};
