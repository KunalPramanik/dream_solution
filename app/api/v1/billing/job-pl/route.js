import { calculateJobPL, recordJobExpense, listJobExpenses } from "../../../../../lib/billing/job-pl-payroll.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get("bookingId");
    const jobVenueId = searchParams.get("jobVenueId");
    const type = searchParams.get("type");

    if (type === "expenses") {
      const expenses = listJobExpenses({ bookingId, jobVenueId });
      return Response.json({ success: true, count: expenses.length, expenses });
    }

    if (!bookingId && !jobVenueId) {
      return Response.json(
        { error: "Must specify bookingId or jobVenueId to calculate Job P&L.", code: "MISSING_PARAM" },
        { status: 400 }
      );
    }

    const pl = calculateJobPL({ bookingId, jobVenueId });
    return Response.json({ success: true, ...pl });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "JOB_PL_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;

    const expense = recordJobExpense({
      jobVenueId: body.jobVenueId,
      bookingId: body.bookingId,
      category: body.category,
      amountPaise: body.amountPaise,
      description: body.description,
      receiptPhotoUrl: body.receiptPhotoUrl,
      actorId,
    });

    return Response.json({ success: true, expense }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Request failed.", code: "EXPENSE_RECORD_FAILED" }, { status: 400 });
  }
}
