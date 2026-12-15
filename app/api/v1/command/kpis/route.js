import { getCommandHubKPIs } from "../../../../../lib/command/command-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;
    const data = getCommandHubKPIs();
    return Response.json({ success: true, ...data });
  } catch {
    return Response.json({ error: "Failed to fetch Command Hub KPIs.", code: "COMMAND_KPIS_ERROR" }, { status: 500 });
  }
}
