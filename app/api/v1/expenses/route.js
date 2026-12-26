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
import { requireAuth } from "../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../lib/auth/rbac-rls.js";

export const dynamic = "force-dynamic";

const ADMIN_EXPENSE_ROLES = [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER];

export async function GET(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.response;

    const isAdmin = ADMIN_EXPENSE_ROLES.includes(auth.user.role);
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const summary = url.searchParams.get("summary");
    const exportCsv = url.searchParams.get("export") === "csv";
    const requestedEmployeeId = url.searchParams.get("employeeId");
    const employeeId = isAdmin ? requestedEmployeeId : auth.user.id;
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
      if (!isAdmin && expense.employeeId !== auth.user.id) {
        return Response.json(
          { error: "Forbidden: cannot view another employee's expense.", code: "FORBIDDEN" },
          { status: 403 }
        );
      }
      return Response.json({ success: true, expense });
    }

    if (advanceBalance) {
      if (!isAdmin && advanceBalance !== auth.user.id) {
        return Response.json(
          { error: "Forbidden: cannot view another employee's balance.", code: "FORBIDDEN" },
          { status: 403 }
        );
      }
      const balance = getStaffAdvanceBalance(advanceBalance);
      return Response.json({ success: true, balance });
    }

    if (summary === "true") {
      if (!isAdmin) {
        return Response.json({ error: "Forbidden: summary requires admin role.", code: "FORBIDDEN" }, { status: 403 });
      }
      const data = getExpenseDashboardSummary();
      return Response.json({ success: true, summary: data });
    }

    if (exportCsv) {
      if (!isAdmin) {
        return Response.json(
          { error: "Forbidden: CSV export requires admin role.", code: "FORBIDDEN" },
          { status: 403 }
        );
      }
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
    return Response.json({ error: "Failed to fetch expenses.", code: "EXPENSE_GET_FAILED" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.response;

    const isAdmin = [Roles.OWNER, Roles.TECHNICAL_ADMIN].includes(auth.user.role);
    const body = await req.json();
    const action = body.action || "create";

    if (action === "create" || action === "submit") {
      const targetEmployeeId = isAdmin ? body.employeeId || auth.user.id : auth.user.id;
      const targetEmployeeName = isAdmin ? body.employeeName || auth.user.name : auth.user.name;
      const expense = recordEmployeeExpense({
        employeeId: targetEmployeeId,
        employeeName: targetEmployeeName,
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

    if (!isAdmin) {
      return Response.json(
        { error: "Forbidden: administrative privileges required.", code: "FORBIDDEN" },
        { status: 403 }
      );
    }

    if (action === "approve") {
      const updated = approveExpense({
        expenseId: body.expenseId,
        approverId: auth.user.id,
        approverRole: auth.user.role,
        notes: body.notes,
      });
      return Response.json({ success: true, expense: updated });
    }

    if (action === "reject") {
      const updated = rejectExpense({
        expenseId: body.expenseId,
        approverId: auth.user.id,
        approverRole: auth.user.role,
        reason: body.reason,
      });
      return Response.json({ success: true, expense: updated });
    }

    if (action === "pay") {
      const updated = markExpensePaid({
        expenseId: body.expenseId,
        paidBy: auth.user.id,
        paymentReference: body.paymentReference || "BANK-REF-PAID",
      });
      return Response.json({ success: true, expense: updated });
    }

    if (action === "issue_advance") {
      const advance = issueStaffAdvance({
        employeeId: body.employeeId,
        amountPaise: body.amountPaise,
        issuedBy: auth.user.id,
        notes: body.notes,
      });
      return Response.json({ success: true, advance }, { status: 201 });
    }

    return Response.json({ error: `Unknown action: ${action}`, code: "INVALID_ACTION" }, { status: 400 });
  } catch (err) {
    return Response.json({ error: "Expense action failed.", code: "EXPENSE_ACTION_FAILED" }, { status: 400 });
  }
}
