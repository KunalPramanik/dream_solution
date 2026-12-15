import { searchLocations, resolvePin } from "../../../../../lib/geo/geo-search-engine.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const pin = searchParams.get("pin");
    const query = searchParams.get("q") || searchParams.get("query");
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    // If 6-digit PIN is provided, do instant PIN auto-resolution
    if (pin && /^\d{6}$/.test(pin.trim())) {
      const pinResult = resolvePin(pin.trim());
      if (!pinResult) {
        return json({ success: false, message: `PIN ${pin} not found in master dataset.` }, { status: 404 });
      }
      return json({ success: true, mode: "pin", data: pinResult });
    }

    if (!query || query.trim().length < 2) {
      return json({ error: "Query parameter 'q' must be at least 2 characters." }, { status: 400 });
    }

    const t0 = performance.now();
    const results = searchLocations(query.trim(), limit);
    const elapsedMs = (performance.now() - t0).toFixed(2);

    return json({
      success: true,
      query: query.trim(),
      count: results.length,
      elapsedMs: Number(elapsedMs),
      results,
    });
  } catch (err) {
    return json({ error: "Error executing geo search." }, { status: 500 });
  }
}
