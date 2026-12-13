import { verifyToken, revokeSession } from "../../../../../lib/auth/jwt-session.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const match = authHeader.match(/^Bearer\s+(.*)$/i);
    let token = match ? match[1] : "";
    if (!token) {
      const cookieHeader = req.headers.get("cookie") || "";
      const cMatch = cookieHeader.match(/(?:^|;\s*)(?:ds_session|session)=([^;]+)/);
      if (cMatch) token = decodeURIComponent(cMatch[1]);
    }
    if (token) {
      const decoded = verifyToken(token);
      const sid = decoded?.sessionId || decoded?.sid;
      if (sid) {
        revokeSession(sid);
      }
    }

    return new Response(null, {
      status: 204,
      headers: {
        "Set-Cookie": "ds_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
      },
    });
  } catch {
    return json({ error: "Internal error during logout." }, { status: 500 });
  }
}
