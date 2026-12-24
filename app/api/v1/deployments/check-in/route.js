import { recordCheckIn, evaluateGeofence, listCheckIns } from "../../../../../lib/deployments/venue-registry.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const staffId = searchParams.get("staffId");
    const venueId = searchParams.get("venueId");

    const history = listCheckIns({ staffId, venueId });
    return Response.json({ success: true, count: history.length, checkIns: history });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "CHECKIN_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorRole = auth.user.role;
    const ipAddress = request.headers.get("x-forwarded-for") || "127.0.0.1";
    const staffId = body.staffId || auth.user.id;

    if (body.action === "evaluate_only") {
      const evaluation = evaluateGeofence({
        venueId: body.venueId,
        staffId,
        latitude: body.latitude,
        longitude: body.longitude,
        gpsAccuracyMeters: body.gpsAccuracyMeters,
        isMock: body.isMock,
      });
      return Response.json({ success: true, evaluation });
    }

    const checkIn = recordCheckIn({
      staffId,
      venueId: body.venueId,
      latitude: body.latitude,
      longitude: body.longitude,
      gpsAccuracyMeters: body.gpsAccuracyMeters,
      isMock: body.isMock,
      override: body.override,
      overrideReason: body.overrideReason,
      actorRole,
      ipAddress,
    });

    return Response.json({ success: true, checkIn });
  } catch (err) {
    return Response.json({ error: "Request failed.", code: "CHECKIN_FAILED" }, { status: 400 });
  }
}
