import crypto from "crypto";
import {
  initializeUserStore,
  findUserByIdentifier,
  findUserById,
  updateUser,
} from "../../../../../lib/auth/user-store.js";
import { verifyPinHash } from "../../../../../lib/auth/pin-policy.js";
import { verifyPassword } from "../../../../../lib/auth/password-policy.js";
import { verifyOtpAsync, createOtp } from "../../../../../lib/auth/otp-service.js";
import { createSession, signToken, verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { appendAuditLog } from "../../../../../lib/audit/hash-chain.js";
import { computeGateProgress, GateState } from "../../../../../lib/auth/gate-state-machine.js";

const json = (data, init) => Response.json(data, init);

function isHttpsRequest(req) {
  const proto = req?.headers?.get("x-forwarded-proto") || "";
  return proto.split(",")[0].trim().toLowerCase() === "https" || String(req?.url || "").startsWith("https://");
}

function buildSessionHeaders(accessToken, refreshToken, isHttps = false) {
  const prefix = isHttps ? "__Host-" : "";
  const headers = new Headers();
  const sessionCookie = [
    `${prefix}ds_session=${encodeURIComponent(accessToken)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=900",
  ];
  if (isHttps) sessionCookie.push("Secure");
  headers.append("Set-Cookie", sessionCookie.join("; "));

  const csrfToken = crypto.randomBytes(24).toString("hex");
  const csrfCookie = [`ds_csrf=${csrfToken}`, "Path=/", "SameSite=Lax", "Max-Age=43200"];
  if (isHttps) csrfCookie.push("Secure");
  headers.append("Set-Cookie", csrfCookie.join("; "));

  if (refreshToken) {
    const refreshCookie = [
      `${prefix}ds_refresh=${encodeURIComponent(refreshToken)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      "Max-Age=43200",
    ];
    if (isHttps) refreshCookie.push("Secure");
    headers.append("Set-Cookie", refreshCookie.join("; "));
  }
  return headers;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      identifier,
      password,
      pin,
      otp,
      mode = password ? "password" : pin ? "pin" : "password",
      deviceId = "default_device",
      tempToken,
    } = body;

    // Handle 2-Step OTP completion with tempToken (06 §5.5)
    if (tempToken) {
      const decodedTemp = verifyToken(tempToken);
      if (!decodedTemp || decodedTemp.typ !== "2fa_challenge" || decodedTemp.step !== "OWNER_2STEP_OTP") {
        return json({ error: "Invalid or expired 2-step verification challenge." }, { status: 401 });
      }
      const ownerUser = findUserById(decodedTemp.sub);
      if (!ownerUser) {
        return json({ error: "Invalid credentials." }, { status: 401 });
      }
      if (!otp) {
        return json({ error: "6-digit OTP code is required." }, { status: 400 });
      }

      const otpRes = await verifyOtpAsync(ownerUser.email, otp, "login_2fa");
      if (!otpRes.success) {
        return json({ error: otpRes.error || "Code is incorrect or expired." }, { status: 401 });
      }

      // Check if forced password change is required
      if (ownerUser.mustChangePassword) {
        const changeToken = signToken({ sub: ownerUser.id, scope: "password-change" }, 600, "password_change");
        return json({
          status: "PASSWORD_CHANGE_REQUIRED",
          changeToken,
          message: "First-time login: Password change is required.",
        });
      }

      // Issue full session
      const session = createSession(ownerUser, decodedTemp.deviceId || deviceId, req.headers.get("user-agent") || "");
      appendAuditLog({
        actorId: ownerUser.id,
        actorRole: ownerUser.role,
        action: "OWNER_2STEP_LOGIN_SUCCESS",
        entityType: "session",
        entityId: ownerUser.id,
        payload: { mode: "2step_otp", deviceId: decodedTemp.deviceId || deviceId },
        ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      });

      const isGateComplete = ownerUser.accountState === GateState.ACTIVE;
      return json(
        {
          status: "OK",
          success: true,
          user: {
            id: ownerUser.id,
            name: ownerUser.name,
            role: ownerUser.role,
            accountState: ownerUser.accountState,
            progress: computeGateProgress(ownerUser.accountState),
          },
          tokens: {
            accessToken: session.accessToken,
            refreshToken: session.refreshToken,
          },
          gateRequired: !isGateComplete,
          redirect: isGateComplete
            ? process.env.PORTAL_BASE_PATH || "/p-8f3k2x9q"
            : `${process.env.PORTAL_BASE_PATH || "/p-8f3k2x9q"}?section=gate`,
        },
        { headers: buildSessionHeaders(session.accessToken, session.refreshToken, isHttpsRequest(req)) }
      );
    }

    if (!identifier) {
      return json({ error: "Email or mobile number is required." }, { status: 400 });
    }

    initializeUserStore();
    const user = findUserByIdentifier(identifier);
    // Generic error to prevent user enumeration per 06 §5.3
    if (!user) {
      return json({ error: "Email or password is incorrect." }, { status: 401 });
    }

    // Check for operational duty pass expiration
    if (user.validUntil && new Date() > new Date(user.validUntil)) {
      return json(
        {
          error: "Operational duty pass has expired. Contact Owner/Admin for one-click validity extension.",
          code: "PASS_EXPIRED",
          expiredAt: user.validUntil,
        },
        { status: 403 }
      );
    }

    // Check temporary password expiration (72h limit) per 06 §5.2
    const now = Date.now();
    if (user.mustChangePassword && user.tempPasswordExpiresAt && now > user.tempPasswordExpiresAt) {
      return json(
        {
          error: "Temporary password has expired (72h limit). Please run bootstrap or request a new code.",
          code: "TEMP_PASSWORD_EXPIRED",
        },
        { status: 403 }
      );
    }

    // Lockout check (5 failed attempts locks for 15 minutes)
    if (user.lockoutUntil && user.lockoutUntil > now) {
      const waitMinutes = Math.ceil((user.lockoutUntil - now) / 60000);
      return json(
        { error: `Account locked due to consecutive failed attempts. Retry in ${waitMinutes}m.` },
        { status: 423 }
      );
    }

    // Verify authentication mode
    const isPrivilegedRole = user.role === "owner" || user.role === "technical_admin";
    if (mode === "otp") {
      if (isPrivilegedRole) {
        return json(
          { error: "Privileged accounts must sign in with password and two-step verification." },
          { status: 403 }
        );
      }
      if (!otp) {
        return json({ error: "6-digit OTP code is required." }, { status: 400 });
      }
      const otpRes = await verifyOtpAsync(user.mobile || user.email, otp, "login_otp");
      if (!otpRes.success) {
        return json({ error: otpRes.error || "Code is incorrect or expired." }, { status: 401 });
      }
    } else {
      // Password or PIN mode
      const candidateSecret = password || pin;
      if (!candidateSecret) {
        return json({ error: "Password or PIN is required." }, { status: 400 });
      }

      let isValid = false;

      // 1. Check password hash
      if (user.passwordSalt && user.passwordHash) {
        isValid = verifyPassword(candidateSecret, user.passwordSalt, user.passwordHash);
      }

      // 2. Check PIN hash (fallback)
      if (!isValid && user.salt && user.pinHash) {
        isValid = verifyPinHash(candidateSecret, user.salt, user.pinHash);
      }

      // 3. Check legacy temp PIN direct constant-time
      if (!isValid && user.tempPin) {
        const bufA = Buffer.from(String(candidateSecret));
        const bufB = Buffer.from(String(user.tempPin));
        if (bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)) {
          isValid = true;
        }
      }

      if (!isValid) {
        const attempts = (user.failedLoginAttempts || 0) + 1;
        if (attempts >= 5) {
          updateUser(user.id, {
            failedLoginAttempts: 0,
            lockoutUntil: now + 15 * 60 * 1000,
          });
          appendAuditLog({
            actorId: user.id,
            actorRole: user.role,
            action: "ACCOUNT_LOCKOUT_TRIGGERED",
            entityType: "user",
            entityId: user.id,
            payload: { reason: "5 consecutive failed authentication attempts" },
          });
          return json({ error: "Account locked for 15 minutes due to consecutive failed attempts." }, { status: 423 });
        } else {
          updateUser(user.id, { failedLoginAttempts: attempts });
          return json(
            { error: `Email or password is incorrect. ${5 - attempts} attempt(s) remaining.` },
            { status: 401 }
          );
        }
      }

      // Step-up 2-Factor OTP for privileged roles (Owner / Technical Admin).
      // Fails closed in production when no OTP delivery channel is configured.
      const shouldRequirePrivilegedOtp = isPrivilegedRole;
      if (shouldRequirePrivilegedOtp) {
        if (process.env.NODE_ENV === "production" && !process.env.EMAIL_WEBHOOK_URL) {
          return json(
            {
              error: "Two-factor verification is not configured. Contact the system administrator.",
              code: "OTP_NOT_CONFIGURED",
            },
            { status: 503 }
          );
        }
        if (otp) {
          const otpRes = await verifyOtpAsync(user.email, otp, "login_2fa");
          if (!otpRes.success) {
            return json({ error: otpRes.error || "Code is incorrect or expired." }, { status: 401 });
          }
        } else {
          await createOtp(user.email, "email", "login_2fa");
          const challengeToken = signToken({ sub: user.id, step: "OWNER_2STEP_OTP", deviceId }, 300, "2fa_challenge");
          return json({
            status: "OTP_REQUIRED",
            requiresOtp: true,
            twoFactorRequired: true,
            email: user.email.replace(/(.{2})(.*)(@.*)/, "$1***$3"),
            message: "Two-step verification code sent to registered email.",
            challengeId: challengeToken,
            tempToken: challengeToken,
          });
        }
      }
    }

    // Reset failed login count
    updateUser(user.id, {
      failedLoginAttempts: 0,
      lockoutUntil: 0,
      lastLogin: new Date().toISOString(),
    });

    // 06 §5.6: Check forced password change
    if (user.mustChangePassword) {
      const changeToken = signToken({ sub: user.id, scope: "password-change" }, 600, "password_change");
      return json({
        status: "PASSWORD_CHANGE_REQUIRED",
        changeToken,
        message: "First login: Password change is required.",
      });
    }

    // Issue full session
    const session = createSession(user, deviceId, req.headers.get("user-agent") || "");

    appendAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "USER_LOGIN_SUCCESS",
      entityType: "session",
      entityId: user.id,
      payload: { mode, accountState: user.accountState, deviceId },
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    const isGateComplete = user.accountState === GateState.ACTIVE;

    return json(
      {
        status: "OK",
        success: true,
        user: {
          id: user.id,
          name: user.name,
          role: user.role,
          accountState: user.accountState,
          progress: computeGateProgress(user.accountState),
        },
        tokens: {
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
        },
        gateRequired: !isGateComplete,
        redirect: isGateComplete ? "/portal/dashboard" : "/portal/gate",
      },
      { headers: buildSessionHeaders(session.accessToken, session.refreshToken, isHttpsRequest(req)) }
    );
  } catch (err) {
    console.error("Login route error:", err);
    return json({ error: "Internal authentication error." }, { status: 500 });
  }
}
