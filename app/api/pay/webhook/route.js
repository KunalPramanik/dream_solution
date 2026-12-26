import crypto from "crypto";
import { readDB, writeDB, logAudit } from "../../../../lib/server.js";
import { getTodayIST } from "../../../../lib/time.js";
import { logger } from "../../../../lib/logging/logger.js";
import { getInvoiceByNumber, saveInvoice } from "../../../../lib/db/repositories/invoice.repository.js";
import { getBookingById } from "../../../../lib/db/repositories/booking.repository.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // Fail closed: Reject if secret is missing (SEC-08)
    if (!webhookSecret) {
      return Response.json({ error: "Webhook secret is not configured." }, { status: 401 });
    }

    if (!signature) {
      return Response.json({ error: "Missing signature header." }, { status: 400 });
    }

    // Verify signature in constant time with timingSafeEqual (SEC-08)
    const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    const sigBuf = Buffer.from(String(signature), "hex");
    const expBuf = Buffer.from(expected, "hex");

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return Response.json({ error: "Invalid webhook signature." }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const eventId = req.headers.get("x-razorpay-event-id") || "";
    const db = readDB();
    const today = getTodayIST();

    if (!Array.isArray(db.processedWebhookEvents)) {
      db.processedWebhookEvents = [];
    }
    if (eventId && db.processedWebhookEvents.includes(eventId)) {
      return Response.json({ status: "ok", duplicate: true });
    }

    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload?.payment?.entity;
      const order = event.payload?.order?.entity;
      const receipt = order?.receipt || payment?.notes?.ref;
      const amountPaise = Number(payment?.amount || 0); // Razorpay amount in paise
      const currency = String(payment?.currency || "INR").toUpperCase();
      if (!Number.isFinite(amountPaise) || amountPaise <= 0 || currency !== "INR") {
        return Response.json({ error: "Invalid payment amount or currency." }, { status: 400 });
      }

      // When the order was created by our server, enforce the stored reference and amount.
      const storedOrder = payment?.order_id ? db.paymentOrders?.[payment.order_id] : null;
      if (storedOrder) {
        if (receipt && storedOrder.ref !== receipt) {
          return Response.json({ error: "Payment reference does not match the order." }, { status: 400 });
        }
        if (amountPaise < Number(storedOrder.amountPaise || 0)) {
          return Response.json({ error: "Payment amount is below the order amount." }, { status: 400 });
        }
      }
      const amountRupees = amountPaise / 100;

      if (receipt && receipt.startsWith("BK")) {
        const b = (db.book || []).find((x) => x.id === receipt);
        if (b && (!payment?.id || b.paymentRef !== payment.id)) {
          b.paymentStatus = "Advance Paid";
          b.status = b.status === "New" ? "Confirmed" : b.status;
          if (payment?.id) b.paymentRef = payment.id;
          logAudit(db, {
            userId: "WEBHOOK",
            userName: "Razorpay Webhook",
            action: "webhook_advance_paid",
            targetId: receipt,
            details: `Event: ${event.event}, Amount: ${amountRupees}`,
          });
        }
      } else if (receipt && (receipt.startsWith("INV") || receipt.startsWith("DS/"))) {
        const v = (db.invoices || []).find((x) => x.id === receipt || x.invoiceNumber === receipt);
        if (v) {
          if (!v.payments) v.payments = [];
          const exists = v.payments.some((p) => p.ref === payment?.id);
          if (!exists) {
            v.payments.push({
              amt: amountRupees,
              date: today,
              method: "Razorpay",
              ref: payment?.id,
            });
            logAudit(db, {
              userId: "WEBHOOK",
              userName: "Razorpay Webhook",
              action: "webhook_invoice_paid",
              targetId: receipt,
              details: `Payment captured: ${payment?.id}, Amount: ${amountRupees}`,
            });
          }
        }

        // Also update invoice repository if available (with idempotency guard)
        const repoInv = getInvoiceByNumber(receipt);
        if (repoInv) {
          const processedIds = Array.isArray(repoInv.processedPaymentIds) ? repoInv.processedPaymentIds : [];
          const paymentId = payment?.id;
          if (!paymentId || !processedIds.includes(paymentId)) {
            repoInv.paidAmountPaise = (repoInv.paidAmountPaise || 0) + amountPaise;
            repoInv.balanceAmountPaise = Math.max(0, (repoInv.totalAmountPaise || 0) - repoInv.paidAmountPaise);
            repoInv.status = repoInv.balanceAmountPaise === 0 ? "PAID" : "PARTIALLY_PAID";
            if (paymentId) {
              repoInv.processedPaymentIds = [...processedIds, paymentId];
            }
            saveInvoice(repoInv);
          }
        }
      }

      if (eventId) {
        db.processedWebhookEvents.push(eventId);
        if (db.processedWebhookEvents.length > 500) {
          db.processedWebhookEvents = db.processedWebhookEvents.slice(-500);
        }
      }
      writeDB(db);
    }

    return Response.json({ status: "ok" });
  } catch (err) {
    logger.error("Error handling Razorpay webhook", { error: err.message });
    return Response.json({ error: "Webhook error" }, { status: 500 });
  }
}
