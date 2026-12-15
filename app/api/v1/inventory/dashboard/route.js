import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { getLossAndFaultDashboard } from "../../../../../lib/inventory/loss-fault-service.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.DEO, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;

    const dashboard = getLossAndFaultDashboard(auth.user.role);

    return json({
      success: true,
      dashboard,
    });
  } catch (err) {
    return json({ error: "Error loading inventory loss & fault dashboard." }, { status: 500 });
  }
}
