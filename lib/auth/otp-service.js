import crypto from "crypto";
import { dispatchWithRetry } from "../queue/notification-dlq.js";
import { redisSet, redisGet, redisDel } from "../cache/redis-store.js";

// Global singleton OTP storage for Next.js multi-bundle & worker persistence
const globalForOtp = globalThis;
if (!globalForOtp.__dsOtpStore) globalForOtp.__dsOtpStore = new Map();
if (!globalForOtp.__dsRateLimitStore) globalForOtp.__dsRateLimitStore = new Map();
if (!globalForOtp.__dsLastCreatedCodes) globalForOtp.__dsLastCreatedCodes = new Map();

const otpStore = globalForOtp.__dsOtpStore;
const rateLimitStore = globalForOtp.__dsRateLimitStore;
const lastCreatedCodes = globalForOtp.__dsLastCreatedCodes;

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_ATTEMPTS = 3;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 5;

/**
 * Checks rate limits for requests per identifier (email/phone) or IP address.
 */
export function checkOtpRateLimit(identifier) {
  const key = `ratelimit:${String(identifier).toLowerCase()}`;
  const now = Date.now();
  const record = rateLimitStore.get(key) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };

  if (now > record.resetAt) {
    record.count = 1;
    record.resetAt = now + RATE_LIMIT_WINDOW_MS;
    rateLimitStore.set(key, record);
    return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - 1 };
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
    return { allowed: false, retryAfterSec, message: `Too many OTP requests. Please wait ${retryAfterSec}s.` };
  }

  record.count += 1;
  rateLimitStore.set(key, record);
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - record.count };
}

function storageKey(identifier, purpose = "default") {
  return `${String(purpose || "default")}:${String(identifier).toLowerCase().trim()}`;
}

/**
 * Creates and dispatches a 6-digit CSPRNG OTP.
 * Codes are namespaced by purpose (login, password reset, email verification, etc.)
 * so a code issued for one flow can never be replayed in another flow.
 */
export async function createOtp(identifier, channel = "email", purpose = "default") {
  const idKey = String(identifier).toLowerCase().trim();
  const key = storageKey(identifier, purpose);

  // Check rate limit (per destination across purposes to prevent abuse)
  const rateCheck = checkOtpRateLimit(idKey);
  if (!rateCheck.allowed) {
    return { success: false, error: rateCheck.message, retryAfterSec: rateCheck.retryAfterSec };
  }

  // Check 60-second cooldown
  const existing = otpStore.get(key);
  const now = Date.now();
  if (existing && now - existing.createdAt < COOLDOWN_MS) {
    const cooldownLeft = Math.ceil((COOLDOWN_MS - (now - existing.createdAt)) / 1000);
    return { success: false, error: `Please wait ${cooldownLeft}s before requesting a new code.`, cooldownLeft };
  }

  // Generate 6-digit CSPRNG code
  const buf = crypto.randomBytes(4);
  const rawCode = String((buf.readUInt32BE(0) % 900000) + 100000);

  // Hash code for storage
  const salt = crypto.randomBytes(16).toString("hex");
  const hashed = crypto.createHmac("sha256", salt).update(rawCode).digest("hex");

  const entry = {
    salt,
    hashed,
    channel,
    attempts: 0,
    createdAt: now,
    expiresAt: now + OTP_TTL_MS,
  };

  otpStore.set(key, entry);
  redisSet(`otp:${key}`, entry, Math.ceil(OTP_TTL_MS / 1000)).catch(() => {});
  if (process.env.NODE_ENV !== "production" && (process.env.NODE_ENV === "test" || process.env.TEST_MODE === "true")) {
    lastCreatedCodes.set(key, rawCode);
  }

  // Provider Dispatch Interface (Meta WhatsApp Cloud API, Fast2SMS, Email Webhook) with retry + DLQ
  if (channel === "email") {
    if (process.env.EMAIL_WEBHOOK_URL) {
      await dispatchWithRetry("email", idKey, () =>
        fetch(process.env.EMAIL_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: idKey,
            subject: "Dream Solutions Verification Code",
            code: rawCode,
            ttlMinutes: 10,
          }),
        })
      );
    }
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DISPATCH] Sent Email OTP to ${idKey}: ${rawCode} (Expires in 10m)`);
    } else {
      console.info(`[DISPATCH] Sent Email OTP to ${idKey} (Expires in 10m)`);
    }
  } else if (channel === "whatsapp") {
    if (process.env.WA_TOKEN && process.env.WA_PHONE_ID) {
      await dispatchWithRetry("whatsapp", idKey, () =>
        fetch(`https://graph.facebook.com/v19.0/${process.env.WA_PHONE_ID}/messages`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WA_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: idKey,
            type: "text",
            text: { body: `Your M/S Dream Solutions verification code is ${rawCode}. Valid for 10 minutes.` },
          }),
        })
      );
    }
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DISPATCH] Sent WHATSAPP OTP to ${idKey}: ${rawCode}`);
    } else {
      console.info(`[DISPATCH] Sent WHATSAPP OTP to ${idKey}`);
    }
  } else if (channel === "sms") {
    if (process.env.FAST2SMS_API_KEY) {
      await dispatchWithRetry("sms", idKey, () =>
        fetch("https://www.fast2sms.com/dev/bulkV2", {
          method: "POST",
          headers: {
            authorization: process.env.FAST2SMS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            route: "otp",
            variables_values: rawCode,
            numbers: idKey.replace(/\D/g, "").slice(-10),
          }),
        })
      );
    }
    if (process.env.NODE_ENV !== "production") {
      console.info(`[DISPATCH] Sent SMS OTP to ${idKey}: ${rawCode}`);
    } else {
      console.info(`[DISPATCH] Sent SMS OTP to ${idKey}`);
    }
  }

  return {
    success: true,
    channel,
    purpose: String(purpose || "default"),
    expiresAt: entry.expiresAt,
    cooldownSec: 60,
    // Exposed strictly in non-production test environment for deterministic assertions
    _testCode:
      process.env.NODE_ENV !== "production" && (process.env.NODE_ENV === "test" || process.env.TEST_MODE === "true")
        ? rawCode
        : undefined,
  };
}

export async function verifyOtpAsync(identifier, code, purpose = "default") {
  const key = storageKey(identifier, purpose);
  if (!otpStore.has(key)) {
    const remote = await redisGet(`otp:${key}`).catch(() => null);
    if (remote) {
      try {
        const parsed = typeof remote === "string" ? JSON.parse(remote) : remote;
        if (parsed && typeof parsed === "object" && parsed.hashed) {
          otpStore.set(key, parsed);
        }
      } catch {}
    }
  }
  const result = verifyOtp(identifier, code, purpose);
  if (result.success) {
    redisDel(`otp:${key}`).catch(() => {});
  }
  return result;
}

/**
 * Verifies an OTP code using constant-time comparison.
 */
export function verifyOtp(identifier, code, purpose = "default") {
  const idKey = storageKey(identifier, purpose);
  const entry = otpStore.get(idKey);
  const now = Date.now();

  if (!entry) {
    return { success: false, error: "No active verification code found or code expired." };
  }

  if (now > entry.expiresAt) {
    otpStore.delete(idKey);
    return { success: false, error: "Verification code has expired. Please request a new one." };
  }

  if (entry.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(idKey);
    return { success: false, error: "Maximum attempts exceeded. Code invalidated for security." };
  }

  entry.attempts += 1;

  // Constant-time hash verification
  const candidateHash = crypto.createHmac("sha256", entry.salt).update(String(code).trim()).digest("hex");
  const candBuf = Buffer.from(candidateHash, "hex");
  const expBuf = Buffer.from(entry.hashed, "hex");

  const isMatch = candBuf.length === expBuf.length && crypto.timingSafeEqual(candBuf, expBuf);

  if (isMatch) {
    // Single-use: immediately delete from store upon success
    otpStore.delete(idKey);
    return { success: true, verifiedAt: new Date().toISOString() };
  }

  const remaining = MAX_ATTEMPTS - entry.attempts;
  if (remaining <= 0) {
    otpStore.delete(idKey);
    return {
      success: false,
      error: "Incorrect code. Maximum attempts reached. Code invalidated.",
      destroyed: true,
      attemptsLeft: 0,
      attemptsRemaining: 0,
    };
  }

  return {
    success: false,
    error: `Incorrect code. ${remaining} attempt(s) remaining.`,
    attemptsRemaining: remaining,
    attemptsLeft: remaining,
  };
}

export function _getLastCreatedCode(identifier, purpose = "default") {
  return lastCreatedCodes.get(storageKey(identifier, purpose)) || null;
}

/**
 * Testing helper to reset store.
 */
export function _resetOtpStore() {
  otpStore.clear();
  rateLimitStore.clear();
  lastCreatedCodes.clear();
}
