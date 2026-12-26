import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { readDB } from "../../../../../lib/server.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) {
      return auth.response;
    }

    const user = auth.user;
    const isAdmin = user.role === Roles.OWNER || user.role === Roles.TECHNICAL_ADMIN;
    const db = readDB();
    const deployments = Array.isArray(db.deployments) ? db.deployments : [];
    const items = Array.isArray(db.items) ? db.items : [];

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
        stats: isAdmin
          ? {
              activeJobs: deployments.filter((d) => d.status !== "completed").length,
              cctvFeedsOnline: deployments.filter((d) => d.liveStreamActive).length,
              unitsDeployed: items.reduce((sum, it) => sum + Number(it.qty || 0), 0),
            }
          : {
              assignedDeployments: deployments.filter(
                (d) => Array.isArray(d.assignedWorkerIds) && d.assignedWorkerIds.includes(user.id)
              ).length,
            },
      },
    });
  } catch (err) {
    return json({ error: "Server error." }, { status: 500 });
  }
}
