import { getPaymentGateway } from "../../../../../lib/payments/payment-gateway.js";
import { processStripeWebhookEvent } from "../../../../../lib/payments/payment-service.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("stripe-signature");
    const gateway = getPaymentGateway("stripe");

    const sigCheck = gateway.verifyWebhookSignature(rawBody, signature);
    if (!sigCheck.valid) {
      return Response.json({ error: "Invalid Stripe webhook signature.", reason: sigCheck.reason }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    const result = processStripeWebhookEvent(event);
    if (!result.ok) {
      return Response.json(result, { status: result.status || 422 });
    }
    return Response.json(result, { status: 200 });
  } catch {
    return Response.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
