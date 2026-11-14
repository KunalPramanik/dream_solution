import { getStreamTelemetry } from "../../../../../lib/command/command-service.js";

export async function GET() {
  try {
    const data = getStreamTelemetry();
    return Response.json({ success: true, ...data });
  } catch (err) {
    return Response.json({ error: err.message, code: "TELEMETRY_ERROR" }, { status: 500 });
  }
}
