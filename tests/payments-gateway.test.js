import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import "./test-env.js";
import { resetDataDir } from "./helpers.js";
import { readDB, writeDB } from "../lib/server.js";
import { _resetAuditChain } from "../lib/audit/hash-chain.js";
import { _resetInvoiceRepository, saveInvoice, getInvoiceByNumber } from "../lib/db/repositories/invoice.repository.js";
import { StripeGatewayAdapter, RazorpayGatewayAdapter } from "../lib/payments/payment-gateway.js";
import {
  resolveAuthoritativeBookingAmountPaise,
  processStripeWebhookEvent,
  issueOwnerRefund,
} from "../lib/payments/payment-service.js";
import { resolveRazorpayPaymentTarget, saveRazorpayOrder, getRazorpayOrder } from "../lib/payments/razorpay-orders.js";
import { hashPin } from "../lib/auth/pin-policy.js";
import { Roles } from "../lib/auth/rbac-rls.js";
import { POST as razorpayVerifyPost } from "../app/api/pay/verify/route.js";
import { POST as razorpayCreatePost } from "../app/api/pay/route.js";

function seedBooking(booking = {}) {
  resetDataDir();
  _resetAuditChain();
  _resetInvoiceRepository();
  const db = readDB();
  db.book = [
    {
      id: "BK-PAY-1",
      adv: 500,
      tot: 1000,
      status: "New",
      advance: 500,
      total: 1000,
      ...booking,
    },
  ];
  db.invoices = [];
  writeDB(db);
  return db;
}

function stripeSignature(secret, timestamp, rawBody) {
  const digest = crypto.createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  return `t=${timestamp},v1=${digest}`;
}

test("Stripe gateway: validates currency, unconfigured state, and webhook HMAC/tolerance", async () => {
  const gateway = new StripeGatewayAdapter({ secretKey: "sk_test", webhookSecret: "whsec_test" });
  await assert.rejects(
    () => gateway.createCheckoutSession({ bookingRef: "BK-1", amountPaise: 1000, currency: "USD" }),
    (err) => err.code === "INVALID_CURRENCY" && err.status === 400
  );
  await assert.rejects(
    () => gateway.createCheckoutSession({ bookingRef: "BK-1", amountPaise: 1.5, currency: "INR" }),
    (err) => err.code === "INVALID_AMOUNT" && err.status === 400
  );
  const unconfigured = new StripeGatewayAdapter({ secretKey: "", webhookSecret: "whsec" });
  await assert.rejects(
    () => unconfigured.createCheckoutSession({ bookingRef: "BK-1", amountPaise: 1000 }),
    (err) => err.code === "PAYMENTS_UNCONFIGURED" && err.status === 503
  );

  const rawBody = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
  const now = Math.floor(Date.now() / 1000);
  const valid = gateway.verifyWebhookSignature(rawBody, stripeSignature("whsec_test", now, rawBody));
  assert.deepEqual(valid, { valid: true });
  assert.equal(
    gateway.verifyWebhookSignature(rawBody, signatureHeader(rawBody, now + 1000, "whsec_test")).valid,
    false
  );
  assert.equal(
    gateway.verifyWebhookSignature(`${rawBody} `, stripeSignature("whsec_test", now, rawBody)).reason,
    "SIGNATURE_MISMATCH"
  );
  assert.equal(
    gateway.verifyWebhookSignature(rawBody, stripeSignature("whsec_test", now - 1000, rawBody)).reason,
    "TIMESTAMP_EXPIRED"
  );
  assert.equal(gateway.verifyWebhookSignature(rawBody, "v1=abc").reason, "MALFORMED_SIGNATURE");
  assert.equal(gateway.verifyWebhookSignature(rawBody, "").reason, "MISSING_SIGNATURE");
  const missingSecret = new StripeGatewayAdapter({ secretKey: "sk_test", webhookSecret: "" });
  assert.equal(missingSecret.verifyWebhookSignature(rawBody, "t=1,v1=00").reason, "MISSING_WEBHOOK_SECRET");
});

function signatureHeader(rawBody, timestamp, secret) {
  return stripeSignature(secret, timestamp, rawBody);
}

test("Razorpay gateway: webhook HMAC verification and fail-closed configuration", async () => {
  const gateway = new RazorpayGatewayAdapter({
    keyId: "rzp_test",
    keySecret: "secret",
    webhookSecret: "rzp_whsec",
  });
  const rawBody = JSON.stringify({ event: "payment.captured" });
  const validSig = crypto.createHmac("sha256", "rzp_whsec").update(rawBody).digest("hex");
  assert.deepEqual(gateway.verifyWebhookSignature(rawBody, validSig), { valid: true });
  assert.equal(gateway.verifyWebhookSignature(`${rawBody} `, validSig).valid, false);
  assert.equal(gateway.verifyWebhookSignature(rawBody, "").reason, "MISSING_SIGNATURE");
  const missingSecret = new RazorpayGatewayAdapter({ webhookSecret: "" });
  assert.equal(missingSecret.verifyWebhookSignature(rawBody, "00").reason, "MISSING_WEBHOOK_SECRET");

  const unconfigured = new RazorpayGatewayAdapter({ keyId: "", keySecret: "" });
  await assert.rejects(
    () => unconfigured.createCheckoutSession({ bookingRef: "BK-1", amountPaise: 1000 }),
    (err) => err.code === "PAYMENTS_UNCONFIGURED" && err.status === 503
  );
  const configured = new RazorpayGatewayAdapter({ keyId: "rzp_test", keySecret: "secret" });
  await assert.rejects(
    () => configured.createCheckoutSession({ bookingRef: "BK-1", amountPaise: 1000, currency: "USD" }),
    (err) => err.status === 400
  );
});

test("Payment service: authoritative booking amount ignores client values and blocks cancelled bookings", () => {
  seedBooking();
  const amount = resolveAuthoritativeBookingAmountPaise("BK-PAY-1");
  assert.equal(amount.amountPaise, 50000);
  assert.equal(amount.currency, "INR");

  seedBooking({ status: "Cancelled" });
  assert.throws(
    () => resolveAuthoritativeBookingAmountPaise("BK-PAY-1"),
    (err) => err.status === 409 && err.code === "BOOKING_CANCELLED"
  );
  assert.throws(
    () => resolveAuthoritativeBookingAmountPaise("BK-MISSING"),
    (err) => err.status === 404 && err.code === "BOOKING_NOT_FOUND"
  );
});

test("Stripe webhook processing: idempotent advance payment, mismatch, currency, and cancellation alerts", () => {
  seedBooking();
  const event = {
    id: "evt_paid_1",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_1",
        payment_intent: "pi_1",
        amount_total: 50000,
        currency: "inr",
        metadata: { bookingRef: "BK-PAY-1" },
      },
    },
  };
  const first = processStripeWebhookEvent(event);
  assert.equal(first.ok, true);
  assert.equal(first.duplicate, false);
  let db = readDB();
  assert.equal(db.book[0].paymentStatus, "Advance Paid");
  assert.equal(db.book[0].status, "Confirmed");
  assert.equal(db.payments.length, 1);
  assert.equal(db.payments[0].amountPaise, 50000);

  const duplicate = processStripeWebhookEvent(event);
  assert.equal(duplicate.duplicate, true);
  db = readDB();
  assert.equal(db.payments.length, 1);

  seedBooking();
  const mismatch = processStripeWebhookEvent({
    id: "evt_mismatch",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_2",
        amount_total: 10000,
        currency: "inr",
        metadata: { bookingRef: "BK-PAY-1" },
      },
    },
  });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.code, "AMOUNT_MISMATCH");
  db = readDB();
  assert.equal(db.book[0].paymentStatus, "Amount Mismatch");
  assert.equal(db.payments.length, 0);

  seedBooking();
  const wrongCurrency = processStripeWebhookEvent({
    id: "evt_currency",
    type: "checkout.session.completed",
    data: {
      object: { id: "cs_3", amount_total: 50000, currency: "usd", metadata: { bookingRef: "BK-PAY-1" } },
    },
  });
  assert.equal(wrongCurrency.ok, false);
  assert.equal(wrongCurrency.code, "WRONG_CURRENCY");
  db = readDB();
  assert.equal(db.book[0].paymentStatus, undefined);

  seedBooking({ status: "Cancelled" });
  const afterCancel = processStripeWebhookEvent({
    id: "evt_cancelled",
    type: "payment_intent.succeeded",
    data: {
      object: { id: "pi_2", amount_received: 50000, currency: "inr", metadata: { bookingRef: "BK-PAY-1" } },
    },
  });
  assert.equal(afterCancel.ok, true);
  db = readDB();
  assert.equal(db.book[0].paymentStatus, "Refund Required");
});

test("Owner refund: requires owner role and valid PIN, then updates booking and audit log", async () => {
  seedBooking();
  const pin = "482916";
  const hashed = hashPin(pin);
  const owner = {
    id: "DS-OWNER-01",
    name: "Owner",
    role: Roles.OWNER,
    pinSalt: hashed.salt,
    pinHash: hashed.hash,
  };
  let refundCalled = false;
  const gateway = {
    async createRefund(params) {
      refundCalled = true;
      return { id: "re_1", amount: params.amountPaise };
    },
  };

  await assert.rejects(
    () =>
      issueOwnerRefund({
        actorUser: { ...owner, role: Roles.TECHNICIAN },
        pin,
        bookingId: "BK-PAY-1",
        amountPaise: 50000,
        gateway,
      }),
    (err) => err.status === 403
  );
  await assert.rejects(
    () =>
      issueOwnerRefund({
        actorUser: owner,
        pin: "000000",
        bookingId: "BK-PAY-1",
        amountPaise: 50000,
        gateway,
      }),
    (err) => err.status === 401
  );
  assert.equal(refundCalled, false);

  const refund = await issueOwnerRefund({
    actorUser: owner,
    pin,
    bookingId: "BK-PAY-1",
    paymentIntentId: "pi_1",
    amountPaise: 50000,
    reason: "Customer request",
    gateway,
  });
  assert.equal(refund.id, "re_1");
  assert.equal(refundCalled, true);
  const db = readDB();
  assert.equal(db.book[0].paymentStatus, "Refunded");
  assert.ok(db.audit.some((a) => a.action === "owner_refund_issued"));
});

test("Razorpay orders: server-side target resolution, persistence, and invoice balance rules", () => {
  seedBooking();
  const bookingTarget = resolveRazorpayPaymentTarget("BK-PAY-1");
  assert.equal(bookingTarget.ok, true);
  assert.equal(bookingTarget.amountPaise, 50000);
  assert.equal(bookingTarget.kind, "booking");

  assert.equal(resolveRazorpayPaymentTarget("BK-MISSING").status, 404);
  assert.equal(resolveRazorpayPaymentTarget("").status, 400);
  assert.equal(resolveRazorpayPaymentTarget("UNSUPPORTED-REF").status, 400);

  seedBooking({ status: "Cancelled" });
  assert.equal(resolveRazorpayPaymentTarget("BK-PAY-1").status, 409);

  seedBooking({ adv: 0, tot: 0, advance: 0, total: 0 });
  assert.equal(resolveRazorpayPaymentTarget("BK-PAY-1").status, 400);

  seedBooking();
  let db = readDB();
  db.invoices = [{ id: "INV-1", invoiceNumber: "INV-1", total: 1000, payments: [{ amt: 200 }] }];
  writeDB(db);
  const invoiceTarget = resolveRazorpayPaymentTarget("INV-1");
  assert.equal(invoiceTarget.ok, true);
  assert.equal(invoiceTarget.amountPaise, 80000);
  assert.equal(invoiceTarget.kind, "invoice");
  assert.equal(resolveRazorpayPaymentTarget("INV-1", { ...db, invoices: [] }).status, 404);

  const repoInvoice = {
    invoiceNumber: "DS/26-27/0001",
    totalAmountPaise: 118000,
    paidAmountPaise: 18000,
    balanceAmountPaise: 100000,
  };
  saveInvoice(repoInvoice);
  assert.equal(resolveRazorpayPaymentTarget("DS/26-27/0001").amountPaise, 100000);
  assert.equal(getInvoiceByNumber("DS/26-27/0001").invoiceNumber, repoInvoice.invoiceNumber);

  const saved = saveRazorpayOrder("order_1", { ref: "BK-PAY-1", amountPaise: 50000 });
  assert.equal(saved.status, "created");
  assert.equal(getRazorpayOrder("order_1").amountPaise, 50000);
  assert.equal(getRazorpayOrder("order_missing"), null);
});

test("Razorpay create route: ignores client amount and returns server-resolved demo amount", async () => {
  seedBooking();
  const savedKeyId = process.env.RAZORPAY_KEY_ID;
  const savedKeySecret = process.env.RAZORPAY_KEY_SECRET;
  try {
    delete process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;
    const res = await razorpayCreatePost(
      new Request("https://app.example.test/api/pay", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ref: "BK-PAY-1", amount: 1, amountPaise: 1 }),
      })
    );
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.demo, true);
    assert.equal(body.amount, 500);
    assert.equal(body.ref, "BK-PAY-1");
  } finally {
    if (savedKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = savedKeyId;
    if (savedKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = savedKeySecret;
  }
});

test("Razorpay verify route: signature, order/ref/amount binding, gateway validation, and idempotency", async () => {
  const originalFetch = globalThis.fetch;
  const savedKeyId = process.env.RAZORPAY_KEY_ID;
  const savedKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const secret = "rzp_test_secret";
  const keyId = "rzp_test_key";
  let fetchCalls = 0;
  let gatewayPayment = null;

  try {
    process.env.RAZORPAY_KEY_ID = keyId;
    process.env.RAZORPAY_KEY_SECRET = secret;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      return {
        ok: true,
        status: 200,
        json: async () => gatewayPayment,
      };
    };

    seedBooking();
    saveRazorpayOrder("order_1", { ref: "BK-PAY-1", amountPaise: 50000 });
    const signature = crypto.createHmac("sha256", secret).update("order_1|pay_1").digest("hex");

    const badSig = await razorpayVerifyPost(
      new Request("https://app.example.test/api/pay/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: "order_1",
          razorpay_payment_id: "pay_1",
          razorpay_signature: "00",
          ref: "BK-PAY-1",
        }),
      })
    );
    assert.equal(badSig.status, 400);

    gatewayPayment = { id: "pay_1", order_id: "order_1", status: "captured", amount: 50000, currency: "INR" };
    const mismatchRef = await razorpayVerifyPost(
      new Request("https://app.example.test/api/pay/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: "order_1",
          razorpay_payment_id: "pay_1",
          razorpay_signature: signature,
          ref: "BK-WRONG",
        }),
      })
    );
    assert.equal(mismatchRef.status, 400);
    assert.equal(fetchCalls, 0);

    const valid = await razorpayVerifyPost(
      new Request("https://app.example.test/api/pay/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: "order_1",
          razorpay_payment_id: "pay_1",
          razorpay_signature: signature,
          ref: "BK-PAY-1",
        }),
      })
    );
    assert.equal(valid.status, 200);
    const validBody = await valid.json();
    assert.equal(validBody.verified, true);
    assert.equal(validBody.amountPaise, 50000);
    let db = readDB();
    assert.equal(db.book[0].paymentStatus, "Advance Paid");
    assert.equal(db.book[0].status, "Confirmed");
    assert.equal(getRazorpayOrder("order_1").status, "paid");
    assert.equal(fetchCalls, 1);

    const replay = await razorpayVerifyPost(
      new Request("https://app.example.test/api/pay/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: "order_1",
          razorpay_payment_id: "pay_1",
          razorpay_signature: signature,
          ref: "BK-PAY-1",
        }),
      })
    );
    assert.equal(replay.status, 200);
    assert.equal((await replay.json()).alreadyProcessed, true);
    assert.equal(fetchCalls, 1);
    db = readDB();
    assert.equal(db.book[0].paymentStatus, "Advance Paid");

    seedBooking();
    saveRazorpayOrder("order_2", { ref: "BK-PAY-1", amountPaise: 50000 });
    const sig2 = crypto.createHmac("sha256", secret).update("order_2|pay_2").digest("hex");
    gatewayPayment = { id: "pay_2", order_id: "order_2", status: "captured", amount: 10000, currency: "INR" };
    const underpaid = await razorpayVerifyPost(
      new Request("https://app.example.test/api/pay/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: "order_2",
          razorpay_payment_id: "pay_2",
          razorpay_signature: sig2,
          ref: "BK-PAY-1",
        }),
      })
    );
    assert.equal(underpaid.status, 402);
    db = readDB();
    assert.equal(db.book[0].paymentStatus, undefined);

    gatewayPayment = { id: "pay_3", order_id: "order_other", status: "captured", amount: 50000, currency: "INR" };
    const sig3 = crypto.createHmac("sha256", secret).update("order_2|pay_3").digest("hex");
    const wrongOrder = await razorpayVerifyPost(
      new Request("https://app.example.test/api/pay/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: "order_2",
          razorpay_payment_id: "pay_3",
          razorpay_signature: sig3,
          ref: "BK-PAY-1",
        }),
      })
    );
    assert.equal(wrongOrder.status, 400);
    assert.match((await wrongOrder.json()).error, /does not belong/);

    const unknownOrder = await razorpayVerifyPost(
      new Request("https://app.example.test/api/pay/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: "order_unknown",
          razorpay_payment_id: "pay_x",
          razorpay_signature: crypto.createHmac("sha256", secret).update("order_unknown|pay_x").digest("hex"),
          ref: "BK-PAY-1",
        }),
      })
    );
    assert.equal(unknownOrder.status, 400);
    assert.match((await unknownOrder.json()).error, /Unknown payment order/);
  } finally {
    globalThis.fetch = originalFetch;
    if (savedKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = savedKeyId;
    if (savedKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = savedKeySecret;
  }
});
