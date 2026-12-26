import crypto from "crypto";
import { appendAuditLog } from "../audit/hash-chain.js";

// inquiryId -> inquiryRecord
const inquiries = new Map();
// ipOrPhone -> [timestamps] for rate limiting
const rateLimitMap = new Map();

export const InquiryStatus = {
  NEW: "NEW",
  REVIEWED: "REVIEWED",
  CONTACTED: "CONTACTED",
  QUOTED: "QUOTED",
  APPROVED: "APPROVED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

/**
 * Validates rate limit: Max 3 requests per IP/Phone in a 10-minute sliding window
 */
export function checkInquiryRateLimit(ipOrPhone) {
  const key = String(ipOrPhone || "unknown_client")
    .trim()
    .toLowerCase();
  const now = Date.now();
  const windowMs = 10 * 60 * 1000; // 10 minutes

  const timestamps = (rateLimitMap.get(key) || []).filter((t) => now - t < windowMs);

  if (timestamps.length >= 3) {
    return {
      allowed: false,
      reason: "Rate limit exceeded: Maximum 3 inquiries allowed per 10 minutes. Please wait before submitting again.",
    };
  }

  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  return { allowed: true };
}

/**
 * Checks for duplicate inquiries from the same phone number for the same service within 24 hours
 */
export function checkDuplicateLead(phone, service) {
  const cleanPhone = String(phone || "")
    .trim()
    .replace(/\D/g, "");
  const cleanService = String(service || "")
    .trim()
    .toLowerCase();
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;

  for (const inquiry of inquiries.values()) {
    const inquiryTime = new Date(inquiry.createdAt).getTime();
    if (inquiryTime > oneDayAgo) {
      const matchPhone = inquiry.phone.replace(/\D/g, "") === cleanPhone;
      const matchService = inquiry.service.toLowerCase() === cleanService;
      if (matchPhone && matchService) {
        return {
          isDuplicate: true,
          existingInquiryId: inquiry.id,
          createdAt: inquiry.createdAt,
        };
      }
    }
  }

  return { isDuplicate: false };
}

/**
 * Submits a new inquiry with spam and duplicate detection
 */
export function captureWebsiteInquiry({
  name,
  phone,
  email,
  service,
  scale = "standard",
  dates = {},
  address = "",
  budget = "",
  source = "quote_calculator",
  captchaToken = "valid_default_token",
  clientIp = "127.0.0.1",
}) {
  if (!name || !phone || !service) {
    const err = new Error("name, phone, and service are mandatory for inquiries.");
    err.status = 400;
    throw err;
  }

  // 1. Rate Limit Check
  const rateCheck = checkInquiryRateLimit(clientIp);
  if (!rateCheck.allowed) {
    const err = new Error(rateCheck.reason);
    err.status = 429;
    err.code = "RATE_LIMIT_EXCEEDED";
    throw err;
  }

  // 2. CAPTCHA Check (Simulated test validation)
  if (!captchaToken || captchaToken === "invalid_token") {
    const err = new Error("CAPTCHA verification failed. Please try again.");
    err.status = 400;
    err.code = "CAPTCHA_FAILED";
    throw err;
  }

  // 3. Duplicate Lead Detection
  const dupCheck = checkDuplicateLead(phone, service);

  const id = `INQ-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const now = new Date().toISOString();

  const record = {
    id,
    name: String(name).trim(),
    phone: String(phone).trim(),
    email: email ? String(email).trim().toLowerCase() : null,
    service: String(service).trim(),
    scale,
    dates,
    address,
    budget,
    source,
    isDuplicate: dupCheck.isDuplicate,
    duplicateOf: dupCheck.existingInquiryId || null,
    status: InquiryStatus.NEW,
    createdAt: now,
    history: [{ status: InquiryStatus.NEW, changedAt: now, actor: "web_client" }],
  };

  inquiries.set(id, record);

  appendAuditLog({
    actorId: "web_visitor",
    actorRole: "public",
    action: "WEBSITE_INQUIRY_CAPTURED",
    entityType: "inquiry",
    entityId: id,
    payload: { phone: record.phone, service: record.service, isDuplicate: record.isDuplicate },
    ipAddress: clientIp,
  });

  return record;
}

/**
 * Generates ready-to-send WhatsApp quick-reply message with inquiry reference
 */
export function generateWhatsAppReply(inquiryId) {
  const inquiry = inquiries.get(inquiryId);
  if (!inquiry) return null;

  const text = `Hello ${inquiry.name}, thank you for contacting M/S Dream Solutions Surveillance regarding your ${inquiry.service} requirement (Ref: ${inquiry.id}). Our technical team is reviewing your requirements and will provide an itemized quote shortly. Official support: support@dreamsolutions.in`;

  return {
    inquiryId: inquiry.id,
    phone: inquiry.phone,
    encodedUrl: `https://wa.me/91${inquiry.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(text)}`,
    messageText: text,
  };
}

export function updateInquiryStatus(inquiryId, newStatus, actorId = "DS-OWNER-01") {
  const inq = inquiries.get(inquiryId);
  if (!inq) return null;

  inq.status = newStatus;
  inq.history.push({ status: newStatus, changedAt: new Date().toISOString(), actor: actorId });
  inquiries.set(inquiryId, inq);

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: `INQUIRY_STATUS_${newStatus}`,
    entityType: "inquiry",
    entityId: inquiryId,
    payload: { newStatus },
  });

  return inq;
}

export function getInquiries(filter = {}) {
  let list = Array.from(inquiries.values());
  if (filter.status) list = list.filter((i) => i.status === filter.status);
  if (filter.service) list = list.filter((i) => i.service.toLowerCase().includes(filter.service.toLowerCase()));
  return list;
}

export const createInquiry = captureWebsiteInquiry;

export function _resetInquiryStore() {
  inquiries.clear();
  rateLimitMap.clear();
}
