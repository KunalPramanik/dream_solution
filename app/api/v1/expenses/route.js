import {
  recordEmployeeExpense,
  getExpenseById,
  listExpenses,
  approveExpense,
  rejectExpense,
  markExpensePaid,
  issueStaffAdvance,
  getStaffAdvanceBalance,
  getExpenseDashboardSummary,
  exportExpensesCSV,
} from "../../../../lib/expenses/expense-service.js";
import { getCurrentUser } from "../../../../lib/auth/user-store.js";
import { requireActiveGate } from "../../../../lib/auth/gate-state-machine.js";
import { Roles } from "../../../../lib/auth/rbac-rls.js";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const summary = url.searchParams.get("summary");
    const exportCsv = url.searchParams.get("export") === "csv";
    const employeeId = url.searchParams.get("employeeId");
    const jobId = url.searchParams.get("jobId");
    const venueId = url.searchParams.get("venueId");
    const category = url.searchParams.get("category");
    const status = url.searchParams.get("status");
    const month = url.searchParams.get("month");
    const advanceBalance = url.searchParams.get("advanceBalance");

    if (id) {
      const expense = getExpenseById(id);
      if (!expense) {
        return Response.json({ error: "Expense not found", code: "NOT_FOUND" }, { status: 404 });
      }
      return Response.json({ success: true, expense });
    }

    if (advanceBalance) {
      const balance = getStaffAdvanceBalance(advanceBalance);
      return Response.json({ success: true, balance });
    }

    if (summary === "true") {
      const data = getExpenseDashboardSummary();
      return Response.json({ success: true, summary: data });
    }

    if (exportCsv) {
      const csv = exportExpensesCSV({ employeeId, jobId, venueId, category, status, month });
      return new Response(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="expenses-export.csv"',
        },
      });
    }

    const expenses = listExpenses({ employeeId, jobId, venueId, category, status, month });
    return Response.json({ success: true, count: expenses.length, expenses });
  } catch (err) {
    return Response.json({ error: err.message, code: "EXPENSE_GET_FAILED" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const action = body.action || "create";

    if (action === "create" || action === "submit") {
      const expense = recordEmployeeExpense({
        employeeId: body.employeeId,
        employeeName: body.employeeName,
        jobId: body.jobId,
        venueId: body.venueId,
        category: body.category,
        amountPaise: body.amountPaise,
        gstAmountPaise: body.gstAmountPaise,
        vendorName: body.vendorName,
        billNumber: body.billNumber,
        billDate: body.billDate,
        paymentMode: body.paymentMode,
        receiptFiles: body.receiptFiles,
        notes: body.notes,
        geoLat: body.geoLat,
        geoLng: body.geoLng,
        petrolData: body.petrolData,
      });
      return Response.json({ success: true, expense }, { status: 201 });
    }

    if (action === "approve") {
      const updated = approveExpense({
        expenseId: body.expenseId,
        approverId: body.approverId || "DS-OWNER-01",
        approverRole: body.approverRole || Roles.OWNER,
        notes: body.notes,
      });
      return Response.json({ success: true, expense: updated });
    }

    if (action === "reject") {
      const updated = rejectExpense({
        expenseId: body.expenseId,
        approverId: body.approverId || "DS-OWNER-01",
        approverRole: body.approverRole || Roles.OWNER,
        reason: body.reason,
      });
      return Response.json({ success: true, expense: updated });
    }

    if (action === "pay") {
      const updated = markExpensePaid({
        expenseId: body.expenseId,
        paidBy: body.paidBy || "DS-OWNER-01",
        paymentReference: body.paymentReference || "BANK-REF-PAID",
      });
      return Response.json({ success: true, expense: updated });
    }

    if (action === "issue_advance") {
      const advance = issueStaffAdvance({
        employeeId: body.employeeId,
        amountPaise: body.amountPaise,
        issuedBy: body.issuedBy || "DS-OWNER-01",
        notes: body.notes,
      });
      return Response.json({ success: true, advance }, { status: 201 });
    }

    return Response.json({ error: `Unknown action: ${action}`, code: "INVALID_ACTION" }, { status: 400 });
  } catch (err) {
    return Response.json({ error: err.message, code: "EXPENSE_ACTION_FAILED" }, { status: 400 });
  }
}
