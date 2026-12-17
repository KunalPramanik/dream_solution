import crypto from "crypto";

const COMMON_WEAK_PINS = new Set([
  "0000", "1111", "2222", "3333", "4444", "5555", "6666", "7777", "8888", "9999",
  "1234", "4321", "1212", "1313", "1004", "2000", "2580", "0852", "1122", "6969",
  "1990", "1991", "1992", "1993", "1994", "1995", "1996", "1997", "1998", "1999",
  "2001", "2002", "2003", "2004", "2005", "2020", "2021", "2022", "2023", "2024",
  "2025", "2026", "000000", "111111", "222222", "333333", "444444", "555555",
  "666666", "777777", "888888", "999999", "123456", "654321", "123123", "112233",
  "102030", "121212", "147258", "159753", "258025", "789456", "456789", "012345",
  "543210", "123321", "101010", "000111", "111000", "987654", "456123", "741852",
  "852963", "963852", "321654", "12345678", "87654321", "00000000", "11111111",
  "12341234", "11223344", "01234567", "76543210", "1980", "1985", "1988", "1989",
  "2468", "1357", "0007", "0786", "7777", "1230", "1010", "2020", "3030", "4040",
  "5050", "6060", "7070", "8080", "9090"
]);

function getPinPepper() {
  return process.env.PIN_PEPPER || process.env.PASSWORD_PEPPER || "";
}

/**
 * Validates a candidate PIN against security policies.
 * Returns { valid: boolean, errors: string[] }
 */
export function validatePin(pin, options = {}) {
  const { tempPin, history = [], phone = "", dob = "", isOwner = false } = options;
  const errors = [];

  const clean = String(pin || "").trim();

  // Owner PIN: 6 to 8 digits (SECURITY.md §2); Staff PIN: 4 to 8 digits
  const minLen = isOwner ? 6 : 4;
  const maxLen = 8;
  const lenRegex = isOwner ? /^\d{6,8}$/ : /^\d{4,8}$/;
  if (!lenRegex.test(clean)) {
    errors.push(`PIN must be ${minLen} to ${maxLen} numeric digits.`);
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
  if (COMMON_WEAK_PINS.has(clean)) {
    errors.push("PIN is too common or predictable.");
  }

  // Reject digits taken from the user's phone number
  if (phone) {
    const cleanPhone = String(phone).replace(/\D/g, "");
    if (cleanPhone.length >= 4) {
      const tail4 = cleanPhone.slice(-4);
      if (clean === tail4 || clean.endsWith(tail4) || cleanPhone.includes(clean)) {
        errors.push("PIN cannot match digits from your phone number.");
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
 * Generates a cryptographically secure uniform random temporary PIN (6 digits, no modulo bias).
 */
export function generateSecureTempPin() {
  if (crypto && typeof crypto.randomInt === "function") {
    return String(crypto.randomInt(100000, 1000000));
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
 * Hashes a PIN with a unique salt and server-side pepper using scrypt (Node.js native).
 */
export function hashPin(pin, salt) {
  const s = salt || generateSalt();
  if (!crypto || typeof crypto.scryptSync !== "function") {
    return {
      salt: s,
      hash: "browser-stub-" + String(pin).trim(),
    };
  }
  const key = crypto.scryptSync(String(pin).trim() + getPinPepper(), s, 32, { N: 16384, r: 8, p: 1 });
  return {
    salt: s,
    hash: key.toString("hex"),
  };
}

/**
 * Verifies a PIN against a salt and hash in constant time (with server-side pepper).
 */
export function verifyPinHash(pin, salt, expectedHash) {
  try {
    if (!crypto || typeof crypto.scryptSync !== "function") return false;
    const key = crypto.scryptSync(String(pin).trim() + getPinPepper(), salt, 32, { N: 16384, r: 8, p: 1 });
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
