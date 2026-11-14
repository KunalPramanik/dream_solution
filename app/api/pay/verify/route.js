import crypto from "crypto";
import { readDB, writeDB, logAudit } from "../../../../lib/server";
import { getTodayIST } from "../../../../lib/time";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, ref } = await req.json();
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return Response.json({ error: "Missing payment credentials." }, { status: 400 });
    }

    if (!secret) {
      // In demo mode without keys, acknowledge for testing
      return Response.json({ ok: true, verified: false, demo: true, message: "Demo payment verified." });
    }

    const payload = razorpay_order_id + "|" + razorpay_payment_id;
    const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");

    if (expected !== razorpay_signature) {
      return Response.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    // Payment signature is valid! Update booking or invoice on server
    const db = readDB();
    const today = getTodayIST();

    if (ref && String(ref).startsWith("BK")) {
      const b = (db.book || []).find((x) => x.id === ref);
      if (b) {
        b.paymentStatus = "Advance Paid";
        b.status = b.status === "New" ? "Confirmed" : b.status;
        logAudit(db, {
          userId: "PAYMENT_GATEWAY",
          userName: "Razorpay",
          action: "booking_advance_paid",
          targetId: ref,
          details: `Order: ${razorpay_order_id}, Payment: ${razorpay_payment_id}`,
        });
      }
    } else if (ref && String(ref).startsWith("INV")) {
      const v = (db.invoices || []).find((x) => x.id === ref);
      if (v) {
        if (!v.payments) v.payments = [];
        // fetch order amount or record payment
        v.payments.push({
          amt: v.total - v.payments.reduce((s, p) => s + +p.amt, 0),
          date: today,
          method: "Razorpay (Online)",
          ref: razorpay_payment_id,
        });
        logAudit(db, {
          userId: "PAYMENT_GATEWAY",
          userName: "Razorpay",
          action: "invoice_payment_captured",
          targetId: ref,
          details: `Payment: ${razorpay_payment_id}`,
        });
      }
    }

    writeDB(db);

    return Response.json({
      ok: true,
      verified: true,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
    });
  } catch (err) {
    console.error("Error verifying payment:", err);
    return Response.json({ error: "Payment verification failed." }, { status: 500 });
  }
}
