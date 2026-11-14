import crypto from "crypto";

const QR_SIGNING_SECRET = process.env.PASS_SIGNING_SECRET || "dream_solutions_qr_secret_key_prod_2026";

/**
 * Creates a signed QR payload for observer/authority duty passes
 */
export function generateSignedPassPayload(passData) {
  const { passId, empId, name, role, jurisdiction, validUntil } = passData;

  const payload = {
    passId,
    empId,
    name,
    role,
    jurisdiction,
    validUntil,
    issuedAt: new Date().toISOString(),
  };

  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", QR_SIGNING_SECRET)
    .update(payloadBase64)
    .digest("base64url");

  const signedToken = `${payloadBase64}.${signature}`;

  return {
    signedToken,
    verifyUrl: `https://dreamsolutions.in/verify/id?token=${signedToken}`,
    payload,
  };
}

/**
 * Verifies a signed QR token and checks for expiration
 */
export function verifySignedPassToken(signedToken) {
  if (!signedToken || typeof signedToken !== "string") {
    return { valid: false, reason: "Missing token" };
  }

  const parts = signedToken.split(".");
  if (parts.length !== 2) {
    return { valid: false, reason: "Malformed token structure" };
  }

  const [payloadBase64, signature] = parts;
  const expectedSignature = crypto
    .createHmac("sha256", QR_SIGNING_SECRET)
    .update(payloadBase64)
    .digest("base64url");

  const bufA = Buffer.from(signature);
  const bufB = Buffer.from(expectedSignature);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return { valid: false, reason: "Invalid cryptographic signature (tampered pass)" };
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadBase64, "base64url").toString("utf-8"));
    const now = new Date();
    const expiry = new Date(payload.validUntil);

    if (now > expiry) {
      return { valid: false, expired: true, reason: `Pass expired on ${expiry.toISOString()}`, payload };
    }

    return { valid: true, expired: false, payload };
  } catch (err) {
    return { valid: false, reason: "Corrupted token payload" };
  }
}
