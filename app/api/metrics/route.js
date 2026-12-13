import { getMetricsSnapshot } from "../../../lib/logging/metrics.js";
import { requireAuth } from "../../../lib/auth/require-auth.js";
import { Roles } from "../../../lib/auth/rbac-rls.js";
import { env } from "../../../lib/config/env.js";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const authHeader = req.headers.get("authorization") || "";
  const isCronAuthorized = env.CRON_SECRET && authHeader === `Bearer ${env.CRON_SECRET}`;
  if (!isCronAuthorized) {
    const auth = await requireAuth(req, { roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN] });
    if (!auth.ok) return auth.response;
  }

  return Response.json(getMetricsSnapshot(), {
    status: 200,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
