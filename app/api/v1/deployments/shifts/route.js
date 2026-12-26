import {
  recordShiftEvent,
  listShiftEvents,
  exportShiftComplianceCSV,
} from "../../../../../lib/deployments/shift-tracker.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { resolveDistrictScope, resolveVenueScope } from "../../../../../lib/auth/jurisdiction.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;
    const user = auth.user;

    const { searchParams } = new URL(request.url);
    let staffId = searchParams.get("staffId");
    let venueId = searchParams.get("venueId");
    let district = searchParams.get("district");
    const format = searchParams.get("format");

    // Technicians can only ever query their own shift events.
    if (user.role === Roles.TECHNICIAN) {
      if (staffId && staffId !== user.id) {
        return Response.json({ error: "Forbidden: technicians may only view their own shifts." }, { status: 403 });
      }
      staffId = user.id;
    }

    const districtScope = resolveDistrictScope(user, district);
    if (!districtScope.ok) {
      return Response.json({ error: "District jurisdiction access denied." }, { status: 403 });
    }
    district = districtScope.district;

    const venueScope = resolveVenueScope(user, venueId);
    if (!venueScope.ok) {
      return Response.json({ error: "Venue jurisdiction access denied." }, { status: 403 });
    }
    venueId = venueScope.venueId;

    if (format === "csv") {
      const csv = exportShiftComplianceCSV({ staffId, venueId, district });
      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="shift-compliance-report.csv"',
        },
      });
    }

    const events = listShiftEvents({ staffId, venueId, district });
    return Response.json({ success: true, count: events.length, events });
  } catch (err) {
    console.error("Shift GET error:", err);
    return Response.json({ error: "Unable to fetch shift events.", code: "SHIFT_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;

    const event = recordShiftEvent({
      ...body,
      staffId: actorId,
    });

    return Response.json({ success: true, event }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Invalid shift event payload.", code: "SHIFT_RECORD_FAILED" }, { status: 400 });
  }
}
