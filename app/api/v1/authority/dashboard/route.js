import { getAuthorityDashboard } from "../../../../../lib/authority/authority-service.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const actorId = request.headers.get("x-user-id");
    const roleHeader = request.headers.get("x-user-role");
    const jurisdictionHeader = request.headers.get("x-user-jurisdiction");

    let user = actorId ? findUserById(actorId) : null;

    if (!user) {
      if (roleHeader) {
        user = {
          id: actorId || "DS-AUTH-01",
          role: roleHeader,
          jurisdiction: jurisdictionHeader ? JSON.parse(jurisdictionHeader) : {},
        };
      } else {
        return Response.json(
          { error: "Authentication required to access authority dashboard.", code: "UNAUTHORIZED" },
          { status: 401 }
        );
      }
    }

    const dashboard = getAuthorityDashboard(user);
    return Response.json({ success: true, dashboard });
  } catch (err) {
    const status = err.statusCode || 500;
    return Response.json({ error: err.message, code: err.code || "AUTHORITY_DASHBOARD_ERROR" }, { status });
  }
}
