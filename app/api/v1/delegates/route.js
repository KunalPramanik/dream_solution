import { requireAuth } from "../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../lib/auth/rbac-rls.js";
import { readDB } from "../../../../lib/server.js";
import { createDelegate, revokeDelegate } from "../../../../lib/tenants/tenant-service.js";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const auth = await requireAuth(req, { roles: [Roles.OWNER] });
  if (!auth.ok) return auth.response;
  const db = readDB();
  const delegates = (db.delegates || []).map((d) => ({
    id: d.id,
    userId: d.userId,
    name: d.name,
    template: d.template,
    permissions: d.permissions,
    startsAt: d.startsAt,
    endsAt: d.endsAt,
    revoked: d.revoked,
  }));
  return Response.json({ delegates });
}

export async function POST(req) {
  const auth = await requireAuth(req, { roles: [Roles.OWNER] });
  if (!auth.ok) return auth.response;
  try {
    const body = await req.json();
    const created = createDelegate({ actorUser: auth.user, ...body });
    return Response.json({ success: true, ...created }, { status: 201 });
  } catch (err) {
    return Response.json(
      { error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Delegate creation failed." },
      { status: err.status || 500 }
    );
  }
}

export async function DELETE(req) {
  const auth = await requireAuth(req, { roles: [Roles.OWNER] });
  if (!auth.ok) return auth.response;
  try {
    const { searchParams } = new URL(req.url);
    const delegateId = searchParams.get("delegateId");
    const revoked = revokeDelegate({ actorUser: auth.user, delegateId });
    return Response.json({ success: true, delegateId: revoked.id, revoked: true });
  } catch (err) {
    return Response.json(
      { error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Delegate revoke failed." },
      { status: err.status || 500 }
    );
  }
}
