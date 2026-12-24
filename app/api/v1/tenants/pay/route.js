import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { readDB } from "../../../../../lib/server.js";
import { getPaymentGateway } from "../../../../../lib/payments/payment-gateway.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  try {
    // Tenant ID comes strictly from server session, never from browser body
    const sessionTenantId = auth.user?.tenantId;
    if (!sessionTenantId) {
      return Response.json({ error: "No tenant session bound." }, { status: 403 });
    }
    const db = readDB();
    const tenant = (db.tenants || []).find((t) => t.id === sessionTenantId);
    const plan = tenant ? (db.rentalPlans || []).find((p) => p.id === tenant.planId) : null;
    if (!tenant || !plan) {
      return Response.json({ error: "Tenant or rental plan not found." }, { status: 404 });
    }

    const gateway = getPaymentGateway();
    const session = await gateway.createCheckoutSession({
      bookingRef: `TENANT-${tenant.id}`,
      amountPaise: plan.pricePaise,
      currency: "INR",
      description: `${plan.name} (${plan.period}) Portal Rental`,
      idempotencyKey: `tenant_${tenant.id}_${plan.id}`,
    });
    return Response.json({ sessionId: session.id, url: session.url, amountPaise: plan.pricePaise });
  } catch (err) {
    return Response.json(
      { error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Tenant payment failed." },
      { status: err.status || 500 }
    );
  }
}
