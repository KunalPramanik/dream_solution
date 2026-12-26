import { session } from "../../../lib/server";
export async function GET(req) {
  const s = session(req);
  if (!s || s.role !== "owner") return Response.json({ error: "forbidden" }, { status: 403 });
  const q = new URL(req.url).searchParams.get("q") || "";
  if (q.length < 3) return Response.json({ results: [] });
  const r = await fetch(
    "https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&q=" + encodeURIComponent(q),
    { headers: { "User-Agent": "DreamSolutionsPortal/1.0" } }
  )
    .then((x) => x.json())
    .catch(() => []);
  return Response.json({ results: r.map((x) => ({ name: x.display_name, lat: +x.lat, lng: +x.lon })) });
}
