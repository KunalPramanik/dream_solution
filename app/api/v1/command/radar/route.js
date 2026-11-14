import {
  getStaffLiveRadar,
  triggerEmergencySos,
  clearEmergencySos,
} from "../../../../../lib/command/command-service.js";

export async function GET() {
  try {
    const data = getStaffLiveRadar();
    return Response.json({ success: true, ...data });
  } catch (err) {
    return Response.json({ error: err.message, code: "RADAR_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, staffId, venueId, latitude, longitude, message } = body;

    if (!staffId) {
      return Response.json({ error: "staffId is required.", code: "MISSING_STAFF_ID" }, { status: 400 });
    }

    if (action === "CLEAR") {
      const cleared = clearEmergencySos(staffId);
      return Response.json({ success: cleared, cleared });
    }

    const result = triggerEmergencySos({
      staffId,
      venueId,
      latitude,
      longitude,
      message,
    });

    return Response.json({ success: true, ...result }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message, code: "SOS_ERROR" }, { status: 500 });
  }
}
