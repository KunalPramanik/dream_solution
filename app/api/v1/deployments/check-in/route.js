import { recordCheckIn, evaluateGeofence, listCheckIns } from "../../../../../lib/deployments/venue-registry.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const staffId = searchParams.get("staffId");
    const venueId = searchParams.get("venueId");

    const history = listCheckIns({ staffId, venueId });
    return Response.json({ success: true, count: history.length, checkIns: history });
  } catch (err) {
    return Response.json({ error: err.message, code: "CHECKIN_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const actorRole = request.headers.get("x-user-role") || "technician";
    const ipAddress = request.headers.get("x-forwarded-for") || "127.0.0.1";

    if (body.action === "evaluate_only") {
      const evaluation = evaluateGeofence({
        venueId: body.venueId,
        staffId: body.staffId,
        latitude: body.latitude,
        longitude: body.longitude,
        gpsAccuracyMeters: body.gpsAccuracyMeters,
        isMock: body.isMock,
      });
      return Response.json({ success: true, evaluation });
    }

    const checkIn = recordCheckIn({
      staffId: body.staffId,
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
    return Response.json({ error: err.message, code: "CHECKIN_FAILED" }, { status: 400 });
  }
}
