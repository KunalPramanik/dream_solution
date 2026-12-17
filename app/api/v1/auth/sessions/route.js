import { listUserSessions, revokeSession, revokeDeviceSession } from "../../../../../lib/auth/jwt-session.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, { allowIncompleteGate: true });
    if (!auth.ok) return auth.response;

    const sessions = listUserSessions(auth.user.id);
    return json({
      status: "OK",
      sessions,
    });
  } catch (err) {
    return json({ error: "Internal error listing sessions." }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const auth = await requireAuth(req, { allowIncompleteGate: true });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    const deviceId = searchParams.get("deviceId");
    const revokeAll = searchParams.get("all") === "1" || searchParams.get("all") === "true";

    if (revokeAll) {
      const ownSessions = listUserSessions(auth.user.id);
      for (const s of ownSessions) {
        revokeSession(s.sessionId);
      }
      return json({
        status: "OK",
        revokedCount: ownSessions.length,
        message: "Logged out from all active devices.",
      });
    } else if (sessionId) {
      const ownSessions = listUserSessions(auth.user.id);
      const isOwned = ownSessions.some((s) => s.sessionId === sessionId);
      if (!isOwned) {
        return json({ error: "Session not found or not owned by user." }, { status: 403 });
      }
      revokeSession(sessionId);
    } else if (deviceId) {
      revokeDeviceSession(auth.user.id, deviceId);
    } else {
      return json({ error: "sessionId or deviceId required." }, { status: 400 });
    }

    return json({
      status: "OK",
      message: "Session revoked successfully.",
    });
  } catch (err) {
    return json({ error: "Internal error revoking session." }, { status: 500 });
  }
}
