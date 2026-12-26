import crypto from "node:crypto";
import { readDB, writeDB, logAudit } from "../server.js";
import { encryptField, decryptField, computeBlindIndex } from "../security/field-crypto.js";
import { validatePassword, hashPassword, verifyPassword } from "../auth/password-policy.js";
import { validatePin, hashPin, verifyPinHash, generateSecureTempPin } from "../auth/pin-policy.js";
import { createOtp, verifyOtp } from "../auth/otp-service.js";

/** Current rental terms & privacy notice version accepted during tenant onboarding. */
export const CURRENT_TENANT_TERMS_VERSION = process.env.TENANT_TERMS_VERSION || "1.0";
const TENANT_OTP_PURPOSE = "tenant_email_verify";
const TENANT_OTP_VALIDITY_MS = 15 * 60 * 1000;

/**
 * Proposed Permissions Matrix mapped to real modules (TENANTS.md §11 & Owner Q11).
 * Tenants NEVER receive OWNER_ONLY_MODULES.
 */
export const TENANT_MODULES = Object.freeze([
  "tenant:bookings",
  "tenant:customers",
  "tenant:inventory",
  "tenant:schedule",
  "tenant:reports",
  "tenant:users",
]);

export const OWNER_ONLY_MODULES = Object.freeze([
  "owner:expenses",
  "owner:finances",
  "owner:tenants",
  "owner:plans",
  "owner:settings",
  "owner:users",
  "owner:audit_log",
]);

export const TenantState = Object.freeze({
  PENDING_PAYMENT: "PENDING_PAYMENT",
  ACTIVE: "ACTIVE",
  PAST_DUE: "PAST_DUE",
  SUSPENDED: "SUSPENDED",
  TERMINATED: "TERMINATED",
});

// Owner Q8 & Q9: Break-glass and fee waiver built disabled by default
export const BREAK_GLASS_ENABLED = false;
export const FEE_WAIVER_ENABLED = false;

const SAFE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const FORBIDDEN_GOV_ID_FIELDS = ["aadhaar", "aadhar", "pan", "panNumber", "voterId", "passport"];

function getRenewalConfig(db) {
  return {
    reminderDaysBefore: Number(db.settings?.tenantReminderDaysBefore ?? 7),
    gracePeriodDays: Number(db.settings?.tenantGracePeriodDays ?? 5),
    retentionDays: Number(db.settings?.tenantRetentionDays ?? 30),
  };
}

function generateSafeAccountId(length = 10) {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += SAFE_ALPHABET[crypto.randomInt(0, SAFE_ALPHABET.length)];
  }
  return out;
}

function generateTempPassword(length = 18) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[crypto.randomInt(0, chars.length)];
  }
  return out;
}

function getStore(db) {
  db.rentalPlans = db.rentalPlans || [];
  db.tenants = db.tenants || [];
  db.tenantSubUsers = db.tenantSubUsers || [];
  db.tenantInvoices = db.tenantInvoices || [];
  db.tenantOperations = db.tenantOperations || [];
  db.delegates = db.delegates || [];
  db.tenantSupportGrants = db.tenantSupportGrants || [];
  db.tenantAuditLogs = db.tenantAuditLogs || [];
  return db;
}

export function createRentalPlan({
  actorUser,
  name,
  period = "MONTHLY",
  pricePaise,
  userLimit,
  cameraLimit,
  storageMbLimit,
}) {
  if (!name || !["MONTHLY", "QUARTERLY", "YEARLY"].includes(period)) {
    const err = new Error("Plan name and valid period (MONTHLY, QUARTERLY, YEARLY) are required.");
    err.status = 400;
    throw err;
  }
  if (
    !Number.isInteger(pricePaise) ||
    pricePaise <= 0 ||
    !Number.isInteger(userLimit) ||
    userLimit <= 0 ||
    !Number.isInteger(cameraLimit) ||
    cameraLimit <= 0
  ) {
    const err = new Error("Plan pricePaise, userLimit, and cameraLimit must be positive integers.");
    err.status = 400;
    throw err;
  }
  const db = getStore(readDB());
  const plan = {
    id: crypto.randomUUID(),
    name: String(name).trim(),
    period,
    pricePaise,
    userLimit,
    cameraLimit,
    storageMbLimit: Number.isInteger(storageMbLimit) && storageMbLimit > 0 ? storageMbLimit : 1024,
    active: true,
    createdAt: new Date().toISOString(),
  };
  db.rentalPlans.push(plan);
  logAudit(db, {
    userId: actorUser?.id || "OWNER",
    userName: actorUser?.name || "Owner",
    action: "rental_plan_created",
    targetId: plan.id,
    details: `${plan.name} (${plan.period})`,
  });
  writeDB(db);
  return plan;
}

export function listRentalPlans() {
  const db = getStore(readDB());
  return db.rentalPlans;
}

/**
 * Owner creates a tenant account (TENANTS.md §2).
 * Returns Account ID and temporary password ONCE; rejects government ID fields.
 */
export function createTenantAccount({ actorUser, profile }) {
  for (const forbidden of FORBIDDEN_GOV_ID_FIELDS) {
    if (profile && profile[forbidden]) {
      const err = new Error(`Government ID field "${forbidden}" must not be collected or stored (TENANTS.md §2).`);
      err.status = 400;
      throw err;
    }
  }
  const required = [
    "personName",
    "organisation",
    "businessType",
    "billingAddress",
    "billingState",
    "phone",
    "email",
    "authorisedPerson",
    "planId",
  ];
  for (const field of required) {
    if (!profile?.[field]) {
      const err = new Error(`Missing required tenant field: ${field}`);
      err.status = 400;
      throw err;
    }
  }

  const db = getStore(readDB());
  const plan = db.rentalPlans.find((p) => p.id === profile.planId && p.active);
  if (!plan) {
    const err = new Error("Selected rental plan not found or inactive.");
    err.status = 404;
    throw err;
  }

  const accountId = generateSafeAccountId(10);
  const temporaryPassword = generateTempPassword(18);
  const { salt: tempSalt, hash: tempHash } = hashPassword(temporaryPassword);
  const tenantId = crypto.randomUUID();
  const envelopeKey = crypto.randomBytes(32).toString("hex");
  const startDate = profile.startDate ? new Date(profile.startDate) : new Date();
  const days = plan.period === "YEARLY" ? 365 : plan.period === "QUARTERLY" ? 90 : 30;
  const expiresAt = new Date(startDate.getTime() + days * 86400000);

  const tenant = {
    id: tenantId,
    accountId,
    personNameEnc: encryptField(profile.personName),
    organisation: String(profile.organisation).trim(),
    businessType: String(profile.businessType).trim(),
    gstinEnc: profile.gstin ? encryptField(profile.gstin) : null,
    billingAddressEnc: encryptField(profile.billingAddress),
    billingState: String(profile.billingState).trim(),
    phoneEnc: encryptField(profile.phone),
    phoneBlindIndex: computeBlindIndex(profile.phone),
    emailEnc: encryptField(profile.email),
    emailBlindIndex: computeBlindIndex(profile.email),
    authorisedPersonEnc: encryptField(profile.authorisedPerson),
    planId: plan.id,
    accountState: TenantState.PENDING_PAYMENT,
    onboardingStep: 1,
    tempPasswordHash: tempHash,
    tempPasswordSalt: tempSalt,
    tempPasswordExpiresAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    tempPasswordUsed: false,
    passwordHash: null,
    passwordSalt: null,
    pinHash: null,
    pinSalt: null,
    emailVerified: false,
    emailOtpVerifiedAt: null,
    termsVersion: null,
    termsAcceptedAt: null,
    termsAcceptedIp: null,
    envelopeKeyEnc: encryptField(envelopeKey),
    startDate: startDate.toISOString(),
    expiresAt: expiresAt.toISOString(),
    failedAttempts: 0,
    lockoutUntil: 0,
    createdAt: new Date().toISOString(),
  };

  db.tenants.push(tenant);
  logAudit(db, {
    userId: actorUser?.id || "OWNER",
    userName: actorUser?.name || "Owner",
    action: "tenant_account_created",
    targetId: tenant.id,
    details: `AccountId=${accountId}, Plan=${plan.name}`,
  });
  writeDB(db);

  // Return one-time temporaryPassword cleanly without storing plaintext
  return {
    tenant: {
      id: tenant.id,
      accountId: tenant.accountId,
      organisation: tenant.organisation,
      planId: tenant.planId,
      accountState: tenant.accountState,
      expiresAt: tenant.expiresAt,
    },
    oneTimeCredentials: {
      accountId,
      temporaryPassword,
      expiresAt: tenant.tempPasswordExpiresAt,
    },
  };
}

/**
 * Sends an email OTP for tenant onboarding step 4. The OTP is stored server-side
 * under a dedicated purpose namespace and bound to the tenant's encrypted email.
 */
export async function requestTenantOnboardingOtp({ accountId }) {
  const db = getStore(readDB());
  const tenant = db.tenants.find((t) => t.accountId === accountId);
  if (!tenant) {
    const err = new Error("Invalid Account ID or credentials.");
    err.status = 401;
    throw err;
  }
  if (tenant.onboardingStep !== 4) {
    const err = new Error("Email verification is not available at this onboarding step.");
    err.status = 409;
    throw err;
  }
  if (tenant.emailVerified) {
    return { alreadyVerified: true };
  }
  const email = decryptField(tenant.emailEnc);
  if (!email) {
    const err = new Error("Tenant email is not available.");
    err.status = 400;
    throw err;
  }
  const otpRes = await createOtp(email, "email", TENANT_OTP_PURPOSE);
  if (!otpRes.success) {
    const err = new Error(otpRes.error || "Unable to send verification code.");
    err.status = 429;
    throw err;
  }
  return {
    sent: true,
    expiresAt: otpRes.expiresAt,
    cooldownSec: otpRes.cooldownSec,
    _testCode: otpRes._testCode,
  };
}

/**
 * Verifies the onboarding email OTP server-side and records the verification timestamp.
 * Clients cannot assert emailOtpVerified themselves.
 */
export function verifyTenantOnboardingOtp({ accountId, code }) {
  const db = getStore(readDB());
  const tenant = db.tenants.find((t) => t.accountId === accountId);
  if (!tenant) {
    const err = new Error("Invalid Account ID or credentials.");
    err.status = 401;
    throw err;
  }
  if (tenant.onboardingStep !== 4) {
    const err = new Error("Email verification is not available at this onboarding step.");
    err.status = 409;
    throw err;
  }
  const email = decryptField(tenant.emailEnc);
  const verifyRes = verifyOtp(email, code, TENANT_OTP_PURPOSE);
  if (!verifyRes.success) {
    const err = new Error(verifyRes.error || "Invalid verification code.");
    err.status = 422;
    throw err;
  }
  tenant.emailVerified = true;
  tenant.emailOtpVerifiedAt = new Date().toISOString();
  writeDB(db);
  return { verified: true, step: tenant.onboardingStep };
}

/**
 * Tenant Admin first-login steps 1-5 (TENANTS.md §4).
 * Account remains PENDING_PAYMENT until gateway webhook confirms rent payment.
 */
export function advanceTenantOnboarding({
  accountId,
  temporaryPassword,
  newPassword,
  newPin,
  acceptTerms,
  termsVersion,
  clientIp,
}) {
  const db = getStore(readDB());
  const tenant = db.tenants.find((t) => t.accountId === accountId);
  if (!tenant) {
    const err = new Error("Invalid Account ID or credentials.");
    err.status = 401;
    throw err;
  }

  if (tenant.lockoutUntil && Date.now() < tenant.lockoutUntil) {
    const err = new Error("Account temporarily locked due to repeated failed attempts.");
    err.status = 423;
    throw err;
  }

  if (tenant.onboardingStep === 1) {
    if (tenant.tempPasswordUsed) {
      const err = new Error("Temporary password has already been used.");
      err.status = 401;
      throw err;
    }
    if (new Date(tenant.tempPasswordExpiresAt).getTime() < Date.now()) {
      const err = new Error("Temporary password has expired.");
      err.status = 401;
      throw err;
    }
    const ok = verifyPassword(temporaryPassword || "", tenant.tempPasswordSalt, tenant.tempPasswordHash);
    if (!ok) {
      tenant.failedAttempts = (tenant.failedAttempts || 0) + 1;
      if (tenant.failedAttempts >= 5) {
        tenant.lockoutUntil = Date.now() + 15 * 60 * 1000;
      }
      writeDB(db);
      const err = new Error("Invalid Account ID or credentials.");
      err.status = 401;
      throw err;
    }
    tenant.failedAttempts = 0;
    tenant.tempPasswordUsed = true;
    tenant.onboardingStep = 2;
    writeDB(db);
    return { step: 2, accountState: tenant.accountState };
  }

  if (tenant.onboardingStep === 2) {
    const pwCheck = validatePassword(newPassword, { minLength: 12 });
    if (!pwCheck.valid) {
      const err = new Error(pwCheck.errors.join(" "));
      err.status = 400;
      throw err;
    }
    const { salt, hash } = hashPassword(newPassword);
    tenant.passwordSalt = salt;
    tenant.passwordHash = hash;
    tenant.onboardingStep = 3;
    writeDB(db);
    return { step: 3, accountState: tenant.accountState };
  }

  if (tenant.onboardingStep === 3) {
    const phone = decryptField(tenant.phoneEnc);
    const pinCheck = validatePin(newPin, { isOwner: true, phone });
    if (!pinCheck.valid) {
      const err = new Error(pinCheck.errors.join(" "));
      err.status = 400;
      throw err;
    }
    const { salt, hash } = hashPin(newPin);
    tenant.pinSalt = salt;
    tenant.pinHash = hash;
    tenant.onboardingStep = 4;
    writeDB(db);
    return { step: 4, accountState: tenant.accountState };
  }

  if (tenant.onboardingStep === 4) {
    const verifiedAt = tenant.emailOtpVerifiedAt ? new Date(tenant.emailOtpVerifiedAt).getTime() : 0;
    const freshnessOk = Number.isFinite(verifiedAt) && Date.now() - verifiedAt <= TENANT_OTP_VALIDITY_MS;
    if (!tenant.emailVerified || !freshnessOk) {
      const err = new Error("Email OTP verification is required before continuing.");
      err.status = 400;
      throw err;
    }
    tenant.onboardingStep = 5;
    writeDB(db);
    return { step: 5, accountState: tenant.accountState };
  }

  if (tenant.onboardingStep === 5) {
    if (!acceptTerms || typeof acceptTerms !== "boolean") {
      const err = new Error("Rental terms and privacy notice acceptance is required.");
      err.status = 400;
      throw err;
    }
    if (String(termsVersion || "") !== CURRENT_TENANT_TERMS_VERSION) {
      const err = new Error(`Unsupported terms version. Current version is ${CURRENT_TENANT_TERMS_VERSION}.`);
      err.status = 400;
      throw err;
    }
    tenant.termsVersion = CURRENT_TENANT_TERMS_VERSION;
    tenant.termsAcceptedAt = new Date().toISOString();
    tenant.termsAcceptedIp = clientIp || "127.0.0.1";
    tenant.onboardingStep = 6; // Payment gate
    writeDB(db);
    return { step: 6, accountState: tenant.accountState, paymentRequired: true };
  }

  return { step: tenant.onboardingStep, accountState: tenant.accountState };
}

/**
 * Webhook-only activation of a tenant after real rent payment (TENANTS.md §4-5).
 */
export function activateTenantFromWebhook({ tenantId, gatewayRef, paidPaise }) {
  const db = getStore(readDB());
  const tenant = db.tenants.find((t) => t.id === tenantId);
  if (!tenant) {
    const err = new Error("Tenant not found.");
    err.status = 404;
    throw err;
  }
  const plan = db.rentalPlans.find((p) => p.id === tenant.planId);
  if (!plan || paidPaise < plan.pricePaise) {
    const err = new Error("Paid amount does not cover tenant rental plan price.");
    err.status = 422;
    throw err;
  }
  const seq = (db.tenantInvoices.length || 0) + 1;
  const invoiceNumber = `TN-${new Date().getFullYear()}-${String(seq).padStart(5, "0")}`;
  const basePaise = Math.round(paidPaise / 1.18);
  const gstPaise = paidPaise - basePaise;
  db.tenantInvoices.push({
    id: crypto.randomUUID(),
    invoiceNumber,
    tenantId,
    amountPaise: basePaise,
    gstPaise,
    totalPaise: paidPaise,
    status: "PAID",
    gatewayRef,
    paidAt: new Date().toISOString(),
  });

  tenant.accountState = TenantState.ACTIVE;
  const days = plan.period === "YEARLY" ? 365 : plan.period === "QUARTERLY" ? 90 : 30;
  tenant.expiresAt = new Date(Date.now() + days * 86400000).toISOString();
  db.tenantAuditLogs.push({
    id: crypto.randomUUID(),
    tenantId,
    action: "tenant_activated_by_webhook",
    details: `Invoice=${invoiceNumber}, GatewayRef=${gatewayRef}`,
    createdAt: new Date().toISOString(),
  });
  writeDB(db);
  return { tenantId, accountState: tenant.accountState, invoiceNumber };
}

/**
 * Server-side payment gate & module enforcement (TENANTS.md §4, §8, §9).
 * Tenant ID MUST come from server session, never from browser request.
 */
export function assertTenantFeatureAccess(sessionTenantId, moduleKey) {
  if (OWNER_ONLY_MODULES.includes(moduleKey)) {
    const err = new Error("Forbidden: Owner-only module.");
    err.status = 403;
    throw err;
  }
  if (!TENANT_MODULES.includes(moduleKey)) {
    const err = new Error("Unknown or unauthorized tenant module.");
    err.status = 403;
    throw err;
  }
  const db = getStore(readDB());
  const tenant = db.tenants.find((t) => t.id === sessionTenantId);
  if (!tenant) {
    const err = new Error("Access denied.");
    err.status = 403;
    throw err;
  }
  if (tenant.accountState !== TenantState.ACTIVE) {
    const err = new Error(`Feature blocked while account state is ${tenant.accountState}.`);
    err.status = 402;
    err.code = "PAYMENT_GATE_LOCKED";
    throw err;
  }
  return tenant;
}

/**
 * Tenant-scoped operational record access (Two-layer isolation; never leaks across tenants).
 */
export function createTenantOperationalRecord({ sessionTenantId, moduleKey, payload }) {
  assertTenantFeatureAccess(sessionTenantId, moduleKey);
  const db = getStore(readDB());
  const record = {
    id: crypto.randomUUID(),
    tenantId: sessionTenantId,
    moduleKey,
    payload,
    createdAt: new Date().toISOString(),
  };
  db.tenantOperations.push(record);
  writeDB(db);
  return record;
}

export function getTenantOperationalRecord({ sessionTenantId, recordId }) {
  const db = getStore(readDB());
  const found = db.tenantOperations.find((r) => r.id === recordId && r.tenantId === sessionTenantId);
  if (!found) {
    // Never reveal whether record exists for another tenant (TENANTS.md §9)
    const err = new Error("Record not found.");
    err.status = 404;
    throw err;
  }
  return found;
}

/**
 * Tenant Admin creates sub-users up to plan.userLimit (TENANTS.md §6).
 */
export function createTenantSubUser({ sessionTenantId, name, permissions = [] }) {
  const tenant = assertTenantFeatureAccess(sessionTenantId, "tenant:users");
  const db = getStore(readDB());
  const plan = db.rentalPlans.find((p) => p.id === tenant.planId);
  const existingCount = db.tenantSubUsers.filter((u) => u.tenantId === sessionTenantId && u.active).length;
  if (plan && existingCount >= plan.userLimit) {
    const err = new Error(`Plan user limit (${plan.userLimit}) reached.`);
    err.status = 403;
    throw err;
  }

  for (const perm of permissions) {
    if (!TENANT_MODULES.includes(perm)) {
      const err = new Error(`Invalid or owner-only permission requested: ${perm}`);
      err.status = 403;
      throw err;
    }
  }

  const tempPin = generateSecureTempPin();
  const { salt, hash } = hashPin(tempPin);
  const subUser = {
    id: crypto.randomUUID(),
    tenantId: sessionTenantId,
    userId: `TU-${generateSafeAccountId(6)}`,
    name: String(name || "").trim(),
    permissions,
    pinSalt: salt,
    pinHash: hash,
    tempPinExpiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    active: true,
    createdAt: new Date().toISOString(),
  };
  db.tenantSubUsers.push(subUser);
  db.tenantAuditLogs.push({
    id: crypto.randomUUID(),
    tenantId: sessionTenantId,
    action: "tenant_subuser_created",
    details: `SubUser=${subUser.userId}`,
    createdAt: new Date().toISOString(),
  });
  writeDB(db);
  return {
    subUser: { id: subUser.id, userId: subUser.userId, name: subUser.name, permissions: subUser.permissions },
    oneTimePin: tempPin,
  };
}

export function suspendOrTerminateTenant({ actorUser, tenantId, nextState }) {
  if (![TenantState.PAST_DUE, TenantState.SUSPENDED, TenantState.TERMINATED].includes(nextState)) {
    const err = new Error("Invalid target tenant state.");
    err.status = 400;
    throw err;
  }
  const db = getStore(readDB());
  const tenant = db.tenants.find((t) => t.id === tenantId);
  if (!tenant) {
    const err = new Error("Tenant not found.");
    err.status = 404;
    throw err;
  }
  tenant.accountState = nextState;
  logAudit(db, {
    userId: actorUser?.id || "OWNER",
    userName: actorUser?.name || "Owner",
    action: `tenant_state_${nextState.toLowerCase()}`,
    targetId: tenantId,
    details: `Grace/Retention config: ${JSON.stringify(getRenewalConfig(db))}`,
  });
  writeDB(db);
  return tenant;
}

export function grantTenantSupportAccess({ sessionTenantId, approvedBy, durationMinutes = 60 }) {
  const db = getStore(readDB());
  const grant = {
    id: crypto.randomUUID(),
    tenantId: sessionTenantId,
    approvedBy,
    expiresAt: new Date(Date.now() + durationMinutes * 60000).toISOString(),
    revoked: false,
    createdAt: new Date().toISOString(),
  };
  db.tenantSupportGrants.push(grant);
  db.tenantAuditLogs.push({
    id: crypto.randomUUID(),
    tenantId: sessionTenantId,
    action: "support_access_approved",
    details: `Approved by ${approvedBy} for ${durationMinutes}m`,
    createdAt: new Date().toISOString(),
  });
  writeDB(db);
  return grant;
}

export function checkOwnerSupportAccess(tenantId) {
  if (BREAK_GLASS_ENABLED) {
    return { allowed: true, mode: "break_glass" };
  }
  const db = getStore(readDB());
  const now = Date.now();
  const validGrant = db.tenantSupportGrants.find(
    (g) => g.tenantId === tenantId && !g.revoked && new Date(g.expiresAt).getTime() > now
  );
  if (!validGrant) {
    return { allowed: false, reason: "NO_ACTIVE_TENANT_SUPPORT_GRANT" };
  }
  return { allowed: true, mode: "tenant_approved", grantId: validGrant.id };
}

export function createDelegate({
  actorUser,
  name,
  phone,
  email,
  template,
  permissions = [],
  startsAt = null,
  endsAt = null,
}) {
  const db = getStore(readDB());
  const tempPin = generateSecureTempPin();
  const { salt, hash } = hashPin(tempPin);
  const delegate = {
    id: crypto.randomUUID(),
    userId: `DEL-${generateSafeAccountId(6)}`,
    name: String(name || "").trim(),
    phoneEnc: encryptField(phone || ""),
    emailEnc: encryptField(email || ""),
    template: String(template || "EVENT_MANAGER"),
    permissions,
    pinSalt: salt,
    pinHash: hash,
    startsAt,
    endsAt,
    revoked: false,
    createdAt: new Date().toISOString(),
  };
  db.delegates.push(delegate);
  logAudit(db, {
    userId: actorUser?.id || "OWNER",
    userName: actorUser?.name || "Owner",
    action: "delegate_created",
    targetId: delegate.id,
    details: `UserId=${delegate.userId}, Template=${delegate.template}`,
  });
  writeDB(db);
  return {
    delegate: {
      id: delegate.id,
      userId: delegate.userId,
      name: delegate.name,
      template: delegate.template,
      permissions,
    },
    oneTimePin: tempPin,
  };
}

export function revokeDelegate({ actorUser, delegateId }) {
  const db = getStore(readDB());
  const delegate = db.delegates.find((d) => d.id === delegateId);
  if (!delegate) {
    const err = new Error("Delegate not found.");
    err.status = 404;
    throw err;
  }
  delegate.revoked = true;
  logAudit(db, {
    userId: actorUser?.id || "OWNER",
    userName: actorUser?.name || "Owner",
    action: "delegate_revoked",
    targetId: delegateId,
    details: `Revoked ${delegate.userId}`,
  });
  writeDB(db);
  return delegate;
}
