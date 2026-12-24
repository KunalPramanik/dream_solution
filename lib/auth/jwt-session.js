import crypto from "crypto";
import { env } from "../config/env.js";
import { redisSet, redisGet } from "../cache/redis-store.js";

const JWT_SECRET = env.AUTH_SECRET;
const ACCESS_TTL_SEC = 15 * 60; // 15 minutes
const REFRESH_TTL_SEC = 30 * 24 * 60 * 60; // 30 days

// Active sessions, refresh tokens and consumed tokens (global singleton for Next.js multi-bundle persistence)
const globalForAuth = globalThis;
if (!globalForAuth.__dsSessionStore) globalForAuth.__dsSessionStore = new Map();
if (!globalForAuth.__dsRefreshTokens) globalForAuth.__dsRefreshTokens = new Map();
if (!globalForAuth.__dsConsumedTokens) globalForAuth.__dsConsumedTokens = new Map();

const sessionStore = globalForAuth.__dsSessionStore;
const refreshTokens = globalForAuth.__dsRefreshTokens;
const consumedTokens = globalForAuth.__dsConsumedTokens;

/**
 * Creates a base64url encoded string.
 */
function base64url(str) {
  return Buffer.from(str).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

/**
 * Decodes a base64url string.
 */
function base64urlDecode(str) {
  let b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  return Buffer.from(b64, "base64").toString("utf8");
}

/**
 * Signs a payload to create a signed JWT token.
 * Every token carries an explicit `typ` claim so tokens issued for narrow flows
 * (password change, 2FA challenge) can never be used as full API access tokens.
 */
export function signToken(payload, expiresInSec = ACCESS_TTL_SEC, tokenType = "access") {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const body = {
    ...payload,
    typ: tokenType,
    iat: now,
    exp: now + expiresInSec,
  };

  const encHeader = base64url(JSON.stringify(header));
  const encBody = base64url(JSON.stringify(body));
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${encHeader}.${encBody}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${encHeader}.${encBody}.${signature}`;
}

/**
 * Verifies a signed JWT token in constant time.
 */
export function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [encHeader, encBody, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${encHeader}.${encBody}`)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64urlDecode(encBody));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return null; // Expired
    }
    return payload;
  } catch {
    return null;
  }
}

/**
 * Creates an authenticated session pair (Access Token + Refresh Token) with device binding.
 */
export function createSession(user, deviceId = "default_device", userAgent = "") {
  const sessionId = crypto.randomUUID();
  const payload = {
    sub: user.id,
    name: user.name,
    role: user.role,
    accountState: user.accountState,
    jurisdiction: user.jurisdiction || { district: null, block: null },
    sessionId,
    deviceId,
  };

  const accessToken = signToken(payload, ACCESS_TTL_SEC, "access");
  const refreshToken = crypto.randomBytes(32).toString("hex");

  const now = Date.now();
  sessionStore.set(sessionId, {
    sessionId,
    userId: user.id,
    role: user.role,
    accountState: user.accountState,
    deviceId,
    userAgent,
    createdAt: now,
    lastActive: now,
    revoked: false,
  });

  refreshTokens.set(refreshToken, {
    sessionId,
    userId: user.id,
    deviceId,
    expiresAt: now + REFRESH_TTL_SEC * 1000,
  });

  return {
    accessToken,
    refreshToken,
    expiresIn: ACCESS_TTL_SEC,
    user: {
      id: user.id,
      name: user.name,
      role: user.role,
      accountState: user.accountState,
      jurisdiction: user.jurisdiction,
    },
  };
}

/**
 * Rotates a refresh token with automatic reuse detection (Task 3).
 * If an already-consumed token is presented again, revokes the entire session family.
 */
export function rotateRefreshToken(token, newDeviceId) {
  // Replay Attack Detection: If token is in consumedTokens, compromise detected
  if (consumedTokens.has(token)) {
    const consumed = consumedTokens.get(token);
    revokeSession(consumed.sessionId);
    return {
      success: false,
      error: "Refresh token reuse detected. Entire session family revoked for security.",
      reuseDetected: true,
    };
  }

  const record = refreshTokens.get(token);
  if (!record) {
    return { success: false, error: "Invalid or expired refresh token." };
  }

  if (Date.now() > record.expiresAt) {
    refreshTokens.delete(token);
    return { success: false, error: "Refresh token has expired." };
  }

  const session = sessionStore.get(record.sessionId);
  if (!session || session.revoked) {
    return { success: false, error: "Session has been revoked." };
  }

  // Device binding check
  if (session.deviceId && newDeviceId && session.deviceId !== newDeviceId) {
    session.revoked = true;
    return { success: false, error: "Device binding mismatch. Re-authentication required." };
  }

  // Token reuse detection: invalidate old refresh token and mark as consumed
  refreshTokens.delete(token);
  consumedTokens.set(token, {
    sessionId: session.sessionId,
    userId: session.userId,
    consumedAt: Date.now(),
  });

  const newPayload = {
    sub: session.userId,
    role: session.role,
    accountState: session.accountState,
    sessionId: session.sessionId,
    deviceId: session.deviceId,
  };

  const newAccessToken = signToken(newPayload, ACCESS_TTL_SEC, "access");
  const newRefreshToken = crypto.randomBytes(32).toString("hex");

  refreshTokens.set(newRefreshToken, {
    sessionId: session.sessionId,
    userId: session.userId,
    deviceId: session.deviceId,
    expiresAt: Date.now() + REFRESH_TTL_SEC * 1000,
  });

  return {
    success: true,
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

/**
 * Revokes a session by ID.
 */
export function revokeSession(sessionId) {
  const session = sessionStore.get(sessionId);
  if (session) {
    session.revoked = true;
  }
  if (sessionId) {
    // Best-effort sync to Redis for multi-instance revocation propagation
    redisSet(`revoked_sid:${sessionId}`, "1", 30 * 24 * 60 * 60).catch(() => {});
  }
}

/**
 * Checks whether a session ID has been explicitly revoked.
 */
export function isSessionRevoked(sessionId) {
  if (!sessionId) return false;
  const session = sessionStore.get(sessionId);
  return Boolean(session && session.revoked);
}

/**
 * Checks both local sessionStore and Redis revocation store (if REDIS_URL is configured).
 */
export async function isSessionRevokedAsync(sessionId) {
  if (!sessionId) return false;
  if (isSessionRevoked(sessionId)) return true;
  if (process.env.REDIS_URL && process.env.REDIS_URL.startsWith("redis")) {
    const flag = await redisGet(`revoked_sid:${sessionId}`);
    return flag === "1";
  }
  return false;
}

/**
 * Lists active device sessions for a user.
 */
export function listUserSessions(userId) {
  const list = [];
  for (const s of sessionStore.values()) {
    if (s.userId === userId && !s.revoked) {
      list.push({ ...s });
    }
  }
  return list;
}

/**
 * Revokes a specific device session for a user.
 */
export function revokeDeviceSession(userId, deviceId) {
  let count = 0;
  for (const s of sessionStore.values()) {
    if (s.userId === userId && s.deviceId === deviceId && !s.revoked) {
      s.revoked = true;
      count++;
    }
  }
  return count > 0;
}

/**
 * Revokes all sessions for a user.
 */
export function revokeAllUserSessions(userId) {
  for (const s of sessionStore.values()) {
    if (s.userId === userId) {
      s.revoked = true;
    }
  }
}

export function _resetSessionStore() {
  sessionStore.clear();
  refreshTokens.clear();
  consumedTokens.clear();
}
