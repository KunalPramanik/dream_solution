import {
  createPurchaseOrder,
  listPurchaseOrders,
} from "../../../../../lib/billing/repairs-vendors.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const vendorId = searchParams.get("vendorId");
    const status = searchParams.get("status");

    const orders = listPurchaseOrders({ vendorId, status });
    return Response.json({ success: true, count: orders.length, purchaseOrders: orders });
  } catch (err) {
    return Response.json({ error: err.message, code: "PO_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const actorId = request.headers.get("x-user-id") || "DS-OWNER-01";

    const po = createPurchaseOrder({
      vendorId: body.vendorId,
      items: body.items,
      expectedDeliveryDate: body.expectedDeliveryDate,
      actorId,
    });

    return Response.json({ success: true, purchaseOrder: po }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message, code: "PO_CREATION_FAILED" }, { status: 400 });
  }
}
