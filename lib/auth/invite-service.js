import crypto from "crypto";
import { generateSecureTempPin, hashPin } from "./pin-policy.js";

const inviteStore = new Map();
const INVITE_TTL_MS = 48 * 60 * 60 * 1000; // 48 hours

/**
 * Creates a two-message invitation package for a newly created or reset staff member.
 * Per PRD v2 §5.2 and REVIEW_FIXES #3 & #4.
 */
export function createStaffInvite(staffData) {
  const { id, name, mobile, role, purpose, venueName, from, to } = staffData;
  const tempPin = generateSecureTempPin();
  const { salt, hash } = hashPin(tempPin);

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = Date.now() + INVITE_TTL_MS;

  inviteStore.set(tokenHash, {
    userId: id,
    name,
    mobile,
    role,
    salt,
    pinHash: hash,
    tempPinForAudit: undefined, // Never store plaintext temp PIN
    expiresAt,
    used: false,
    createdAt: Date.now(),
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dreamsolutions.in";
  const inviteUrl = `${siteUrl}/portal?invite=${rawToken}`;

  // Message 1: Official Access Link (NO PIN inside this message)
  const message1 = [
    `[DREAM SOLUTIONS OPS] Official Duty Pass Issued`,
    `Personnel: ${name} (${id})`,
    `Role: ${role}`,
    `Duty: ${purpose || "Surveillance Operations"}`,
    `Venue: ${venueName || "Assigned Center"}`,
    `Validity: ${from || "Immediate"} to ${to || "Completion"}`,
    ``,
    `Open your secure console:`,
    inviteUrl,
    ``,
    `Note: Your confidential PIN has been dispatched separately.`,
  ].join("\n");

  // Message 2: Confidential Temporary PIN (Dispatched separately)
  const message2 = [
    `[DREAM SOLUTIONS SECURE PIN]`,
    `Your single-use temporary access PIN is: ${tempPin}`,
    `Valid for 48 hours.`,
    `You will be required to create your personal confidential PIN upon opening your console.`,
    `Do not share this PIN with anyone.`,
  ].join("\n");

  return {
    userId: id,
    inviteToken: rawToken,
    inviteUrl,
    tempPin, // Returned to the dispatcher engine only
    message1_link: message1,
    message2_pin: message2,
    expiresAt,
  };
}

/**
 * Validates an invite token.
 */
export function validateInviteToken(rawToken) {
  if (!rawToken || typeof rawToken !== "string") {
    return { valid: false, error: "Missing or malformed invite token." };
  }

  const tokenHash = crypto.createHash("sha256").update(rawToken.trim()).digest("hex");
  const entry = inviteStore.get(tokenHash);

  if (!entry) {
    return { valid: false, error: "Invalid or nonexistent invite link." };
  }

  if (entry.used) {
    return { valid: false, error: "This invitation link has already been used." };
  }

  if (Date.now() > entry.expiresAt) {
    inviteStore.delete(tokenHash);
    return { valid: false, error: "This invitation link has expired." };
  }

  return {
    valid: true,
    user: {
      id: entry.userId,
      name: entry.name,
      mobile: entry.mobile,
      role: entry.role,
    },
    salt: entry.salt,
    pinHash: entry.pinHash,
    tokenHash,
  };
}

/**
 * Marks an invite token as consumed.
 */
export function consumeInviteToken(tokenHash) {
  const entry = inviteStore.get(tokenHash);
  if (entry) {
    entry.used = true;
  }
}

/**
 * Test helper.
 */
export function _resetInviteStore() {
  inviteStore.clear();
}
