import {
  logOnSiteFault,
  listFaultLogs,
  listDispatchRequests,
  updateDispatchStatus,
} from "../../../../../lib/deployments/on-site-fault.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { resolveDistrictScope, resolveVenueScope } from "../../../../../lib/auth/jurisdiction.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;
    const user = auth.user;

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const requestedVenueId = searchParams.get("venueId");
    const requestedDistrict = searchParams.get("district");
    const status = searchParams.get("status");

    const districtScope = resolveDistrictScope(user, requestedDistrict);
    if (!districtScope.ok) {
      return Response.json({ error: "District jurisdiction access denied." }, { status: 403 });
    }
    const district = districtScope.district;

    const venueScope = resolveVenueScope(user, requestedVenueId);
    if (!venueScope.ok) {
      return Response.json({ error: "Venue jurisdiction access denied." }, { status: 403 });
    }
    const venueId = venueScope.venueId;

    if (type === "dispatch") {
      let requests = listDispatchRequests({ venueId, status });
      if (district) {
        requests = requests.filter(
          (r) =>
            String(r.district || "")
              .trim()
              .toLowerCase() === String(district).trim().toLowerCase()
        );
      }
      if (user.role === Roles.TECHNICIAN) {
        requests = requests.filter((r) => r.requestedBy === user.id);
      }
      return Response.json({ success: true, count: requests.length, dispatchRequests: requests });
    }

    let faults = listFaultLogs({ venueId, district });
    if (district) {
      faults = faults.filter(
        (f) =>
          String(f.district || "")
            .trim()
            .toLowerCase() === String(district).trim().toLowerCase()
      );
    }
    if (user.role === Roles.TECHNICIAN) {
      faults = faults.filter((f) => f.reportedBy === user.id);
    }
    return Response.json({ success: true, count: faults.length, faults });
  } catch (err) {
    console.error("Faults GET error:", err);
    return Response.json({ error: "Unable to fetch fault records.", code: "FAULT_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;

    if (body.action === "update_dispatch") {
      const allowedDispatchRoles = [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER];
      if (!allowedDispatchRoles.includes(auth.user.role)) {
        return Response.json(
          { error: "Forbidden: dispatch updates require owner, admin, or stock manager role." },
          { status: 403 }
        );
      }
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
    return Response.json(
      { error: "Invalid fault operation payload.", code: "FAULT_OPERATION_FAILED" },
      { status: 400 }
    );
  }
}
