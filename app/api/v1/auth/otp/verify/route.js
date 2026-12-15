import { findUserByIdentifier, findUserById, updateUser } from "../../../../../../lib/auth/user-store.js";
import { verifyOtp } from "../../../../../../lib/auth/otp-service.js";
import { createSession, signToken, verifyToken } from "../../../../../../lib/auth/jwt-session.js";
import { appendAuditLog } from "../../../../../../lib/audit/hash-chain.js";
import { computeGateProgress, GateState } from "../../../../../../lib/auth/gate-state-machine.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const body = await req.json();
    const { challengeId, code, identifier, deviceId = "default_device", trustDevice } = body;

    let targetUser = null;

    if (challengeId) {
      const decoded = verifyToken(challengeId);
      if (decoded && decoded.sub) {
        targetUser = findUserById(decoded.sub);
      }
    }

    if (!targetUser && identifier) {
      targetUser = findUserByIdentifier(identifier);
    }

    if (!targetUser) {
      return json({ error: "Code is incorrect or expired." }, { status: 401 });
    }

    if (!code) {
      return json({ error: "Verification code is required." }, { status: 400 });
    }

    const destination = targetUser.email || targetUser.mobile;
    const otpRes = verifyOtp(destination, code);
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
      const changeToken = signToken({ sub: targetUser.id, scope: "password-change" }, 600);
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

    return json({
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
    }, { headers });
  } catch (err) {
    return json({ error: "Internal error during code verification." }, { status: 500 });
  }
}
