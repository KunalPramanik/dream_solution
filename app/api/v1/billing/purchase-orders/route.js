import { createPurchaseOrder, listPurchaseOrders } from "../../../../../lib/billing/repairs-vendors.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get("vendorId");
    const status = searchParams.get("status");

    const orders = listPurchaseOrders({ vendorId, status });
    return Response.json({ success: true, count: orders.length, purchaseOrders: orders });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "PO_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;

    const po = createPurchaseOrder({
      vendorId: body.vendorId,
      items: body.items,
      expectedDeliveryDate: body.expectedDeliveryDate,
      actorId,
    });

    return Response.json({ success: true, purchaseOrder: po }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Request failed.", code: "PO_CREATION_FAILED" }, { status: 400 });
  }
}
