import { getPaymentGateway } from "../../../../lib/payments/payment-gateway.js";
import { resolveAuthoritativeBookingAmountPaise } from "../../../../lib/payments/payment-service.js";
import { readDB } from "../../../../lib/server.js";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const bookingRef = searchParams.get("bookingRef")?.trim();
    if (!bookingRef) {
      return Response.json({ error: "bookingRef is required." }, { status: 400 });
    }
    const db = readDB();
    const booking = (db.book || []).find((b) => b.id === bookingRef);
    if (!booking) {
      return Response.json({ error: "Booking not found." }, { status: 404 });
    }
    // Return page only shows authoritative DB status updated by webhook (PAYMENTS.md §3)
    return Response.json({
      bookingRef: booking.id,
      paymentStatus: booking.paymentStatus || "Pending",
      bookingStatus: booking.status || "New",
      webhookConfirmed: booking.paymentStatus === "Advance Paid",
    });
  } catch {
    return Response.json({ error: "Unable to check payment status." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const bookingRef = String(body?.bookingRef || "").trim();
    if (!bookingRef) {
      return Response.json({ error: "bookingRef is required." }, { status: 400 });
    }

    // Server resolves authoritative amount in paise; client-submitted prices are ignored
    const { amountPaise, currency } = resolveAuthoritativeBookingAmountPaise(bookingRef);
    const gateway = getPaymentGateway("stripe");
    const session = await gateway.createCheckoutSession({
      bookingRef,
      amountPaise,
      currency,
      description: `M/S Dream Solutions Booking ${bookingRef}`,
      successUrl: body?.successUrl,
      cancelUrl: body?.cancelUrl,
      idempotencyKey: body?.idempotencyKey || `chk_${bookingRef}_${amountPaise}`,
    });

    return Response.json({
      sessionId: session.id,
      url: session.url,
      amountPaise,
      currency,
    });
  } catch (err) {
    return Response.json(
      {
        error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Payment session failed.",
        code: err.code || "PAYMENT_ERROR",
      },
      { status: err.status || 500 }
    );
  }
}
