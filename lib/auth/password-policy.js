import crypto from "crypto";
import { env } from "../config/env.js";

const PEPPER = env.PASSWORD_PEPPER;

const COMMON_PASSWORDS = new Set([
  "password1234",
  "password12345",
  "admin123456",
  "dream12345678",
  "welcome12345",
  "surveillance1",
  "cctv12345678",
  "123456789012",
  "qwertyuiop12",
  "changeme1234",
  "letmein12345",
  "owner12345678",
]);

/**
 * Validates a password against 06 §5.5 security rules:
 * - Minimum 12 characters
 * - Reject common / predictable passwords
 * - Must not contain email prefix or user name
 * - Must differ from temporary password and last 5 historical passwords
 */
export function validatePassword(password, options = {}) {
  const { identifier = "", name = "", tempPassword = "", history = [] } = options;
  const errors = [];
  const pwd = String(password || "").trim();

  // 1. Length rule: Minimum 12 characters per 06 §5.5
  if (pwd.length < 12) {
    errors.push("Password must be at least 12 characters in length.");
  }

  // 2. Character diversity checks
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasDigit = /[0-9]/.test(pwd);
  const hasSpecial = /[^A-Za-z0-9]/.test(pwd);

  let typesCount = 0;
  if (hasUpper) typesCount++;
  if (hasLower) typesCount++;
  if (hasDigit) typesCount++;
  if (hasSpecial) typesCount++;

  if (typesCount < 3) {
    errors.push("Password must contain at least 3 of: uppercase, lowercase, numbers, and symbols.");
  }

  // 3. Reject common passwords
  if (COMMON_PASSWORDS.has(pwd.toLowerCase())) {
    errors.push("Password is too common or easily guessable.");
  }

  // 4. Must not contain email prefix or user name
  if (identifier && identifier.includes("@")) {
    const prefix = identifier.split("@")[0].toLowerCase();
    if (prefix.length >= 4 && pwd.toLowerCase().includes(prefix)) {
      errors.push("Password must not contain your email address prefix.");
    }
  }

  if (name) {
    const parts = name
      .toLowerCase()
      .split(/\s+/)
      .filter((p) => p.length >= 4);
    for (const part of parts) {
      if (pwd.toLowerCase().includes(part)) {
        errors.push("Password must not contain parts of your name.");
        break;
      }
    }
  }

  // 5. Must differ from temporary password
  if (tempPassword && pwd === String(tempPassword).trim()) {
    errors.push("New password cannot be the same as your temporary password.");
  }

  // 6. Must differ from last 5 passwords
  if (history && history.length > 0) {
    for (const h of history.slice(0, 5)) {
      if (h.salt && h.hash && verifyPassword(pwd, h.salt, h.hash)) {
        errors.push("Password cannot match any of your last 5 previously used passwords.");
        break;
      }
    }
  }

  // Strength score 0 to 4
  let score = 0;
  if (pwd.length >= 12) score++;
  if (pwd.length >= 16) score++;
  if (typesCount >= 3) score++;
  if (typesCount === 4 && pwd.length >= 14) score++;

  return {
    valid: errors.length === 0,
    score: Math.min(score, 4),
    rules: {
      minLength: pwd.length >= 12,
      hasUpper,
      hasLower,
      hasDigit,
      hasSpecial,
    },
    errors,
  };
}

/**
 * Generates a CSPRNG salt.
 */
export function generateSalt(bytes = 16) {
  return crypto.randomBytes(bytes).toString("hex");
}

/**
 * Hashes a password with salt and pepper using scrypt (Node native, secure against GPU brute-force).
 */
export function hashPassword(password, salt) {
  const s = salt || generateSalt();
  const key = crypto.scryptSync(String(password).trim() + PEPPER, s, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return {
    salt: s,
    hash: key.toString("hex"),
  };
}

/**
 * Constant-time verification of password hash to prevent timing attacks.
 */
export function verifyPassword(password, salt, expectedHash) {
  if (!password || !salt || !expectedHash) return false;
  try {
    const candidate = crypto.scryptSync(String(password).trim() + PEPPER, salt, 64, {
      N: 16384,
      r: 8,
      p: 1,
    });
    const candidateBuf = Buffer.from(candidate.toString("hex"), "hex");
    const expectedBuf = Buffer.from(expectedHash, "hex");
    if (candidateBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(candidateBuf, expectedBuf);
  } catch {
    return false;
  }
}

/**
 * Generates a cryptographically secure random 16-character temporary password.
 */
export function generateSecureTempPassword() {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const digits = "23456789";
  const special = "!@#$%^&*";
  const all = upper + lower + digits + special;

  const bytes = crypto.randomBytes(16);
  let res = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    special[bytes[3] % special.length],
  ];

  for (let i = 4; i < 16; i++) {
    res.push(all[bytes[i] % all.length]);
  }

  // Shuffle
  return res.sort(() => crypto.randomBytes(1)[0] - 128).join("");
}
