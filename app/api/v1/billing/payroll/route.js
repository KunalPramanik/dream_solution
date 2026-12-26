import { runPayroll, listPayrollRuns } from "../../../../../lib/billing/job-pl-payroll.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const staffId = searchParams.get("staffId");

    const runs = listPayrollRuns({ staffId });
    return Response.json({ success: true, count: runs.length, payrollRuns: runs });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "PAYROLL_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;

    const payroll = runPayroll({
      staffId: body.staffId,
      daysWorked: body.daysWorked,
      dailyRatePaise: body.dailyRatePaise,
      contractTotalPaise: body.contractTotalPaise,
      bonusPaise: body.bonusPaise,
      deductionsPaise: body.deductionsPaise,
      maxAdvanceRecoveryCapPercent: body.maxAdvanceRecoveryCapPercent,
      notes: body.notes,
      actorId,
    });

    return Response.json({ success: true, payroll }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Request failed.", code: "PAYROLL_PROCESSING_FAILED" }, { status: 400 });
  }
}
