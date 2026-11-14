import { globalSearch } from "../../../../../lib/command/command-service.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query") || searchParams.get("q") || "";
    const type = searchParams.get("type");

    const searchResults = globalSearch({ query, type });
    return Response.json({ success: true, ...searchResults });
  } catch (err) {
    return Response.json({ error: err.message, code: "SEARCH_ERROR" }, { status: 500 });
  }
}
