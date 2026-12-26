import { requireAuth } from "../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../lib/auth/rbac-rls.js";
import { readDB } from "../../../../lib/server.js";
import {
  createRentalPlan,
  listRentalPlans,
  createTenantAccount,
  suspendOrTerminateTenant,
  TENANT_MODULES,
  OWNER_ONLY_MODULES,
} from "../../../../lib/tenants/tenant-service.js";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const auth = await requireAuth(req, { roles: [Roles.OWNER] });
  if (!auth.ok) return auth.response;

  const db = readDB();
  const tenants = (db.tenants || []).map((t) => ({
    id: t.id,
    accountId: t.accountId,
    organisation: t.organisation,
    businessType: t.businessType,
    billingState: t.billingState,
    planId: t.planId,
    accountState: t.accountState,
    expiresAt: t.expiresAt,
    createdAt: t.createdAt,
  }));
  return Response.json({
    tenants,
    plans: listRentalPlans(),
    permissionsProposal: { tenantModules: TENANT_MODULES, ownerOnlyModules: OWNER_ONLY_MODULES },
  });
}

export async function POST(req) {
  const auth = await requireAuth(req, { roles: [Roles.OWNER] });
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    if (body?.action === "create_plan") {
      const plan = createRentalPlan({ actorUser: auth.user, ...body });
      return Response.json({ success: true, plan }, { status: 201 });
    }
    const created = createTenantAccount({ actorUser: auth.user, profile: body });
    return Response.json({ success: true, ...created }, { status: 201 });
  } catch (err) {
    return Response.json(
      { error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Tenant creation failed." },
      { status: err.status || 500 }
    );
  }
}

export async function PATCH(req) {
  const auth = await requireAuth(req, { roles: [Roles.OWNER] });
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const updated = suspendOrTerminateTenant({
      actorUser: auth.user,
      tenantId: body?.tenantId,
      nextState: body?.nextState,
    });
    return Response.json({ success: true, tenantId: updated.id, accountState: updated.accountState });
  } catch (err) {
    return Response.json(
      { error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Tenant update failed." },
      { status: err.status || 500 }
    );
  }
}
