import { findUserByIdentifier, updateUser } from "../../../../../../lib/auth/user-store.js";
import { verifyOtpAsync } from "../../../../../../lib/auth/otp-service.js";
import { createSession, signToken } from "../../../../../../lib/auth/jwt-session.js";
import { appendAuditLog } from "../../../../../../lib/audit/hash-chain.js";
import { computeGateProgress, GateState } from "../../../../../../lib/auth/gate-state-machine.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const body = await req.json();
    const { code, identifier, deviceId = "default_device", trustDevice } = body;

    if (!identifier) {
      return json({ error: "Identifier is required." }, { status: 400 });
    }

    const targetUser = findUserByIdentifier(identifier);
    if (!targetUser) {
      return json({ error: "Code is incorrect or expired." }, { status: 401 });
    }

    // Privileged roles must use password + dedicated 2FA challenge, never OTP-only login.
    if (targetUser.role === "owner" || targetUser.role === "technical_admin") {
      return json(
        { error: "Privileged accounts must sign in with password and two-step verification." },
        { status: 403 }
      );
    }

    if (!code) {
      return json({ error: "Verification code is required." }, { status: 400 });
    }

    const destination = targetUser.email || targetUser.mobile;
    const otpRes = await verifyOtpAsync(destination, code, "login_otp");
    if (!otpRes.success) {
      return json({ error: otpRes.error || "Code is incorrect or expired." }, { status: 401 });
    }

    // Reset failed attempts
    updateUser(targetUser.id, {
      failedLoginAttempts: 0,
      lockoutUntil: 0,
      lastLogin: new Date().toISOString(),
    });

    // Forced password change check per 06 §5.6
    if (targetUser.mustChangePassword) {
      const changeToken = signToken({ sub: targetUser.id, scope: "password-change" }, 600, "password_change");
      return json({
        status: "PASSWORD_CHANGE_REQUIRED",
        changeToken,
        message: "First login: Password change is required.",
      });
    }

    const session = createSession(targetUser, deviceId, req.headers.get("user-agent") || "");

    appendAuditLog({
      actorId: targetUser.id,
      actorRole: targetUser.role,
      action: "OTP_VERIFY_SUCCESS",
      entityType: "session",
      entityId: targetUser.id,
      payload: { deviceId, trustDevice: !!trustDevice },
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    const isGateComplete = targetUser.accountState === GateState.ACTIVE;

    const isProd = process.env.NODE_ENV === "production";
    const headers = new Headers();
    const sessionCookie = [
      `ds_session=${encodeURIComponent(session.accessToken)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      "Max-Age=900",
    ];
    if (isProd) sessionCookie.push("Secure");
    headers.append("Set-Cookie", sessionCookie.join("; "));

    const refreshCookie = [
      `ds_refresh=${encodeURIComponent(session.refreshToken)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      "Max-Age=2592000",
    ];
    if (isProd) refreshCookie.push("Secure");
    headers.append("Set-Cookie", refreshCookie.join("; "));

    return json(
      {
        status: "OK",
        success: true,
        user: {
          id: targetUser.id,
          name: targetUser.name,
          role: targetUser.role,
          accountState: targetUser.accountState,
          progress: computeGateProgress(targetUser.accountState),
        },
        tokens: {
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
        },
        gateRequired: !isGateComplete,
        redirect: isGateComplete ? "/p-8f3k2x9q" : "/p-8f3k2x9q?section=gate",
      },
      { headers }
    );
  } catch (err) {
    return json({ error: "Internal error during code verification." }, { status: 500 });
  }
}
