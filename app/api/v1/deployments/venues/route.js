import { registerVenue, listVenues, getVenueById } from "../../../../../lib/deployments/venue-registry.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const venueId = searchParams.get("venueId");
    const district = searchParams.get("district");
    const scenario = searchParams.get("scenario");

    if (venueId) {
      const venue = getVenueById(venueId);
      if (!venue) {
        return Response.json({ error: "Venue not found", code: "VENUE_NOT_FOUND" }, { status: 404 });
      }
      return Response.json({ success: true, venue });
    }

    const venues = listVenues({ district, scenario });
    return Response.json({ success: true, count: venues.length, venues });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "VENUE_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.DEO],
    });
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const venue = registerVenue({
      ...body,
      actorId: auth.user.id,
    });

    return Response.json({ success: true, venue }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Request failed.", code: "VENUE_REGISTRATION_FAILED" }, { status: 400 });
  }
}
