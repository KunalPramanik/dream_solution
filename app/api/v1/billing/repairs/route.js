import {
  registerVendor,
  listVendors,
  createRepairTicket,
  updateRepairTicket,
  getAssetRepairCostHistory,
  listRepairTickets,
} from "../../../../../lib/billing/repairs-vendors.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const assetSerial = searchParams.get("assetSerial");
    const status = searchParams.get("status");

    if (type === "vendors") {
      const vendors = listVendors();
      return Response.json({ success: true, count: vendors.length, vendors });
    }

    if (assetSerial && type === "history") {
      const history = getAssetRepairCostHistory(assetSerial);
      return Response.json({ success: true, history });
    }

    const tickets = listRepairTickets({ assetSerial, status });
    return Response.json({ success: true, count: tickets.length, tickets });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "REPAIRS_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;

    if (body.action === "register_vendor") {
      const vendor = registerVendor(body);
      return Response.json({ success: true, vendor }, { status: 201 });
    }

    if (body.action === "update_ticket") {
      const updated = updateRepairTicket({
        ticketId: body.ticketId,
        status: body.status,
        actualCostPaise: body.actualCostPaise,
        returnCondition: body.returnCondition,
        vendorInvoiceNo: body.vendorInvoiceNo,
        notes: body.notes,
        actorId,
      });
      return Response.json({ success: true, ticket: updated });
    }

    // Default: create repair ticket
    const ticket = createRepairTicket({
      assetSerial: body.assetSerial,
      vendorId: body.vendorId,
      faultDescription: body.faultDescription,
      estimatedCostPaise: body.estimatedCostPaise,
      priority: body.priority,
      actorId,
    });

    return Response.json({ success: true, ticket }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Request failed.", code: "REPAIR_OPERATION_FAILED" }, { status: 400 });
  }
}
