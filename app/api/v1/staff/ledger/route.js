import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import {
  getStaffBalance,
  recordLedgerEntry,
  executePayrollRecovery,
  TransactionType,
} from "../../../../../lib/staff/advance-ledger.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const staffId = searchParams.get("staffId");

    if (!staffId) {
      return json({ error: "staffId is required." }, { status: 400 });
    }

    const balanceData = getStaffBalance(staffId);
    return json({ success: true, data: balanceData });
  } catch (err) {
    return json({ error: "Error fetching staff ledger." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    if (!caller || (caller.role !== Roles.OWNER && caller.role !== Roles.TECHNICAL_ADMIN)) {
      return json({ error: "Only Owner or Technical Admin can record financial transactions." }, { status: 403 });
    }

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
    return json({ error: err.message || "Error recording ledger transaction." }, { status: 500 });
  }
}
