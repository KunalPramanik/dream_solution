import { verifyToken, listUserSessions, revokeSession, revokeDeviceSession } from "../../../../../lib/auth/jwt-session.js";

const json = (data, init) => Response.json(data, init);

function getAuthUser(req) {
  const authHeader = req.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.*)$/i);
  if (!match) return null;
  return verifyToken(match[1]);
}

export async function GET(req) {
  try {
    const user = getAuthUser(req);
    if (!user || !user.sub) {
      return json({ error: "Unauthorized." }, { status: 401 });
    }

    const sessions = listUserSessions(user.sub);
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
    const user = getAuthUser(req);
    if (!user || !user.sub) {
      return json({ error: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    const deviceId = searchParams.get("deviceId");

    if (sessionId) {
      revokeSession(sessionId);
    } else if (deviceId) {
      revokeDeviceSession(user.sub, deviceId);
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
