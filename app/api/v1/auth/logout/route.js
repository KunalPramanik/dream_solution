import { verifyToken, revokeSession } from "../../../../../lib/auth/jwt-session.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const match = authHeader.match(/^Bearer\s+(.*)$/i);
    if (match) {
      const decoded = verifyToken(match[1]);
      if (decoded && decoded.sid) {
        revokeSession(decoded.sid);
      }
    }

    return new Response(null, { status: 204 });
  } catch (err) {
    return json({ error: "Internal error during logout." }, { status: 500 });
  }
}
