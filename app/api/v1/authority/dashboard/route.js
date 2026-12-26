import { getAuthorityDashboard } from "../../../../../lib/authority/authority-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const dashboard = getAuthorityDashboard(auth.user);
    return Response.json({ success: true, dashboard });
  } catch (err) {
    const status = err.statusCode || 500;
    return Response.json({ error: "Request failed.", code: err.code || "AUTHORITY_DASHBOARD_ERROR" }, { status });
  }
}
