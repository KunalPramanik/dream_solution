import { requireAuth } from "../../../../../../../lib/auth/require-auth.js";
import { findUserById } from "../../../../../../../lib/auth/user-store.js";
import { createOtp } from "../../../../../../../lib/auth/otp-service.js";
import { GateState } from "../../../../../../../lib/auth/gate-state-machine.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const auth = await requireAuth(req, { allowIncompleteGate: true });
    if (!auth.ok) return auth.response;

    const user = findUserById(auth.user.id);
    if (!user || !user.email) {
      return json({ error: "User email not found. Please complete profile first." }, { status: 400 });
    }

    if (user.accountState !== GateState.PROFILE_DRAFT) {
      return json(
        {
          error: "Complete the profile step before requesting an email verification code.",
          requiredStep: GateState.PROFILE_DRAFT,
        },
        { status: 403 }
      );
    }

    const otpRes = await createOtp(user.email, "email", "email_verify");
    if (!otpRes.success) {
      return json({ error: otpRes.error, cooldownLeft: otpRes.cooldownLeft }, { status: 429 });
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
