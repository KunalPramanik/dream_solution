import crypto from "crypto";
import { readDB, writeDB, logAudit } from "../../../../lib/server";
import { getTodayIST } from "../../../../lib/time";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.warn("RAZORPAY_WEBHOOK_SECRET is not set; skipping webhook verification.");
      return Response.json({ received: true });
    }

    if (!signature) {
      return Response.json({ error: "Missing signature header." }, { status: 400 });
    }

    const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    if (expected !== signature) {
      return Response.json({ error: "Invalid webhook signature." }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const db = readDB();
    const today = getTodayIST();

    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload?.payment?.entity;
      const order = event.payload?.order?.entity;
      const receipt = order?.receipt || payment?.notes?.ref;
      const amount = (payment?.amount || 0) / 100;

      if (receipt && receipt.startsWith("BK")) {
        const b = (db.book || []).find((x) => x.id === receipt);
        if (b) {
          b.paymentStatus = "Advance Paid";
          b.status = b.status === "New" ? "Confirmed" : b.status;
          logAudit(db, {
            userId: "WEBHOOK",
            userName: "Razorpay Webhook",
            action: "webhook_advance_paid",
            targetId: receipt,
            details: `Event: ${event.event}, Amount: ${amount}`,
          });
        }
      } else if (receipt && receipt.startsWith("INV")) {
        const v = (db.invoices || []).find((x) => x.id === receipt);
        if (v) {
          if (!v.payments) v.payments = [];
          const exists = v.payments.some((p) => p.ref === payment?.id);
          if (!exists) {
            v.payments.push({
              amt: amount,
              date: today,
              method: "Razorpay",
              ref: payment?.id,
            });
            logAudit(db, {
              userId: "WEBHOOK",
              userName: "Razorpay Webhook",
              action: "webhook_invoice_paid",
              targetId: receipt,
              details: `Payment captured: ${payment?.id}, Amount: ${amount}`,
            });
          }
        }
      }

      writeDB(db);
    }

    return Response.json({ status: "ok" });
  } catch (err) {
    console.error("Error handling Razorpay webhook:", err);
    return Response.json({ error: "Webhook error" }, { status: 500 });
  }
}
