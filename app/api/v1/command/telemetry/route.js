import { getStreamTelemetry } from "../../../../../lib/command/command-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const data = getStreamTelemetry();
    return Response.json({ success: true, ...data });
  } catch {
    return Response.json({ error: "Failed to load telemetry.", code: "TELEMETRY_ERROR" }, { status: 500 });
  }
}
