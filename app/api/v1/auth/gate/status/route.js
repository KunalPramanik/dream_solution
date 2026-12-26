import { requireAuth } from "../../../../../../lib/auth/require-auth.js";
import { findUserById } from "../../../../../../lib/auth/user-store.js";
import { computeGateProgress, GateState } from "../../../../../../lib/auth/gate-state-machine.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, { allowIncompleteGate: true });
    if (!auth.ok) return auth.response;

    const user = findUserById(auth.user.id);
    if (!user) {
      return json({ error: "User not found." }, { status: 404 });
    }

    const state = user.accountState || GateState.TEMP_PIN;

    return json({
      success: true,
      userId: user.id,
      name: user.name,
      role: user.role,
      accountState: state,
      progress: computeGateProgress(state),
      isGateComplete: state === GateState.ACTIVE,
    });
  } catch (err) {
    return json({ error: "Error fetching gate status." }, { status: 500 });
  }
}
