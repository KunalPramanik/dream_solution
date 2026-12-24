import crypto from "crypto";
import { readDB, writeDB, logAudit } from "../../../../lib/server.js";
import { getTodayIST } from "../../../../lib/time.js";
import { logger } from "../../../../lib/logging/logger.js";
import { getInvoiceByNumber, saveInvoice } from "../../../../lib/db/repositories/invoice.repository.js";
import { getRazorpayOrder } from "../../../../lib/payments/razorpay-orders.js";

export const dynamic = "force-dynamic";

function json(data, init) {
  return Response.json(data, init);
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, ref: requestedRef } = body || {};
    const secret = process.env.RAZORPAY_KEY_SECRET;
    const keyId = process.env.RAZORPAY_KEY_ID;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return json({ error: "Missing payment credentials." }, { status: 400 });
    }

    if (!secret) {
      // No gateway secret configured: only non-production demo mode may acknowledge.
      if (process.env.NODE_ENV === "production" || process.env.VERIFY_PAYMENT_STRICT === "true") {
        return json({ error: "Payment gateway secret not configured." }, { status: 503 });
      }
      return json({ ok: true, verified: false, demo: true, message: "Demo payment verified." });
    }

    if (!keyId) {
      return json({ error: "Payment gateway is not fully configured." }, { status: 503 });
    }

    // Verify signature in constant time using timingSafeEqual (SEC-08)
    const payload = razorpay_order_id + "|" + razorpay_payment_id;
    const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
    const sigBuf = Buffer.from(String(razorpay_signature), "hex");
    const expBuf = Buffer.from(expected, "hex");

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return json({ error: "Invalid payment signature." }, { status: 400 });
    }

    const db = readDB();
    const order = getRazorpayOrder(razorpay_order_id, db);
    if (!order) {
      return json({ error: "Unknown payment order." }, { status: 400 });
    }

    if (requestedRef && String(requestedRef).trim() !== order.ref) {
      return json({ error: "Payment reference does not match the order." }, { status: 400 });
    }
    const ref = String(order.ref);

    if (order.status === "paid" && order.paymentId === razorpay_payment_id) {
      return json({
        ok: true,
        verified: true,
        alreadyProcessed: true,
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        amountPaise: order.paidPaise || order.amountPaise,
      });
    }

    // Fetch the payment from Razorpay and validate it against the stored order.
    let rzpPayment;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpay_payment_id)}`, {
        headers: {
          Authorization: "Basic " + Buffer.from(`${keyId}:${secret}`).toString("base64"),
        },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!rzpRes.ok) {
        logger.error("Razorpay payment fetch failed", { status: rzpRes.status });
        return json({ error: "Unable to verify payment with gateway." }, { status: 502 });
      }
      rzpPayment = await rzpRes.json();
    } catch (err) {
      logger.error("Razorpay payment fetch error", { error: err.message });
      return json({ error: "Unable to verify payment with gateway." }, { status: 502 });
    }

    if (!rzpPayment || rzpPayment.order_id !== razorpay_order_id) {
      return json({ error: "Payment does not belong to this order." }, { status: 400 });
    }
    if (rzpPayment.status !== "captured" && rzpPayment.status !== "authorized") {
      return json({ error: "Payment is not captured/authorized on gateway." }, { status: 402 });
    }
    if (String(rzpPayment.currency || "INR").toUpperCase() !== "INR") {
      return json({ error: "Unsupported payment currency." }, { status: 422 });
    }

    const paidPaise = Number(rzpPayment.amount || 0);
    const expectedPaise = Number(order.amountPaise || 0);
    if (!Number.isInteger(paidPaise) || paidPaise <= 0) {
      return json({ error: "Invalid paid amount from gateway." }, { status: 502 });
    }
    if (paidPaise < expectedPaise) {
      return json({ error: "Amount paid is less than the order amount." }, { status: 402 });
    }

    const today = getTodayIST();

    if (ref.startsWith("BK")) {
      const booking = (db.book || []).find((x) => x.id === ref);
      if (!booking) {
        return json({ error: "Booking not found." }, { status: 404 });
      }
      if (String(booking.status || "").toLowerCase() === "cancelled") {
        return json({ error: "Booking is cancelled." }, { status: 409 });
      }
      if (booking.lastPaymentId === razorpay_payment_id) {
        return json({
          ok: true,
          verified: true,
          alreadyProcessed: true,
          orderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          amountPaise: paidPaise,
        });
      }
      booking.lastPaymentId = razorpay_payment_id;
      booking.paymentStatus = "Advance Paid";
      if (String(booking.status || "").toLowerCase() === "new") {
        booking.status = "Confirmed";
      }
      logAudit(db, {
        userId: "PAYMENT_GATEWAY",
        userName: "Razorpay",
        action: "booking_advance_paid",
        targetId: ref,
        details: `Order: ${razorpay_order_id}, Payment: ${razorpay_payment_id}, Amount: ₹${(paidPaise / 100).toFixed(2)}`,
      });
    } else if (ref.startsWith("INV") || ref.startsWith("DS/")) {
      const invoice = (db.invoices || []).find((x) => x.id === ref || x.invoiceNumber === ref);
      const repoInvoice = getInvoiceByNumber(ref);
      if (!invoice && !repoInvoice) {
        return json({ error: "Invoice not found." }, { status: 404 });
      }

      if (invoice) {
        if (!invoice.payments) invoice.payments = [];
        if (invoice.payments.some((p) => p.ref === razorpay_payment_id)) {
          return json({
            ok: true,
            verified: true,
            alreadyProcessed: true,
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            amountPaise: paidPaise,
          });
        }
        const remainingTotal = (invoice.total || 0) - invoice.payments.reduce((s, p) => s + Number(p.amt || 0), 0);
        if (remainingTotal <= 0) {
          return json({ error: "Invoice has no outstanding balance." }, { status: 409 });
        }
        const actualCreditedRupees = paidPaise / 100;
        invoice.payments.push({
          amt: actualCreditedRupees,
          date: today,
          method: "Razorpay (Online)",
          ref: razorpay_payment_id,
        });
        const newRemaining = remainingTotal - actualCreditedRupees;
        invoice.status = newRemaining <= 0 ? "PAID" : "PARTIALLY_PAID";

        logAudit(db, {
          userId: "PAYMENT_GATEWAY",
          userName: "Razorpay",
          action: "invoice_payment_captured",
          targetId: ref,
          details: `Payment: ${razorpay_payment_id}, Credited: ₹${actualCreditedRupees.toFixed(2)}, Remaining: ₹${Math.max(0, newRemaining).toFixed(2)}`,
        });
      }

      if (repoInvoice) {
        const outstanding = Number(repoInvoice.balanceAmountPaise || 0);
        if (outstanding > 0) {
          repoInvoice.paidAmountPaise = (repoInvoice.paidAmountPaise || 0) + paidPaise;
          repoInvoice.balanceAmountPaise = Math.max(
            0,
            (repoInvoice.totalAmountPaise || 0) - repoInvoice.paidAmountPaise
          );
          repoInvoice.status = repoInvoice.balanceAmountPaise === 0 ? "PAID" : "PARTIALLY_PAID";
          saveInvoice(repoInvoice);
        }
      }
    } else {
      return json({ error: "Unsupported payment reference." }, { status: 400 });
    }

    order.status = "paid";
    order.paymentId = razorpay_payment_id;
    order.paidPaise = paidPaise;
    order.paidAt = new Date().toISOString();

    writeDB(db);

    return json({
      ok: true,
      verified: true,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      amountPaise: paidPaise,
    });
  } catch (err) {
    logger.error("Error verifying payment", { error: err.message });
    return json({ error: "Payment verification failed." }, { status: 500 });
  }
}
