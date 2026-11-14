import { processOfflineSyncBatch } from "../../../../../lib/deployments/shift-tracker.js";

export async function POST(request) {
  try {
    const body = await request.json();
    const staffId = request.headers.get("x-user-id") || body.staffId;
    const deviceId = request.headers.get("x-device-id") || body.deviceId || "UNKNOWN-DEVICE";

    if (!body.events || !Array.isArray(body.events)) {
      return Response.json(
        { error: "Payload must contain an array of 'events'.", code: "INVALID_BATCH_FORMAT" },
        { status: 400 }
      );
    }

    const syncResults = processOfflineSyncBatch({
      deviceId,
      staffId,
      events: body.events,
    });

    return Response.json({ success: true, syncResults });
  } catch (err) {
    return Response.json({ error: err.message, code: "OFFLINE_SYNC_FAILED" }, { status: 400 });
  }
}
