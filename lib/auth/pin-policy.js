import crypto from "crypto";

/**
 * Validates a candidate PIN against security policies.
 * Returns { valid: boolean, errors: string[] }
 */
export function validatePin(pin, options = {}) {
  const { tempPin, history = [], phone = "", dob = "" } = options;
  const errors = [];

  const clean = String(pin || "").trim();

  // Length rule: 4 to 6 digits
  if (!/^\d{4,6}$/.test(clean)) {
    errors.push("PIN must be exactly 4 to 6 numeric digits.");
    return { valid: false, errors };
  }

  // Reject temporary PIN reuse (cryptographically or by direct string)
  if (tempPin && clean === String(tempPin).trim()) {
    errors.push("New PIN cannot be the same as your temporary PIN.");
  } else if (options.tempPinHash && options.salt && verifyPinHash(clean, options.salt, options.tempPinHash)) {
    errors.push("New PIN cannot be the same as your temporary PIN.");
  }

  // Reject repetitive digits (e.g. 1111, 2222, 999999)
  if (/^(\d)\1+$/.test(clean)) {
    errors.push("PIN cannot consist of all identical digits (e.g. 1111, 2222).");
  }

  // Reject sequential ascending / descending sequences
  const isAscending = clean.split("").every((d, i, arr) => i === 0 || Number(d) === (Number(arr[i - 1]) + 1) % 10);
  const isDescending = clean.split("").every((d, i, arr) => i === 0 || Number(d) === (Number(arr[i - 1]) - 1 + 10) % 10);
  if (isAscending || isDescending) {
    errors.push("PIN cannot be a sequential series (e.g. 5678, 8765, 567890).");
  }

  // Reject common patterns
  const forbiddenPatterns = ["1234", "4321", "1111", "0000", "2580", "1212", "1313", "123456", "654321"];
  if (forbiddenPatterns.includes(clean)) {
    errors.push("PIN is too common or predictable.");
  }

  // Reject matching last 4 digits of phone
  if (phone) {
    const cleanPhone = String(phone).replace(/\D/g, "");
    if (cleanPhone.length >= 4) {
      const tail4 = cleanPhone.slice(-4);
      if (clean === tail4 || clean.endsWith(tail4)) {
        errors.push("PIN cannot match the last digits of your phone number.");
      }
    }
  }

  // Reject birth year if DOB provided (YYYY)
  if (dob) {
    const yearMatch = String(dob).match(/\b(19\d\d|20\d\d)\b/);
    if (yearMatch && clean === yearMatch[0]) {
      errors.push("PIN cannot be your birth year.");
    }
  }

  // History check: cannot match any of the last 3 historical PIN hashes
  if (history && history.length > 0) {
    for (const h of history.slice(0, 3)) {
      if (h.salt && h.hash && verifyPinHash(clean, h.salt, h.hash)) {
        errors.push("PIN cannot be one of your last 3 previously used PINs.");
        break;
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Generates a cryptographically secure random temporary PIN (6 digits).
 */
export function generateSecureTempPin() {
  if (crypto && typeof crypto.randomBytes === "function") {
    const buf = crypto.randomBytes(4);
    const num = (buf.readUInt32BE(0) % 900000) + 100000;
    return String(num);
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

/**
 * Generates a CSPRNG salt.
 */
export function generateSalt(bytes = 16) {
  if (crypto && typeof crypto.randomBytes === "function") {
    return crypto.randomBytes(bytes).toString("hex");
  }
  return Math.random().toString(36).substring(2, 18);
}

/**
 * Hashes a PIN with a unique salt using scrypt (Node.js native).
 */
export function hashPin(pin, salt) {
  const s = salt || generateSalt();
  if (!crypto || typeof crypto.scryptSync !== "function") {
    return {
      salt: s,
      hash: "browser-stub-" + String(pin).trim(),
    };
  }
  const key = crypto.scryptSync(String(pin).trim(), s, 32);
  return {
    salt: s,
    hash: key.toString("hex"),
  };
}

/**
 * Verifies a PIN against a salt and hash in constant time.
 */
export function verifyPinHash(pin, salt, expectedHash) {
  try {
    if (!crypto || typeof crypto.scryptSync !== "function") return false;
    const key = crypto.scryptSync(String(pin).trim(), salt, 32);
    const expected = Buffer.from(expectedHash, "hex");
    if (key.length !== expected.length) return false;
    if (typeof crypto.timingSafeEqual === "function") {
      return crypto.timingSafeEqual(key, expected);
    }
    return key.toString("hex") === expectedHash;
  } catch {
    return false;
  }
}
