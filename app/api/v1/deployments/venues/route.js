import { registerVenue, listVenues, getVenueById } from "../../../../../lib/deployments/venue-registry.js";
import { requireActiveGate } from "../../../../../lib/auth/gate-state-machine.js";

export async function GET(request) {
  try {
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
    return Response.json({ error: err.message, code: "VENUE_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization");
    const userRole = request.headers.get("x-user-role") || "admin";
    const actorId = request.headers.get("x-user-id") || "DS-OWNER-01";

    const body = await request.json();
    const venue = registerVenue({
      ...body,
      actorId,
    });

    return Response.json({ success: true, venue }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message, code: "VENUE_REGISTRATION_FAILED" }, { status: 400 });
  }
}
