import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { getStaffBalance, recordLedgerEntry, executePayrollRecovery } from "../../../../../lib/staff/advance-ledger.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const staffId = searchParams.get("staffId");

    if (!staffId) {
      return json({ error: "staffId is required." }, { status: 400 });
    }

    // Technicians may only inspect their own ledger balance.
    if (auth.user.role === Roles.TECHNICIAN && staffId !== auth.user.id) {
      return json({ error: "Forbidden: technicians may only view their own ledger." }, { status: 403 });
    }

    const balanceData = getStaffBalance(staffId);
    return json({ success: true, data: balanceData });
  } catch (err) {
    console.error("Staff ledger GET error:", err);
    return json({ error: "Error fetching staff ledger." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;
    const caller = auth.user;

    const body = await req.json();
    const { action, staffId, type, amountPaise, reason, referenceId, payableWagesPaise } = body;

    if (!staffId) {
      return json({ error: "staffId is required." }, { status: 400 });
    }

    if (action === "payroll_recovery") {
      if (!payableWagesPaise) {
        return json({ error: "payableWagesPaise is required for payroll recovery." }, { status: 400 });
      }
      const recoveryResult = executePayrollRecovery(staffId, payableWagesPaise, reason, caller.id);
      return json({
        success: true,
        message: "Payroll recovery adjustment executed.",
        data: recoveryResult,
      });
    }

    // Standard ledger entry
    if (!type || amountPaise === undefined) {
      return json({ error: "type and amountPaise are required." }, { status: 400 });
    }

    const entry = recordLedgerEntry(staffId, {
      type,
      amountPaise,
      reason,
      referenceId,
      actorId: caller.id,
    });

    const updated = getStaffBalance(staffId);

    return json({
      success: true,
      message: `Transaction ${type} recorded. Net balance: ₹${updated.balanceRupees}`,
      entry,
      currentBalance: updated,
    });
  } catch (err) {
    console.error("Staff ledger POST error:", err);
    return json({ error: "Error recording ledger transaction." }, { status: 500 });
  }
}
