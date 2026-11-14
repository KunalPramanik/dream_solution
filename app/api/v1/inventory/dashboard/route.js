import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { getLossAndFaultDashboard } from "../../../../../lib/inventory/loss-fault-service.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    const caller = decoded?.sub ? findUserById(decoded.sub) : null;
    const role = caller?.role || Roles.TECHNICIAN;

    const dashboard = getLossAndFaultDashboard(role);

    return json({
      success: true,
      dashboard,
    });
  } catch (err) {
    return json({ error: "Error loading inventory loss & fault dashboard." }, { status: 500 });
  }
}
