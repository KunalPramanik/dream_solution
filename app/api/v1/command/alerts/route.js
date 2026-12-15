import {
  listAlerts,
  createAlert,
  getUnseenAlertCount,
} from "../../../../../lib/alerts/alert-center.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

const ALERT_WRITE_ROLES = [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER];

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get("unreadOnly") === "true";
    const severity = searchParams.get("severity");
    const district = searchParams.get("district");
    const limit = parseInt(searchParams.get("limit") || "50", 10);

    const alerts = listAlerts({ unreadOnly, severity, district, limit });
    const unseenCount = getUnseenAlertCount(district);

    return Response.json({
      success: true,
      unseenCount,
      count: alerts.length,
      alerts,
    });
  } catch {
    return Response.json({ error: "Failed to fetch alerts.", code: "ALERTS_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: ALERT_WRITE_ROLES });
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const alert = createAlert(body);
    return Response.json({ success: true, alert }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message || "Invalid alert payload.", code: "ALERT_CREATE_ERROR" }, { status: 400 });
  }
}
