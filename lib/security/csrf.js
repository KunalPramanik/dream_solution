/**
 * CSRF Protection & Secure Cookie Helpers
 * Satisfies Sprint 2 Task 8: Strict CSRF verification, SameSite=Strict cookies.
 */

import crypto from "crypto";

export function generateCsrfToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function verifyCsrfToken(submittedToken, sessionToken) {
  if (!submittedToken || !sessionToken) return false;
  const subBuf = Buffer.from(String(submittedToken));
  const sesBuf = Buffer.from(String(sessionToken));
  if (subBuf.length !== sesBuf.length) return false;
  return crypto.timingSafeEqual(subBuf, sesBuf);
}

export function formatSecureCookie(name, value, maxAgeSec = 86400) {
  const isProduction = process.env.NODE_ENV === "production";
  const parts = [
    `${name}=${value}`,
    `Path=/`,
    `Max-Age=${maxAgeSec}`,
    `HttpOnly`,
    `SameSite=Strict`,
  ];
  if (isProduction) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export default {
  generateCsrfToken,
  verifyCsrfToken,
  formatSecureCookie,
};
