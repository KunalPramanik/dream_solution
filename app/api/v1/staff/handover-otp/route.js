import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { dispatchHandoverOtp, verifyAndCompleteHandover } from "../../../../../lib/staff/handover-otp.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    const callerId = caller ? caller.id : decoded.sub;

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
