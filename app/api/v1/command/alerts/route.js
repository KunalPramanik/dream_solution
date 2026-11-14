import {
  listAlerts,
  createAlert,
  getUnseenAlertCount,
} from "../../../../../lib/alerts/alert-center.js";

export async function GET(request) {
  try {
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
  } catch (err) {
    return Response.json({ error: err.message, code: "ALERTS_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const alert = createAlert(body);
    return Response.json({ success: true, alert }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message, code: "ALERT_CREATE_ERROR" }, { status: 400 });
  }
}
