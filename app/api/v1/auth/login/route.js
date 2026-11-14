import crypto from "crypto";
import { findUserByIdentifier, findUserById, updateUser } from "../../../../../lib/auth/user-store.js";
import { verifyPinHash } from "../../../../../lib/auth/pin-policy.js";
import { verifyOtp, createOtp } from "../../../../../lib/auth/otp-service.js";
import { createSession, signToken, verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { appendAuditLog } from "../../../../../lib/audit/hash-chain.js";
import { computeGateProgress, GateState } from "../../../../../lib/auth/gate-state-machine.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const body = await req.json();
    const { identifier, pin, otp, mode = "pin", deviceId = "default_device", tempToken } = body;

    // Handle 2-Step OTP completion with tempToken (SPEC-05)
    if (tempToken) {
      const decodedTemp = verifyToken(tempToken);
      if (!decodedTemp || decodedTemp.step !== "OWNER_2STEP_OTP") {
        return json({ error: "Invalid or expired 2-step verification token." }, { status: 401 });
      }
      const ownerUser = findUserById(decodedTemp.sub);
      if (!ownerUser) {
        return json({ error: "User not found." }, { status: 404 });
      }
      if (!otp) {
        return json({ error: "6-digit OTP code is required." }, { status: 400 });
      }

      const otpRes = verifyOtp(ownerUser.email, otp);
      if (!otpRes.success) {
        return json({ error: otpRes.error || "Invalid or expired OTP." }, { status: 401 });
      }

      // 2-Step OTP successful, issue full session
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
      return json({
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
        redirect: isGateComplete ? "/portal/dashboard" : "/portal/gate",
      });
    }

    if (!identifier) {
      return json({ error: "Mobile number or email is required." }, { status: 400 });
    }

    const user = findUserByIdentifier(identifier);
    if (!user) {
      return json({ error: "Invalid credentials or user not registered." }, { status: 401 });
    }

    // Check for pass expiration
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

    // Lockout check (5 failed attempts locks for 15 minutes)
    const now = Date.now();
    if (user.lockoutUntil && user.lockoutUntil > now) {
      const waitMinutes = Math.ceil((user.lockoutUntil - now) / 60000);
      return json(
        { error: `Account locked due to consecutive failed attempts. Retry in ${waitMinutes}m.` },
        { status: 423 }
      );
    }

    if (mode === "otp") {
      if (!otp) {
        return json({ error: "6-digit OTP code is required." }, { status: 400 });
      }
      const otpRes = verifyOtp(user.mobile || user.email, otp);
      if (!otpRes.success) {
        return json({ error: otpRes.error }, { status: 401 });
      }
    } else {
      // PIN mode
      if (!pin) {
        return json({ error: "PIN is required." }, { status: 400 });
      }

      let isValidPin = false;
      if (user.salt && user.pinHash) {
        isValidPin = verifyPinHash(pin, user.salt, user.pinHash);
      }
      if (!isValidPin && user.accountState === GateState.TEMP_PIN && user.tempPin) {
        const bufA = Buffer.from(String(pin));
        const bufB = Buffer.from(String(user.tempPin));
        if (bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)) {
          isValidPin = true;
        }
      }

      if (!isValidPin) {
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
            payload: { reason: "5 consecutive failed PIN attempts" },
          });
          return json(
            { error: "Account locked for 15 minutes due to 5 consecutive failed attempts." },
            { status: 423 }
          );
        } else {
          updateUser(user.id, { failedLoginAttempts: attempts });
          return json(
            { error: `Invalid PIN. ${5 - attempts} attempt(s) remaining before account lockout.` },
            { status: 401 }
          );
        }
      }

      // SPEC-05: Owner 2-Step Login enforcement (email + PIN -> email OTP)
      if (user.role === "owner") {
        if (otp) {
          // If OTP was provided in the initial payload, verify it immediately
          const otpRes = verifyOtp(user.email, otp);
          if (!otpRes.success) {
            return json({ error: otpRes.error || "Invalid or expired OTP." }, { status: 401 });
          }
        } else {
          // Dispatch email OTP and return 2-step challenge
          await createOtp(user.email, "email");
          return json({
            success: true,
            requiresOtp: true,
            twoFactorRequired: true,
            email: user.email.replace(/(.{2})(.*)(@.*)/, "$1***$3"),
            message: "Two-step verification code sent to registered owner email.",
            tempToken: signToken({ sub: user.id, step: "OWNER_2STEP_OTP", deviceId }, 300),
          });
        }
      }
    }

    // Reset failed login count upon success
    updateUser(user.id, {
      failedLoginAttempts: 0,
      lockoutUntil: 0,
      lastLogin: new Date().toISOString(),
    });

    // Create session token with device binding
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

    return json({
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
    });
  } catch (err) {
    return json({ error: "Internal authentication error." }, { status: 500 });
  }
}
