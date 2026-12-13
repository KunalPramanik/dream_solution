import { findUserById, updateUser, getPasswordHistory, addPasswordToHistory } from "../../../../../../lib/auth/user-store.js";
import { validatePassword, hashPassword, verifyPassword } from "../../../../../../lib/auth/password-policy.js";
import { createSession, verifyToken } from "../../../../../../lib/auth/jwt-session.js";
import { appendAuditLog } from "../../../../../../lib/audit/hash-chain.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const body = await req.json();
    const { changeToken, currentPassword, newPassword } = body;

    let targetUser = null;

    // Check changeToken (for forced password change on first login)
    if (changeToken) {
      const decoded = verifyToken(changeToken);
      if (!decoded || decoded.scope !== "password-change" || !decoded.sub) {
        return json({ error: "Invalid or expired password change token." }, { status: 401 });
      }
      targetUser = findUserById(decoded.sub);
    } else {
      // Or extract from Bearer authorization header
      const authHeader = req.headers.get("authorization") || "";
      const match = authHeader.match(/^Bearer\s+(.*)$/i);
      if (match) {
        const decoded = verifyToken(match[1]);
        if (decoded && decoded.sub) {
          targetUser = findUserById(decoded.sub);
        }
      }
    }

    if (!targetUser) {
      return json({ error: "Unauthorized or session expired." }, { status: 401 });
    }

    // If current password provided, verify it (unless first login with changeToken)
    if (currentPassword && targetUser.passwordSalt && targetUser.passwordHash) {
      const isValidCurrent = verifyPassword(currentPassword, targetUser.passwordSalt, targetUser.passwordHash);
      if (!isValidCurrent) {
        return json({ error: "Current password is incorrect." }, { status: 401 });
      }
    }

    if (!newPassword) {
      return json({ error: "New password is required." }, { status: 400 });
    }

    // Validate new password policy per 06 §5.5
    const history = getPasswordHistory(targetUser.id);
    const policyResult = validatePassword(newPassword, {
      identifier: targetUser.email,
      name: targetUser.name,
      tempPassword: currentPassword,
      history,
    });

    if (!policyResult.valid) {
      return json({
        error: policyResult.errors[0] || "Password does not meet security requirements.",
        errors: policyResult.errors,
        rules: policyResult.rules,
      }, { status: 400 });
    }

    // Hash and persist new password
    const { salt, hash } = hashPassword(newPassword);
    addPasswordToHistory(targetUser.id, salt, hash);

    const updatedUser = updateUser(targetUser.id, {
      passwordSalt: salt,
      passwordHash: hash,
      mustChangePassword: false,
      tempPasswordExpiresAt: null,
      updatedAt: new Date().toISOString(),
    });

    // Revoke old sessions and issue new clean session token
    const newSession = createSession(updatedUser, "primary_device", req.headers.get("user-agent") || "");

    appendAuditLog({
      actorId: updatedUser.id,
      actorRole: updatedUser.role,
      action: "PASSWORD_CHANGE_SUCCESS",
      entityType: "user",
      entityId: updatedUser.id,
      payload: { mode: "forced_or_voluntary", passwordLength: newPassword.length },
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    const isProd = process.env.NODE_ENV === "production";
    const headers = new Headers();
    const cookieParts = [
      `ds_session=${encodeURIComponent(newSession.accessToken)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      "Max-Age=900",
    ];
    if (isProd) cookieParts.push("Secure");
    headers.append("Set-Cookie", cookieParts.join("; "));

    const refreshParts = [
      `ds_refresh=${encodeURIComponent(newSession.refreshToken)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      "Max-Age=2592000",
    ];
    if (isProd) refreshParts.push("Secure");
    headers.append("Set-Cookie", refreshParts.join("; "));

    return json({
      status: "OK",
      success: true,
      message: "Password changed successfully. All previous sessions revoked.",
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
    }, { headers });
  } catch (err) {
    return json({ error: "Internal error processing password update." }, { status: 500 });
  }
}
