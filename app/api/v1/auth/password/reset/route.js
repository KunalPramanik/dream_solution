import {
  findUserByIdentifier,
  updateUser,
  getPasswordHistory,
  addPasswordToHistory,
} from "../../../../../../lib/auth/user-store.js";
import { verifyOtp } from "../../../../../../lib/auth/otp-service.js";
import { validatePassword, hashPassword } from "../../../../../../lib/auth/password-policy.js";
import { createSession, revokeAllUserSessions } from "../../../../../../lib/auth/jwt-session.js";
import { appendAuditLog } from "../../../../../../lib/audit/hash-chain.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const body = await req.json();
    const { identifier, code, newPassword } = body;

    if (!identifier || !code || !newPassword) {
      return json({ error: "Identifier, verification code, and new password are required." }, { status: 400 });
    }

    const user = findUserByIdentifier(identifier);
    if (!user) {
      return json({ error: "Code is incorrect or expired." }, { status: 401 });
    }

    const otpRes = verifyOtp(user.email, code, "password_reset");
    if (!otpRes.success) {
      return json({ error: otpRes.error || "Code is incorrect or expired." }, { status: 401 });
    }

    const history = getPasswordHistory(user.id);
    const policyResult = validatePassword(newPassword, {
      identifier: user.email,
      name: user.name,
      history,
    });

    if (!policyResult.valid) {
      return json(
        {
          error: policyResult.errors[0] || "Password does not meet security requirements.",
          errors: policyResult.errors,
        },
        { status: 400 }
      );
    }

    const { salt, hash } = hashPassword(newPassword);
    addPasswordToHistory(user.id, salt, hash);

    const updatedUser = updateUser(user.id, {
      passwordSalt: salt,
      passwordHash: hash,
      mustChangePassword: false,
      tempPasswordExpiresAt: null,
      failedLoginAttempts: 0,
      lockoutUntil: 0,
      updatedAt: new Date().toISOString(),
    });

    revokeAllUserSessions(updatedUser.id);
    const newSession = createSession(updatedUser, "recovery_reset", req.headers.get("user-agent") || "");

    appendAuditLog({
      actorId: updatedUser.id,
      actorRole: updatedUser.role,
      action: "PASSWORD_RESET_SUCCESS",
      entityType: "user",
      entityId: updatedUser.id,
      payload: { mode: "email_otp_recovery" },
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return json({
      status: "OK",
      success: true,
      message: "Password reset successfully. You are now signed in.",
      tokens: {
        accessToken: newSession.accessToken,
        refreshToken: newSession.refreshToken,
      },
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        role: updatedUser.role,
        email: updatedUser.email,
      },
    });
  } catch (err) {
    return json({ error: "Internal error resetting password." }, { status: 500 });
  }
}
