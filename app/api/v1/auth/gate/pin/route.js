import { verifyToken, signToken } from "../../../../../../lib/auth/jwt-session.js";
import { findUserById, updateUser, getPinHistory, addPinToHistory } from "../../../../../../lib/auth/user-store.js";
import { validatePin, hashPin } from "../../../../../../lib/auth/pin-policy.js";
import { GateState, canTransition, computeGateProgress } from "../../../../../../lib/auth/gate-state-machine.js";
import { appendAuditLog } from "../../../../../../lib/audit/hash-chain.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    let token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!token) {
      const cookieHeader = req.headers.get("cookie") || "";
      const m = cookieHeader.match(/(?:^|;\s*)(?:__Host-)?ds_session=([^;]+)/);
      if (m) token = decodeURIComponent(m[1]);
    }
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Invalid or expired session token." }, { status: 401 });
    }

    const user = findUserById(decoded.sub);
    if (!user) {
      return json({ error: "User not found." }, { status: 404 });
    }

    const body = await req.json();
    const { newPin, confirmPin } = body;

    if (!newPin || !confirmPin) {
      return json({ error: "New PIN and confirmation PIN are required." }, { status: 400 });
    }

    if (newPin !== confirmPin) {
      return json({ error: "PIN confirmation does not match." }, { status: 400 });
    }

    // Check transition validity
    if (!canTransition(user.accountState, GateState.PIN_CHANGED)) {
      return json(
        { error: `Cannot change PIN from current state: ${user.accountState}` },
        { status: 400 }
      );
    }

    // Validate against comprehensive PIN security policies
    const history = getPinHistory(user.id);
    const pinCheck = validatePin(newPin, {
      tempPin: user.tempPin,
      tempPinHash: user.tempPinHash || user.pinHash,
      salt: user.salt,
      history,
      phone: user.mobile,
      dob: user.dob,
    });

    if (!pinCheck.valid) {
      return json({ error: pinCheck.errors[0], errors: pinCheck.errors }, { status: 422 });
    }

    // Hash and store new PIN
    const { salt, hash } = hashPin(newPin);
    addPinToHistory(user.id, salt, hash);

    const updatedUser = updateUser(user.id, {
      salt,
      pinHash: hash,
      tempPin: null, // Clear temporary PIN forever
      accountState: GateState.PIN_CHANGED,
    });

    appendAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "GATE_PIN_CHANGED",
      entityType: "user",
      entityId: user.id,
      payload: { previousState: user.accountState, nextState: GateState.PIN_CHANGED },
    });

    const updatedToken = signToken({
      ...decoded,
      accountState: GateState.PIN_CHANGED,
    });

    return json({
      success: true,
      accountState: GateState.PIN_CHANGED,
      progress: computeGateProgress(GateState.PIN_CHANGED),
      nextStep: GateState.PROFILE_DRAFT,
      accessToken: updatedToken,
      message: "Confidential PIN successfully set. Proceed to profile completion.",
    });
  } catch (err) {
    return json({ error: "Error updating PIN." }, { status: 500 });
  }
}
