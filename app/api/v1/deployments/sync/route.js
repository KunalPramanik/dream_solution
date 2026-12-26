import { processOfflineSyncBatch } from "../../../../../lib/deployments/shift-tracker.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const staffId = auth.user.id;
    const deviceId = body.deviceId || `DEVICE-${staffId}`;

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
    return Response.json({ error: "Request failed.", code: "OFFLINE_SYNC_FAILED" }, { status: 400 });
  }
}
