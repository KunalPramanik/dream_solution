import { getScopedCCTVStreams } from "../../../../../lib/authority/authority-service.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const venueId = searchParams.get("venueId");

    const actorId = request.headers.get("x-user-id");
    const roleHeader = request.headers.get("x-user-role");
    const jurisdictionHeader = request.headers.get("x-user-jurisdiction");

    let user = actorId ? findUserById(actorId) : null;

    if (!user) {
      if (roleHeader) {
        user = {
          id: actorId || "DS-AUTH-01",
          role: roleHeader,
          jurisdiction: jurisdictionHeader ? JSON.parse(jurisdictionHeader) : {},
        };
      } else {
        return Response.json(
          { error: "Authentication required to access CCTV streams.", code: "UNAUTHORIZED" },
          { status: 401 }
        );
      }
    }

    const streamsResult = getScopedCCTVStreams(user, venueId);
    return Response.json({ success: true, ...streamsResult });
  } catch (err) {
    const status = err.statusCode || 500;
    return Response.json({ error: err.message, code: err.code || "STREAM_ACCESS_ERROR" }, { status });
  }
}
