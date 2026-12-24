import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { createTenantSubUser } from "../../../../../lib/tenants/tenant-service.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;

  try {
    const sessionTenantId = auth.user?.tenantId;
    if (!sessionTenantId) {
      return Response.json({ error: "Forbidden." }, { status: 403 });
    }
    const body = await req.json();
    const result = createTenantSubUser({
      sessionTenantId,
      name: body?.name,
      permissions: Array.isArray(body?.permissions) ? body.permissions : [],
    });
    return Response.json({ success: true, ...result }, { status: 201 });
  } catch (err) {
    return Response.json(
      { error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Sub-user creation failed." },
      { status: err.status || 500 }
    );
  }
}
