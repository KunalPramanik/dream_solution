import { verifyToken, signToken } from "../../../../../../lib/auth/jwt-session.js";
import { findUserById, updateUser } from "../../../../../../lib/auth/user-store.js";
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

    // Verify user has changed temporary PIN first!
    if (user.accountState === GateState.TEMP_PIN) {
      return json(
        { error: "Must set confidential PIN before editing profile.", requiredStep: GateState.TEMP_PIN },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      name,
      guardianName,
      dob,
      gender,
      email,
      emergencyContact,
      address,
      declarationAccepted,
      photoUrl,
    } = body;

    if (!name || !guardianName || !dob || !email) {
      return json(
        { error: "Full Name, Father's Name, DOB, and Email are mandatory." },
        { status: 400 }
      );
    }

    if (!declarationAccepted) {
      return json(
        { error: "You must accept the Terms and Device Responsibility Declaration." },
        { status: 400 }
      );
    }

    const profileData = {
      name: String(name).trim(),
      guardianName: String(guardianName).trim(),
      dob: String(dob).trim(),
      gender: gender || "Male",
      email: String(email).trim().toLowerCase(),
      emergencyContact: emergencyContact || null,
      address: address || null,
      photoUrl: photoUrl || null,
      declarationAccepted: true,
      declarationTimestamp: new Date().toISOString(),
    };

    const targetState = user.accountState === GateState.PIN_CHANGED ? GateState.PROFILE_DRAFT : user.accountState;

    updateUser(user.id, {
      name: profileData.name,
      email: profileData.email,
      guardianName: profileData.guardianName,
      dob: profileData.dob,
      gender: profileData.gender,
      profile: profileData,
      accountState: targetState,
    });

    appendAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "GATE_PROFILE_SAVED",
      entityType: "profile",
      entityId: user.id,
      payload: { accountState: targetState },
    });

    const updatedToken = signToken({
      ...decoded,
      name: profileData.name,
      accountState: targetState,
    });

    return json({
      success: true,
      accountState: targetState,
      progress: computeGateProgress(targetState),
      nextStep: GateState.EMAIL_VERIFIED,
      accessToken: updatedToken,
      message: "Profile details saved. Proceed to Email OTP verification.",
    });
  } catch (err) {
    return json({ error: "Error saving profile." }, { status: 500 });
  }
}
