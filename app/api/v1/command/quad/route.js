import { getQuadLiveFeeds } from "../../../../../lib/command/command-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode") || "DEMO";
    const data = getQuadLiveFeeds({ mode });
    return Response.json({ success: true, ...data });
  } catch {
    return Response.json({ error: "Failed to load quad feeds.", code: "QUAD_FEEDS_ERROR" }, { status: 500 });
  }
}
