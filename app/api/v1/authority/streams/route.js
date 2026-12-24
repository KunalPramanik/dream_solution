import { getScopedCCTVStreams } from "../../../../../lib/authority/authority-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const venueId = searchParams.get("venueId");

    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const streamsResult = getScopedCCTVStreams(auth.user, venueId);
    return Response.json({ success: true, ...streamsResult });
  } catch (err) {
    const status = err.statusCode || 500;
    return Response.json({ error: "Request failed.", code: err.code || "STREAM_ACCESS_ERROR" }, { status });
  }
}
