import { globalSearch } from "../../../../../lib/command/command-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query") || searchParams.get("q") || "";
    const type = searchParams.get("type");

    const searchResults = globalSearch({ query, type });
    return Response.json({ success: true, ...searchResults });
  } catch {
    return Response.json({ error: "Global search failed.", code: "SEARCH_ERROR" }, { status: 500 });
  }
}
