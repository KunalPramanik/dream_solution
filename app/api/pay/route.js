export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const { amount, ref, customerName, customerMobile } = await req.json();
    const id = process.env.RAZORPAY_KEY_ID;
    const sec = process.env.RAZORPAY_KEY_SECRET;

    if (!amount || amount <= 0) {
      return Response.json({ error: "Invalid payment amount." }, { status: 400 });
    }

    if (!id || !sec) {
      return Response.json({
        demo: true,
        message: "Payment gateway is in demo mode. Configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local to accept live UPI and card payments.",
        ref,
        amount,
      });
    }

    const orderData = {
      amount: Math.round(Number(amount) * 100), // Razorpay expects amount in paise
      currency: "INR",
      receipt: String(ref || "REF").slice(0, 40),
      notes: {
        ref: String(ref || ""),
        customerName: String(customerName || ""),
        customerMobile: String(customerMobile || ""),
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
      const errBody = await r.json().catch(() => ({}));
      return Response.json({ error: errBody.error?.description || "Failed to create payment order." }, { status: 500 });
    }

    const order = await r.json();
    return Response.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: id,
      ref,
    });
  } catch (err) {
    console.error("Error creating payment order:", err);
    return Response.json({ error: "Unable to initiate payment." }, { status: 500 });
  }
}
