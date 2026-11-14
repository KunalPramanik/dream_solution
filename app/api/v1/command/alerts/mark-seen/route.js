import {
  markAlertSeen,
  markAllAlertsSeen,
  getUnseenAlertCount,
} from "../../../../../../lib/alerts/alert-center.js";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { alertId, all = false } = body;

    if (all || !alertId) {
      const markedCount = markAllAlertsSeen();
      return Response.json({
        success: true,
        markedAll: true,
        markedCount,
        remainingUnseen: getUnseenAlertCount(),
      });
    }

    const success = markAlertSeen(alertId);
    if (!success) {
      return Response.json({ error: "Alert not found.", code: "ALERT_NOT_FOUND" }, { status: 404 });
    }

    return Response.json({
      success: true,
      alertId,
      remainingUnseen: getUnseenAlertCount(),
    });
  } catch (err) {
    return Response.json({ error: err.message, code: "MARK_SEEN_ERROR" }, { status: 500 });
  }
}
