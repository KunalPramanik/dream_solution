import {
  calculateJobPL,
  recordJobExpense,
  listJobExpenses,
} from "../../../../../lib/billing/job-pl-payroll.js";

export async function GET(request) {
  try {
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
    return Response.json({ error: err.message, code: "JOB_PL_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const actorId = request.headers.get("x-user-id") || "DS-TECH-01";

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
    return Response.json({ error: err.message, code: "EXPENSE_RECORD_FAILED" }, { status: 400 });
  }
}
