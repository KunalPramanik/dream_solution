import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById, updateUser } from "../../../../../lib/auth/user-store.js";
import { GateState } from "../../../../../lib/auth/gate-state-machine.js";
import { createStaffInvite } from "../../../../../lib/auth/invite-service.js";
import { appendAuditLog } from "../../../../../lib/audit/hash-chain.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication session required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    if (!caller || (caller.role !== Roles.OWNER && caller.role !== Roles.TECHNICAL_ADMIN)) {
      return json({ error: "Only Owner or Technical Admin can issue a PIN reset." }, { status: 403 });
    }

    const body = await req.json();
    const { targetUserId } = body;

    if (!targetUserId) {
      return json({ error: "targetUserId is required." }, { status: 400 });
    }

    const targetUser = findUserById(targetUserId);
    if (!targetUser) {
      return json({ error: "Target user not found." }, { status: 404 });
    }

    // Generate new invite package with separate link & temp PIN
    const invitePackage = createStaffInvite({
      id: targetUser.id,
      name: targetUser.name,
      mobile: targetUser.mobile,
      role: targetUser.role,
      purpose: "PIN Reset & Verification Re-authorization",
    });

    // Reset target user state back to TEMP_PIN
    updateUser(targetUser.id, {
      accountState: GateState.TEMP_PIN,
      tempPin: invitePackage.tempPin,
      failedLoginAttempts: 0,
      lockoutUntil: 0,
    });

    appendAuditLog({
      actorId: caller.id,
      actorRole: caller.role,
      action: "ADMIN_TRIGGERED_PIN_RESET",
      entityType: "user",
      entityId: targetUser.id,
      payload: { targetName: targetUser.name, forcedState: GateState.TEMP_PIN },
    });

    return json({
      success: true,
      message: `PIN reset complete for ${targetUser.name}. User has been pushed back to First-Login Gate.`,
      targetUserId: targetUser.id,
      targetState: GateState.TEMP_PIN,
      twoMessagePackage: {
        message1_link: invitePackage.message1_link,
        message2_pin: invitePackage.message2_pin,
        inviteUrl: invitePackage.inviteUrl,
      },
    });
  } catch (err) {
    return json({ error: "Error executing PIN reset." }, { status: 500 });
  }
}
