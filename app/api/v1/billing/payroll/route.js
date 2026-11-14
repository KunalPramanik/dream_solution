import {
  runPayroll,
  listPayrollRuns,
} from "../../../../../lib/billing/job-pl-payroll.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const staffId = searchParams.get("staffId");

    const runs = listPayrollRuns({ staffId });
    return Response.json({ success: true, count: runs.length, payrollRuns: runs });
  } catch (err) {
    return Response.json({ error: err.message, code: "PAYROLL_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const actorId = request.headers.get("x-user-id") || "DS-OWNER-01";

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
    return Response.json({ error: err.message, code: "PAYROLL_PROCESSING_FAILED" }, { status: 400 });
  }
}
