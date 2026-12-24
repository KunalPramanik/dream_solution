import { requireAuth } from "../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../lib/auth/rbac-rls.js";
import { findUserById } from "../../../../lib/auth/user-store.js";
import { getPaymentGateway } from "../../../../lib/payments/payment-gateway.js";
import { issueOwnerRefund } from "../../../../lib/payments/payment-service.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const auth = await requireAuth(req, { roles: [Roles.OWNER] });
    if (!auth.ok) return auth.response;

    const actorUser = findUserById(auth.user.id);
    const body = await req.json();
    const { pin, bookingId, paymentIntentId, amountPaise, reason } = body || {};

    const gateway = getPaymentGateway("stripe");
    const refund = await issueOwnerRefund({
      actorUser,
      pin,
      bookingId,
      paymentIntentId,
      amountPaise: amountPaise ? Number(amountPaise) : undefined,
      reason,
      gateway,
    });

    return Response.json({ success: true, refund });
  } catch (err) {
    return Response.json(
      { error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Refund failed." },
      { status: err.status || 500 }
    );
  }
}
