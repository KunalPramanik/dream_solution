import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { requireActiveGate } from "../../../../../lib/auth/gate-state-machine.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication session required." }, { status: 401 });
    }

    const user = findUserById(decoded.sub);
    if (!user) {
      return json({ error: "User not found." }, { status: 404 });
    }

    // Server-side Gate Enforcement Guard
    const gateCheck = requireActiveGate(user);
    if (!gateCheck.allowed) {
      return json(
        {
          error: gateCheck.message,
          code: gateCheck.code,
          currentState: gateCheck.currentState,
          progress: gateCheck.progress,
          redirect: gateCheck.redirect,
        },
        { status: gateCheck.status }
      );
    }

    // Only accounts in ACTIVE state can reach this payload
    return json({
      success: true,
      data: {
        systemName: "M/S Dream Solutions Ops Command",
        user: {
          id: user.id,
          name: user.name,
          role: user.role,
          jurisdiction: user.jurisdiction,
        },
        stats: {
          activeJobs: 14,
          cctvFeedsOnline: 48,
          unitsDeployed: 124,
        },
      },
    });
  } catch (err) {
    return json({ error: "Server error." }, { status: 500 });
  }
}
