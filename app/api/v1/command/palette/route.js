import { getCommandPaletteConfig } from "../../../../../lib/command/command-service.js";

export async function GET() {
  try {
    const config = getCommandPaletteConfig();
    return Response.json({ success: true, ...config });
  } catch (err) {
    return Response.json({ error: err.message, code: "PALETTE_ERROR" }, { status: 500 });
  }
}
