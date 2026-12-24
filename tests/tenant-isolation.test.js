import test from "node:test";
import assert from "node:assert/strict";
import "./test-env.js";
import { resetDataDir } from "./helpers.js";
import { readDB, writeDB } from "../lib/server.js";
import { _resetAuditChain } from "../lib/audit/hash-chain.js";
import { _resetOtpStore, verifyOtp } from "../lib/auth/otp-service.js";
import {
  CURRENT_TENANT_TERMS_VERSION,
  TenantState,
  createRentalPlan,
  createTenantAccount,
  advanceTenantOnboarding,
  requestTenantOnboardingOtp,
  verifyTenantOnboardingOtp,
  activateTenantFromWebhook,
  assertTenantFeatureAccess,
  createTenantOperationalRecord,
  getTenantOperationalRecord,
  createTenantSubUser,
  grantTenantSupportAccess,
  checkOwnerSupportAccess,
  suspendOrTerminateTenant,
} from "../lib/tenants/tenant-service.js";

const OWNER = { id: "DS-OWNER-01", name: "Owner" };
const STRONG_PASS = "Vault!Nimbus42";
const WRONG_PASS = ["Wrong", "Password!1"].join("");
const STRONG_PIN = "482916";

function setupTenant(overrides = {}) {
  resetDataDir();
  _resetOtpStore();
  _resetAuditChain();
  const plan = createRentalPlan({
    actorUser: OWNER,
    name: "Growth",
    period: "MONTHLY",
    pricePaise: 100000,
    userLimit: 2,
    cameraLimit: 25,
    storageMbLimit: 2048,
  });
  const profile = {
    personName: "Asha Sen",
    organisation: "Sen Events",
    businessType: "Event Management",
    billingAddress: "12 Station Road, Kalna",
    billingState: "West Bengal",
    phone: "+91 98320 11111",
    email: "asha@example.com",
    authorisedPerson: "Asha Sen",
    planId: plan.id,
    ...overrides,
  };
  const created = createTenantAccount({ actorUser: OWNER, profile });
  return { plan, created, profile, ...created };
}

function driveToStep4(accountId, temporaryPassword) {
  const step1 = advanceTenantOnboarding({
    accountId,
    temporaryPassword,
  });
  assert.equal(step1.step, 2);
  const step2 = advanceTenantOnboarding({
    accountId,
    newPassword: STRONG_PASS,
  });
  assert.equal(step2.step, 3);
  const step3 = advanceTenantOnboarding({
    accountId,
    newPin: STRONG_PIN,
  });
  assert.equal(step3.step, 4);
}

test("Tenant account creation: validates plan/fields, rejects gov IDs, encrypts PII, and returns credentials once", () => {
  const { plan, created, profile, oneTimeCredentials } = setupTenant();
  assert.ok(plan.id);
  assert.notEqual(created.tenant.accountState, TenantState.ACTIVE);
  assert.equal(created.tenant.accountState, TenantState.PENDING_PAYMENT);
  assert.equal(oneTimeCredentials.accountId, created.tenant.accountId);
  assert.ok(oneTimeCredentials.temporaryPassword.length >= 16);
  assert.match(oneTimeCredentials.accountId, /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/);

  const db = readDB();
  const tenant = db.tenants.find((t) => t.id === created.tenant.id);
  assert.ok(tenant.personNameEnc.startsWith("v1:"));
  assert.ok(!tenant.personNameEnc.includes("Asha"));
  assert.ok(!tenant.billingAddressEnc.includes("Station Road"));
  assert.ok(tenant.phoneEnc.startsWith("v1:"));
  assert.ok(!tenant.emailEnc.includes("asha@example.com"));
  assert.match(tenant.phoneBlindIndex, /^[a-f0-9]{64}$/);
  assert.equal(tenant.emailBlindIndex, tenant.emailBlindIndex);
  assert.notEqual(tenant.tempPasswordHash, oneTimeCredentials.temporaryPassword);
  assert.equal(tenant.tempPasswordUsed, false);

  assert.throws(
    () => createTenantAccount({ actorUser: OWNER, profile: { ...profile, planId: plan.id, aadhaar: "1234" } }),
    (err) => err.status === 400 && /Government ID/i.test(err.message)
  );
  assert.throws(
    () => createTenantAccount({ actorUser: OWNER, profile: { ...profile, planId: plan.id, personName: "" } }),
    (err) => err.status === 400 && /Missing required tenant field/.test(err.message)
  );
  assert.throws(
    () =>
      createRentalPlan({
        actorUser: OWNER,
        name: "Bad",
        period: "MONTHLY",
        pricePaise: 0,
        userLimit: 1,
        cameraLimit: 1,
      }),
    (err) => err.status === 400
  );
});

test("Tenant onboarding: full server-side OTP/terms/state flow, payment activation, and module isolation", async () => {
  const { created, plan, oneTimeCredentials } = setupTenant();
  const accountId = created.tenant.accountId;
  const temporaryPassword = oneTimeCredentials.temporaryPassword;

  assert.throws(
    () => advanceTenantOnboarding({ accountId, temporaryPassword: WRONG_PASS, newPassword: STRONG_PASS }),
    (err) => err.status === 401
  );
  driveToStep4(accountId, temporaryPassword);

  const otpReq = await requestTenantOnboardingOtp({ accountId });
  assert.equal(otpReq.sent, true);
  assert.equal(otpReq._testCode.length, 6);
  const email = "asha@example.com";
  assert.equal(verifyOtp(email, otpReq._testCode, "login_otp").success, false);

  const verified = verifyTenantOnboardingOtp({ accountId, code: otpReq._testCode });
  assert.equal(verified.verified, true);
  const step4 = advanceTenantOnboarding({ accountId });
  assert.equal(step4.step, 5);

  assert.throws(
    () =>
      advanceTenantOnboarding({
        accountId,
        acceptTerms: true,
        termsVersion: "0.0-wrong",
        clientIp: "203.0.113.5",
      }),
    (err) => err.status === 400 && /terms version/i.test(err.message)
  );
  assert.throws(
    () => advanceTenantOnboarding({ accountId, acceptTerms: false, termsVersion: CURRENT_TENANT_TERMS_VERSION }),
    (err) => err.status === 400
  );
  const step5 = advanceTenantOnboarding({
    accountId,
    acceptTerms: true,
    termsVersion: CURRENT_TENANT_TERMS_VERSION,
    clientIp: "203.0.113.5",
  });
  assert.equal(step5.step, 6);
  assert.equal(step5.paymentRequired, true);

  let db = readDB();
  let tenant = db.tenants.find((t) => t.id === created.tenant.id);
  assert.equal(tenant.termsVersion, CURRENT_TENANT_TERMS_VERSION);
  assert.equal(tenant.termsAcceptedIp, "203.0.113.5");

  assert.throws(
    () => assertTenantFeatureAccess(created.tenant.id, "tenant:bookings"),
    (err) => err.status === 402 && err.code === "PAYMENT_GATE_LOCKED"
  );
  assert.throws(
    () =>
      activateTenantFromWebhook({
        tenantId: created.tenant.id,
        gatewayRef: "pay_less",
        paidPaise: plan.pricePaise - 1,
      }),
    (err) => err.status === 422
  );

  const activated = activateTenantFromWebhook({
    tenantId: created.tenant.id,
    gatewayRef: "pay_full",
    paidPaise: plan.pricePaise,
  });
  assert.equal(activated.accountState, TenantState.ACTIVE);
  db = readDB();
  tenant = db.tenants.find((t) => t.id === created.tenant.id);
  assert.equal(tenant.accountState, TenantState.ACTIVE);
  const invoice = db.tenantInvoices.find((i) => i.tenantId === created.tenant.id);
  assert.equal(invoice.totalPaise, plan.pricePaise);
  assert.equal(invoice.amountPaise + invoice.gstPaise, plan.pricePaise);
  assert.equal(invoice.status, "PAID");

  assert.equal(assertTenantFeatureAccess(created.tenant.id, "tenant:bookings").id, created.tenant.id);
  assert.throws(
    () => assertTenantFeatureAccess(created.tenant.id, "owner:finances"),
    (err) => err.status === 403
  );
  assert.throws(
    () => assertTenantFeatureAccess(created.tenant.id, "tenant:unknown"),
    (err) => err.status === 403
  );
  assert.throws(
    () => assertTenantFeatureAccess("other-tenant-id", "tenant:bookings"),
    (err) => err.status === 403
  );

  const record = createTenantOperationalRecord({
    sessionTenantId: created.tenant.id,
    moduleKey: "tenant:bookings",
    payload: { note: "private booking" },
  });
  assert.equal(getTenantOperationalRecord({ sessionTenantId: created.tenant.id, recordId: record.id }).id, record.id);
  assert.throws(
    () => getTenantOperationalRecord({ sessionTenantId: "other-tenant-id", recordId: record.id }),
    (err) => err.status === 404
  );
  assert.throws(
    () => getTenantOperationalRecord({ sessionTenantId: created.tenant.id, recordId: "missing" }),
    (err) => err.status === 404
  );

  assert.throws(
    () =>
      createTenantSubUser({
        sessionTenantId: created.tenant.id,
        name: "Bad User",
        permissions: ["owner:users"],
      }),
    (err) => err.status === 403
  );
  const sub1 = createTenantSubUser({
    sessionTenantId: created.tenant.id,
    name: "Sub One",
    permissions: ["tenant:bookings"],
  });
  assert.match(sub1.oneTimePin, /^\d{6}$/);
  assert.equal(sub1.subUser.permissions[0], "tenant:bookings");
  createTenantSubUser({
    sessionTenantId: created.tenant.id,
    name: "Sub Two",
    permissions: ["tenant:schedule"],
  });
  assert.throws(
    () =>
      createTenantSubUser({
        sessionTenantId: created.tenant.id,
        name: "Sub Three",
        permissions: ["tenant:schedule"],
      }),
    (err) => err.status === 403 && /user limit/i.test(err.message)
  );

  assert.equal(checkOwnerSupportAccess(created.tenant.id).allowed, false);
  const grant = grantTenantSupportAccess({
    sessionTenantId: created.tenant.id,
    approvedBy: "DS-OWNER-01",
    durationMinutes: 30,
  });
  assert.equal(grant.tenantId, created.tenant.id);
  assert.equal(checkOwnerSupportAccess(created.tenant.id).allowed, true);

  suspendOrTerminateTenant({
    actorUser: OWNER,
    tenantId: created.tenant.id,
    nextState: TenantState.SUSPENDED,
  });
  assert.throws(
    () => assertTenantFeatureAccess(created.tenant.id, "tenant:bookings"),
    (err) => err.status === 402
  );
  assert.throws(
    () =>
      suspendOrTerminateTenant({
        actorUser: OWNER,
        tenantId: created.tenant.id,
        nextState: "NOT_A_STATE",
      }),
    (err) => err.status === 400
  );
});

test("Tenant onboarding: unverified or stale OTP cannot be bypassed by client flags", async () => {
  const { created, oneTimeCredentials } = setupTenant({ email: "second@example.com" });
  const accountId = created.tenant.accountId;
  driveToStep4(accountId, oneTimeCredentials.temporaryPassword);

  assert.throws(
    () =>
      advanceTenantOnboarding({
        accountId,
        emailOtpVerified: true,
        verified: true,
      }),
    (err) => err.status === 400 && /Email OTP verification is required/.test(err.message)
  );
  assert.throws(
    () => assertTenantFeatureAccess(created.tenant.id, "tenant:bookings"),
    (err) => err.status === 402
  );

  const otpReq = await requestTenantOnboardingOtp({ accountId });
  assert.throws(
    () => verifyTenantOnboardingOtp({ accountId, code: "000000" }),
    (err) => err.status === 422
  );
  assert.equal(otpReq._testCode.length, 6);
  verifyTenantOnboardingOtp({ accountId, code: otpReq._testCode });

  const db = readDB();
  const tenant = db.tenants.find((t) => t.id === created.tenant.id);
  tenant.emailOtpVerifiedAt = new Date(Date.now() - 20 * 60 * 1000).toISOString();
  writeDB(db);
  assert.throws(
    () => advanceTenantOnboarding({ accountId }),
    (err) => err.status === 400 && /Email OTP verification is required/.test(err.message)
  );

  const early = createTenantAccount({
    actorUser: OWNER,
    profile: {
      personName: "Early User",
      organisation: "Early Org",
      businessType: "Retail",
      billingAddress: "Somewhere",
      billingState: "West Bengal",
      phone: "+91 98320 22222",
      email: "early@example.com",
      authorisedPerson: "Early User",
      planId: (await import("../lib/tenants/tenant-service.js")).listRentalPlans()[0].id,
    },
  });
  assert.throws(
    () => advanceTenantOnboarding({ accountId: early.tenant.accountId }),
    (err) => err.status === 401
  );
  await assert.rejects(
    () => requestTenantOnboardingOtp({ accountId: early.tenant.accountId }),
    (err) => err.status === 409
  );
});

test("Tenant onboarding OTP routes: request/verify endpoints wire to server-side verification", async () => {
  const { created, oneTimeCredentials } = setupTenant({ email: "route-otp@example.com" });
  const accountId = created.tenant.accountId;
  driveToStep4(accountId, oneTimeCredentials.temporaryPassword);

  const requestRoute = await import("../app/api/v1/tenants/onboarding/otp/request/route.js");
  const verifyRoute = await import("../app/api/v1/tenants/onboarding/otp/verify/route.js");
  const onboardingRoute = await import("../app/api/v1/tenants/onboarding/route.js");

  const postJson = (url, body) =>
    new Request(url, {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.9" },
      body: JSON.stringify(body),
    });

  const reqRes = await requestRoute.POST(
    postJson("https://app.example.test/api/v1/tenants/onboarding/otp/request", {
      accountId,
      emailOtpVerified: true,
    })
  );
  assert.equal(reqRes.status, 200);
  const reqBody = await reqRes.json();
  assert.equal(reqBody.sent, true);
  assert.equal(reqBody._testCode.length, 6);

  const badRes = await verifyRoute.POST(
    postJson("https://app.example.test/api/v1/tenants/onboarding/otp/verify", {
      accountId,
      code: "000000",
    })
  );
  assert.equal(badRes.status, 422);

  const okRes = await verifyRoute.POST(
    postJson("https://app.example.test/api/v1/tenants/onboarding/otp/verify", {
      accountId,
      code: reqBody._testCode,
    })
  );
  assert.equal(okRes.status, 200);
  assert.equal((await okRes.json()).verified, true);

  const stepRes = await onboardingRoute.POST(
    postJson("https://app.example.test/api/v1/tenants/onboarding", { accountId })
  );
  assert.equal(stepRes.status, 200);
  const stepBody = await stepRes.json();
  assert.equal(stepBody.step, 5);
});
