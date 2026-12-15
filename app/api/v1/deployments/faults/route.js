import {
  logOnSiteFault,
  listFaultLogs,
  listDispatchRequests,
  updateDispatchStatus,
} from "../../../../../lib/deployments/on-site-fault.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const venueId = searchParams.get("venueId");
    const district = searchParams.get("district");
    const status = searchParams.get("status");

    if (type === "dispatch") {
      const requests = listDispatchRequests({ venueId, status });
      return Response.json({ success: true, count: requests.length, dispatchRequests: requests });
    }

    const faults = listFaultLogs({ venueId, district });
    return Response.json({ success: true, count: faults.length, faults });
  } catch (err) {
    return Response.json({ error: err.message, code: "FAULT_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;

    if (body.action === "update_dispatch") {
      const updated = updateDispatchStatus({
        dispatchId: body.dispatchId,
        status: body.status,
        dispatchedSerial: body.dispatchedSerial,
        actorId,
        notes: body.notes,
      });
      return Response.json({ success: true, dispatchRequest: updated });
    }

    // Default: log fault
    const result = logOnSiteFault({
      venueId: body.venueId,
      assetSerial: body.assetSerial,
      faultStatus: body.faultStatus,
      reportedBy: actorId,
      notes: body.notes,
      photoUrl: body.photoUrl,
      latitude: body.latitude,
      longitude: body.longitude,
    });

    return Response.json({ success: true, ...result }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message, code: "FAULT_OPERATION_FAILED" }, { status: 400 });
  }
}
