import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { dispatchHandoverOtp, verifyAndCompleteHandover } from "../../../../../lib/staff/handover-otp.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;
    const callerId = auth.user.id;

    const body = await req.json();
    const { action, staffId, mobile, code, items, jobVenue, notes } = body;

    if (action === "send") {
      if (!staffId || !mobile) {
        return json({ error: "staffId and mobile are required." }, { status: 400 });
      }
      const otpRes = await dispatchHandoverOtp(staffId, mobile);
      return json({
        success: true,
        message: `Handover 2-factor OTP dispatched to ${mobile}.`,
        expiresAt: otpRes.expiresAt,
        cooldownSec: otpRes.cooldownSec,
        _testCode: otpRes._testCode,
      });
    }

    if (action === "verify") {
      if (!staffId || !mobile || !code) {
        return json({ error: "staffId, mobile, and 6-digit code are required." }, { status: 400 });
      }
      const verifyRes = verifyAndCompleteHandover(staffId, mobile, code, {
        items,
        jobVenue,
        notes,
        issuerId: callerId,
      });

      if (!verifyRes.success) {
        return json({ error: verifyRes.error, attemptsRemaining: verifyRes.attemptsRemaining }, { status: 422 });
      }

      return json({
        success: true,
        message: "Hardware handover authenticated and receipt logged.",
        receipt: verifyRes.receipt,
      });
    }

    return json({ error: "Invalid action. Supported: 'send' | 'verify'." }, { status: 400 });
  } catch (err) {
    return json({ error: err.message || "Error processing handover OTP." }, { status: 500 });
  }
}
