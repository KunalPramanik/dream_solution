import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { extendStaffValidity } from "../../../../../lib/staff/staff-store.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;
    const caller = auth.user;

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
