import crypto from "crypto";
import { readDB, writeDB, logAudit } from "../../../../lib/server.js";
import { getTodayIST } from "../../../../lib/time.js";
import { logger } from "../../../../lib/logging/logger.js";
import { getInvoiceByNumber, saveInvoice } from "../../../../lib/db/repositories/invoice.repository.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      ref,
      amount,
      amountPaise,
    } = await req.json();
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return Response.json({ error: "Missing payment credentials." }, { status: 400 });
    }

    if (!secret) {
      // In demo mode without keys, acknowledge for testing
      if (process.env.NODE_ENV === "production") {
        return Response.json(
          { error: "Payment gateway secret not configured." },
          { status: 503 }
        );
      }
      // In non-production demo mode without keys, acknowledge for local testing
      return Response.json({ ok: true, verified: false, demo: true, message: "Demo payment verified." });
    }

    // Verify signature in constant time using timingSafeEqual (SEC-08)
    const payload = razorpay_order_id + "|" + razorpay_payment_id;
    const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
    const sigBuf = Buffer.from(String(razorpay_signature), "hex");
    const expBuf = Buffer.from(expected, "hex");

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return Response.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    // Payment signature is valid! Fetch authoritative amount from Razorpay Payments API
    let paidPaise = 0;
    const keyId = process.env.RAZORPAY_KEY_ID;
    if (keyId && secret) {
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
        if (rzpRes.ok) {
          const rzpPayment = await rzpRes.json();
          if (rzpPayment.status !== "captured" && rzpPayment.status !== "authorized") {
            return Response.json({ error: "Payment is not captured/authorized on gateway." }, { status: 402 });
          }
          paidPaise = Number(rzpPayment.amount || 0);
        }
      } catch (rzpErr) {
        logger.warn("Razorpay authoritative fetch fallback", { error: rzpErr.message });
      }
    }
    if (paidPaise <= 0) {
      if (process.env.NODE_ENV === "production" && keyId && secret) {
        return Response.json(
          { error: "Unable to verify authoritative payment amount from gateway." },
          { status: 502 }
        );
      }
      paidPaise = Math.round(Number(amountPaise || (amount ? Number(amount) * 100 : 0)));
    }
    const db = readDB();
    const today = getTodayIST();

    if (ref && String(ref).startsWith("BK")) {
      const b = (db.book || []).find((x) => x.id === ref);
      if (b) {
        if (b.lastPaymentId === razorpay_payment_id) {
          return Response.json({
            ok: true,
            verified: true,
            alreadyProcessed: true,
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            amountPaise: paidPaise,
          });
        }
        b.lastPaymentId = razorpay_payment_id;
        b.paymentStatus = paidPaise > 0 ? "Advance Paid" : b.paymentStatus;
        b.status = b.status === "New" ? "Confirmed" : b.status;
        logAudit(db, {
          userId: "PAYMENT_GATEWAY",
          userName: "Razorpay",
          action: "booking_advance_paid",
          targetId: ref,
          details: `Order: ${razorpay_order_id}, Payment: ${razorpay_payment_id}, Amount: ₹${(paidPaise / 100).toFixed(2)}`,
        });
      }
    } else if (ref && (String(ref).startsWith("INV") || String(ref).startsWith("DS/"))) {
      const v = (db.invoices || []).find((x) => x.id === ref || x.invoiceNumber === ref);
      if (v) {
        if (!v.payments) v.payments = [];
        if (v.payments.some((p) => p.ref === razorpay_payment_id)) {
          return Response.json({
            ok: true,
            verified: true,
            alreadyProcessed: true,
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            amountPaise: paidPaise,
          });
        }
        const remainingTotal = (v.total || 0) - v.payments.reduce((s, p) => s + +p.amt, 0);
        // SEC-07: Never credit full balance if actual paid amount is smaller
        const actualCreditedRupees = paidPaise > 0 ? paidPaise / 100 : remainingTotal;

        v.payments.push({
          amt: actualCreditedRupees,
          date: today,
          method: "Razorpay (Online)",
          ref: razorpay_payment_id,
        });

        const newRemaining = remainingTotal - actualCreditedRupees;
        v.status = newRemaining <= 0 ? "PAID" : "PARTIALLY_PAID";

        logAudit(db, {
          userId: "PAYMENT_GATEWAY",
          userName: "Razorpay",
          action: "invoice_payment_captured",
          targetId: ref,
          details: `Payment: ${razorpay_payment_id}, Credited: ₹${actualCreditedRupees.toFixed(2)}, Remaining: ₹${Math.max(0, newRemaining).toFixed(2)}`,
        });
      }

      // Also reconcile repository record if available
      const repoInv = getInvoiceByNumber(ref);
      if (repoInv) {
        const creditPaise = paidPaise > 0 ? paidPaise : repoInv.balanceAmountPaise || 0;
        repoInv.paidAmountPaise = (repoInv.paidAmountPaise || 0) + creditPaise;
        repoInv.balanceAmountPaise = Math.max(0, (repoInv.totalAmountPaise || 0) - repoInv.paidAmountPaise);
        repoInv.status = repoInv.balanceAmountPaise === 0 ? "PAID" : "PARTIALLY_PAID";
        saveInvoice(repoInv);
      }
    }

    writeDB(db);

    return Response.json({
      ok: true,
      verified: true,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      amountPaise: paidPaise,
    });
  } catch (err) {
    logger.error("Error verifying payment", { error: err.message });
    return Response.json({ error: "Payment verification failed." }, { status: 500 });
  }
}
