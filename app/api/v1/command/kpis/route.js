import { getCommandHubKPIs } from "../../../../../lib/command/command-service.js";

export async function GET() {
  try {
    const data = getCommandHubKPIs();
    return Response.json({ success: true, ...data });
  } catch (err) {
    return Response.json({ error: err.message, code: "COMMAND_KPIS_ERROR" }, { status: 500 });
  }
}
