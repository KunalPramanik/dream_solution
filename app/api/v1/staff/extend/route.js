import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { extendStaffValidity } from "../../../../../lib/staff/staff-store.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    if (!caller || (caller.role !== Roles.OWNER && caller.role !== Roles.TECHNICAL_ADMIN)) {
      return json({ error: "Only Owner or Technical Admin can extend validity passes." }, { status: 403 });
    }

    const body = await req.json();
    const { staffId, additionalDays = 7 } = body;

    if (!staffId) {
      return json({ error: "staffId is required." }, { status: 400 });
    }

    const result = extendStaffValidity(staffId, additionalDays, caller.id);

    return json({
      success: true,
      message: `Pass extended by ${additionalDays} days. Active until: ${result.extendedUntil}`,
      data: result,
    });
  } catch (err) {
    return json({ error: err.message || "Error extending staff validity." }, { status: 500 });
  }
}
