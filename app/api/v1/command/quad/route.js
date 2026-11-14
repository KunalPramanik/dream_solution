import { getQuadLiveFeeds } from "../../../../../lib/command/command-service.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode") || "DEMO";
    const data = getQuadLiveFeeds({ mode });
    return Response.json({ success: true, ...data });
  } catch (err) {
    return Response.json({ error: err.message, code: "QUAD_FEEDS_ERROR" }, { status: 500 });
  }
}
