import { verifyToken } from "../../../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../../../lib/auth/user-store.js";
import { createOtp } from "../../../../../../../lib/auth/otp-service.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Invalid or expired session token." }, { status: 401 });
    }

    const user = findUserById(decoded.sub);
    if (!user || !user.email) {
      return json({ error: "User email not found. Please complete profile first." }, { status: 400 });
    }

    const otpRes = await createOtp(user.email, "email");
    if (!otpRes.success) {
      return json(
        { error: otpRes.error, cooldownLeft: otpRes.cooldownLeft },
        { status: 429 }
      );
    }

    return json({
      success: true,
      message: `Verification code dispatched to ${user.email}.`,
      expiresAt: otpRes.expiresAt,
      cooldownSec: otpRes.cooldownSec,
      _testCode: otpRes._testCode,
    });
  } catch (err) {
    return json({ error: "Error dispatching email OTP." }, { status: 500 });
  }
}
