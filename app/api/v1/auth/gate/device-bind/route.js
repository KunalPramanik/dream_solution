import { signToken } from "../../../../../../lib/auth/jwt-session.js";
import { requireAuth } from "../../../../../../lib/auth/require-auth.js";
import { findUserById, updateUser } from "../../../../../../lib/auth/user-store.js";
import { GateState, canTransition } from "../../../../../../lib/auth/gate-state-machine.js";
import { appendAuditLog } from "../../../../../../lib/audit/hash-chain.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const auth = await requireAuth(req, { allowIncompleteGate: true });
    if (!auth.ok) return auth.response;

    const user = findUserById(auth.user.id);
    if (!user) {
      return json({ error: "User not found." }, { status: 404 });
    }

    // Must have verified email first!
    if (
      (user.accountState !== GateState.EMAIL_VERIFIED && user.accountState !== GateState.PROFILE_COMPLETE) ||
      !canTransition(user.accountState, GateState.ACTIVE)
    ) {
      return json(
        { error: "Must verify email OTP before device activation.", requiredStep: GateState.EMAIL_VERIFIED },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { deviceId, deviceModel, biometricsEnabled = false } = body;

    const targetState = GateState.ACTIVE;
    const now = new Date().toISOString();

    updateUser(user.id, {
      accountState: targetState,
      deviceBoundAt: now,
      lastDevice: `${deviceModel || "Web Browser"} (${deviceId || "default"})`,
      biometricsEnabled: Boolean(biometricsEnabled),
    });

    appendAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "GATE_COMPLETED_ACTIVATION",
      entityType: "user",
      entityId: user.id,
      payload: { deviceId, biometricsEnabled, activatedAt: now },
    });

    const activeToken = signToken(
      {
        ...auth.decoded,
        accountState: targetState,
      },
      undefined,
      "access"
    );

    return json({
      success: true,
      accountState: targetState,
      progress: 100,
      accessToken: activeToken,
      redirect: "/portal/dashboard",
      message: "First-login gate successfully completed. Welcome to Dream Solutions Ops.",
    });
  } catch (err) {
    return json({ error: "Error activating device." }, { status: 500 });
  }
}
