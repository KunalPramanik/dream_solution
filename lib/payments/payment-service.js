import { readDB, writeDB, logAudit } from "../server.js";
import { verifyPinHash } from "../auth/pin-policy.js";
import { Roles } from "../auth/rbac-rls.js";
import { dispatchAlert } from "../db/repositories/alert.repository.js";

/**
 * Computes authoritative amount in integer paise from server-side DB records.
 * Any price/amount sent by browser is ignored (PAYMENTS.md §3).
 */
export function resolveAuthoritativeBookingAmountPaise(bookingRef) {
  const db = readDB();
  const booking = (db.book || []).find((b) => b.id === bookingRef);
  if (!booking) {
    const err = new Error(`Booking ${bookingRef} not found.`);
    err.status = 404;
    err.code = "BOOKING_NOT_FOUND";
    throw err;
  }
  if (booking.status === "Cancelled") {
    const err = new Error(`Booking ${bookingRef} is cancelled.`);
    err.status = 409;
    err.code = "BOOKING_CANCELLED";
    throw err;
  }
  const rupees =
    booking.mode === "Visit" && db.settings?.siteVisitFeeEnabled
      ? Number(db.settings?.siteVisitFeeRupees || 0)
      : Number(booking.adv || booking.tot || 0);
  const paise = Math.round(rupees * 100);
  if (!Number.isInteger(paise) || paise <= 0) {
    const err = new Error(`No payable amount configured for booking ${bookingRef}.`);
    err.status = 400;
    err.code = "NO_PAYABLE_AMOUNT";
    throw err;
  }
  return { booking, amountPaise: paise, currency: "INR" };
}

/**
 * Processes a verified Stripe webhook event idempotently (PAYMENTS.md §3).
 */
export function processStripeWebhookEvent(event) {
  if (!event || !event.id || !event.type) {
    return { ok: false, status: 400, error: "Malformed webhook event." };
  }

  const db = readDB();
  db.processedWebhookEvents = db.processedWebhookEvents || [];
  if (db.processedWebhookEvents.includes(event.id)) {
    return { ok: true, duplicate: true, eventId: event.id };
  }

  db.payments = db.payments || [];
  const obj = event.data?.object || {};
  const bookingRef = obj.metadata?.bookingRef || obj.client_reference_id || null;
  const currency = String(obj.currency || "inr").toUpperCase();

  if (
    currency &&
    currency !== "INR" &&
    ["checkout.session.completed", "payment_intent.succeeded"].includes(event.type)
  ) {
    logAudit(db, {
      userId: "WEBHOOK",
      userName: "Stripe Webhook",
      action: "webhook_currency_mismatch",
      targetId: bookingRef || event.id,
      details: `Rejected non-INR currency ${currency}`,
    });
    db.processedWebhookEvents.push(event.id);
    writeDB(db);
    return { ok: false, status: 422, code: "WRONG_CURRENCY", error: `Expected INR, got ${currency}` };
  }

  const booking = bookingRef ? (db.book || []).find((b) => b.id === bookingRef) : null;

  switch (event.type) {
    case "checkout.session.completed":
    case "payment_intent.succeeded": {
      const paidPaise = Number(obj.amount_total ?? obj.amount_received ?? obj.amount ?? 0);
      if (booking) {
        if (booking.status === "Cancelled") {
          booking.paymentStatus = "Refund Required";
          logAudit(db, {
            userId: "WEBHOOK",
            userName: "Stripe Webhook",
            action: "payment_after_cancellation",
            targetId: booking.id,
            details: `Paid ${paidPaise} paise after cancellation`,
          });
          dispatchAlert?.({
            type: "PAYMENT_AFTER_CANCELLATION",
            severity: "HIGH",
            title: `Payment received on cancelled booking ${booking.id}`,
            message: `Amount ${paidPaise} paise requires manual owner refund.`,
          });
        } else {
          const expectedPaise = Math.round(Number(booking.adv || booking.tot || 0) * 100);
          if (expectedPaise > 0 && paidPaise !== expectedPaise) {
            booking.paymentStatus = "Amount Mismatch";
            logAudit(db, {
              userId: "WEBHOOK",
              userName: "Stripe Webhook",
              action: "webhook_amount_mismatch",
              targetId: booking.id,
              details: `Expected ${expectedPaise} paise, got ${paidPaise} paise`,
            });
            db.processedWebhookEvents.push(event.id);
            writeDB(db);
            return {
              ok: false,
              status: 422,
              code: "AMOUNT_MISMATCH",
              error: "Paid amount does not match expected booking amount.",
            };
          }
          booking.paymentStatus = "Advance Paid";
          if (booking.status === "New") booking.status = "Confirmed";
        }
      }

      db.payments.push({
        eventId: event.id,
        gateway: "stripe",
        stripeId: obj.id,
        paymentIntentId: obj.payment_intent || obj.id,
        bookingRef,
        amountPaise: paidPaise,
        currency: "INR",
        status: "succeeded",
        cardBrand: obj.charges?.data?.[0]?.payment_method_details?.card?.brand || null,
        cardLast4: obj.charges?.data?.[0]?.payment_method_details?.card?.last4 || null,
        createdAt: new Date().toISOString(),
      });
      break;
    }

    case "checkout.session.expired": {
      if (booking && booking.paymentStatus !== "Advance Paid") {
        booking.paymentStatus = "Session Expired";
      }
      break;
    }

    case "payment_intent.payment_failed": {
      const nextAction = obj.next_action?.type || null;
      if (booking && booking.paymentStatus !== "Advance Paid") {
        booking.paymentStatus = nextAction ? "Action Required" : "Payment Failed";
      }
      db.payments.push({
        eventId: event.id,
        gateway: "stripe",
        stripeId: obj.id,
        bookingRef,
        amountPaise: Number(obj.amount || 0),
        currency: "INR",
        status: "failed",
        createdAt: new Date().toISOString(),
      });
      break;
    }

    case "charge.refunded": {
      const refundedPaise = Number(obj.amount_refunded || 0);
      const totalPaise = Number(obj.amount || 0);
      if (booking) {
        booking.paymentStatus = refundedPaise >= totalPaise ? "Refunded" : "Partially Refunded";
      }
      break;
    }

    case "charge.dispute.created": {
      if (booking) {
        booking.paymentStatus = "Disputed";
      }
      logAudit(db, {
        userId: "WEBHOOK",
        userName: "Stripe Webhook",
        action: "payment_dispute_opened",
        targetId: bookingRef || obj.id,
        details: `Dispute ${obj.id} opened for reason ${obj.reason || "unspecified"}`,
      });
      break;
    }

    default:
      break;
  }

  db.processedWebhookEvents.push(event.id);
  writeDB(db);
  return { ok: true, duplicate: false, eventId: event.id, type: event.type };
}

/**
 * Owner-only refund requiring fresh PIN verification + audit log (PAYMENTS.md §3).
 */
export async function issueOwnerRefund({ actorUser, pin, bookingId, paymentIntentId, amountPaise, reason, gateway }) {
  if (!actorUser || actorUser.role !== Roles.OWNER) {
    const err = new Error("Only the Owner can issue refunds.");
    err.status = 403;
    throw err;
  }
  if (!pin || !actorUser.pinSalt || !actorUser.pinHash || !verifyPinHash(pin, actorUser.pinSalt, actorUser.pinHash)) {
    const err = new Error("Valid Owner PIN re-entry is required to authorize a refund.");
    err.status = 401;
    throw err;
  }

  const refund = await gateway.createRefund({ paymentIntentId, amountPaise, reason });
  const db = readDB();
  const booking = bookingId ? (db.book || []).find((b) => b.id === bookingId) : null;
  if (booking) {
    const totalPaise = Math.round(Number(booking.adv || booking.tot || 0) * 100);
    booking.paymentStatus = !amountPaise || amountPaise >= totalPaise ? "Refunded" : "Partially Refunded";
  }
  logAudit(db, {
    userId: actorUser.id,
    userName: actorUser.name,
    action: "owner_refund_issued",
    targetId: bookingId || paymentIntentId,
    details: `Refund ${refund.id || "ok"} amountPaise=${amountPaise || "full"}`,
  });
  writeDB(db);
  return refund;
}

/**
 * Daily reconciliation helper comparing gateway records against DB payments (PAYMENTS.md §3).
 */
export async function reconcileDailyPayments(gateway) {
  const gatewayList = await gateway.listTransactions({ limit: 100 });
  const gatewayItems = Array.isArray(gatewayList?.data) ? gatewayList.data : [];
  const db = readDB();
  const dbPayments = db.payments || [];

  const dbByIntent = new Map(
    dbPayments.filter((p) => p.status === "succeeded").map((p) => [p.paymentIntentId || p.stripeId, p])
  );
  const discrepancies = [];

  for (const gw of gatewayItems) {
    if (gw.status !== "succeeded") continue;
    const local = dbByIntent.get(gw.id);
    if (!local) {
      discrepancies.push({ type: "MISSING_IN_DB", stripeId: gw.id, amountPaise: gw.amount });
    } else if (local.amountPaise !== gw.amount) {
      discrepancies.push({
        type: "AMOUNT_MISMATCH",
        stripeId: gw.id,
        dbPaise: local.amountPaise,
        gatewayPaise: gw.amount,
      });
    }
  }

  return {
    checkedGatewayCount: gatewayItems.length,
    checkedDbCount: dbByIntent.size,
    discrepancies,
    balanced: discrepancies.length === 0,
  };
}
