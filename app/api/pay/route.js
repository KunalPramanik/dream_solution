import { logger } from "../../../lib/logging/logger.js";
import { resolveRazorpayPaymentTarget, saveRazorpayOrder } from "../../../lib/payments/razorpay-orders.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { ref, customerName, customerMobile } = body || {};
    const id = process.env.RAZORPAY_KEY_ID;
    const sec = process.env.RAZORPAY_KEY_SECRET;

    // Never trust a client-supplied amount: resolve it from server-side records.
    const target = resolveRazorpayPaymentTarget(ref);
    if (!target.ok) {
      return Response.json({ error: target.error }, { status: target.status });
    }

    if (!id || !sec) {
      return Response.json(
        {
          demo: true,
          message:
            "Payment gateway is in demo mode. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local to accept live UPI and card payments.",
          ref: target.ref,
          amount: target.amountPaise / 100,
        },
        { status: 200 }
      );
    }

    const orderData = {
      amount: target.amountPaise,
      currency: "INR",
      receipt: target.ref.slice(0, 40),
      notes: {
        ref: target.ref,
        customerName: String(customerName || "").slice(0, 120),
        customerMobile: String(customerMobile || "").slice(0, 20),
      },
    };

    const r = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(id + ":" + sec).toString("base64"),
      },
      body: JSON.stringify(orderData),
    });

    if (!r.ok) {
      logger.error("Razorpay order creation failed", { status: r.status });
      return Response.json({ error: "Failed to create payment order." }, { status: 502 });
    }

    const order = await r.json();
    if (!order || !order.id || Number(order.amount) !== target.amountPaise) {
      logger.error("Razorpay order response mismatch", { orderId: order?.id, expected: target.amountPaise });
      return Response.json({ error: "Payment gateway returned an unexpected order amount." }, { status: 502 });
    }

    saveRazorpayOrder(order.id, { ref: target.ref, amountPaise: target.amountPaise });

    return Response.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: id,
      ref: target.ref,
    });
  } catch (err) {
    logger.error("Error creating payment order", { error: err.message });
    return Response.json({ error: "Unable to initiate payment." }, { status: 500 });
  }
}
