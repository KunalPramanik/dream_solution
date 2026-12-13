import { getCommandPaletteConfig } from "../../../../../lib/command/command-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const config = getCommandPaletteConfig();
    return Response.json({ success: true, ...config });
  } catch {
    return Response.json({ error: "Failed to load palette config.", code: "PALETTE_ERROR" }, { status: 500 });
  }
}
