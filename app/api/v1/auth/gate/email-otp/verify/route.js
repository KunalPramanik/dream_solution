import { verifyToken, signToken } from "../../../../../../../lib/auth/jwt-session.js";
import { findUserById, updateUser } from "../../../../../../../lib/auth/user-store.js";
import { verifyOtp } from "../../../../../../../lib/auth/otp-service.js";
import { GateState, canTransition, computeGateProgress } from "../../../../../../../lib/auth/gate-state-machine.js";
import { appendAuditLog } from "../../../../../../../lib/audit/hash-chain.js";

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
      return json({ error: "User email not found." }, { status: 400 });
    }

    const body = await req.json();
    const { code } = body;

    if (!code || String(code).trim().length !== 6) {
      return json({ error: "Enter the complete 6-digit OTP code." }, { status: 400 });
    }

    const verifyRes = verifyOtp(user.email, code);
    if (!verifyRes.success) {
      return json(
        { error: verifyRes.error, attemptsRemaining: verifyRes.attemptsRemaining },
        { status: 422 }
      );
    }

    const nextState = GateState.EMAIL_VERIFIED;
    updateUser(user.id, {
      accountState: nextState,
      emailVerifiedAt: new Date().toISOString(),
    });

    appendAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "GATE_EMAIL_VERIFIED",
      entityType: "user",
      entityId: user.id,
      payload: { email: user.email, verifiedAt: verifyRes.verifiedAt },
    });

    const updatedToken = signToken({
      ...decoded,
      accountState: nextState,
    });

    return json({
      success: true,
      accountState: nextState,
      progress: computeGateProgress(nextState),
      nextStep: "DEVICE_BINDING",
      accessToken: updatedToken,
      message: "Email address verified. Proceed to device registration.",
    });
  } catch (err) {
    return json({ error: "Error verifying OTP code." }, { status: 500 });
  }
}
