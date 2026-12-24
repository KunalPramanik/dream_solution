import { signToken } from "../../../../../../lib/auth/jwt-session.js";
import { requireAuth } from "../../../../../../lib/auth/require-auth.js";
import { findUserById, updateUser } from "../../../../../../lib/auth/user-store.js";
import { GateState, computeGateProgress } from "../../../../../../lib/auth/gate-state-machine.js";
import { appendAuditLog } from "../../../../../../lib/audit/hash-chain.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const auth = await requireAuth(req, { allowIncompleteGate: true });
    if (!auth.ok) return auth.response;

    const user = findUserById(auth.user.id);
    if (!user) {
      return json({ error: "User not found." }, { status: 404 });
    }

    // Profile edits are only valid during the onboarding gate (after PIN change, before email verification).
    if (user.accountState !== GateState.PIN_CHANGED && user.accountState !== GateState.PROFILE_DRAFT) {
      return json(
        {
          error: "Profile step is not available in the current account state.",
          requiredStep: user.accountState === GateState.TEMP_PIN ? GateState.TEMP_PIN : undefined,
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, guardianName, dob, gender, email, emergencyContact, address, declarationAccepted, photoUrl } = body;

    if (!name || !guardianName || !dob || !email) {
      return json({ error: "Full Name, Father's Name, DOB, and Email are mandatory." }, { status: 400 });
    }

    if (!declarationAccepted) {
      return json({ error: "You must accept the Terms and Device Responsibility Declaration." }, { status: 400 });
    }

    const requestedEmail = String(email).trim().toLowerCase();
    const boundEmail = String(user.email || "")
      .trim()
      .toLowerCase();
    if (boundEmail && requestedEmail !== boundEmail) {
      return json(
        { error: "Your official email is bound to this account and cannot be changed during onboarding." },
        { status: 403 }
      );
    }

    const profileData = {
      name: String(name).trim(),
      guardianName: String(guardianName).trim(),
      dob: String(dob).trim(),
      gender: gender || "Male",
      email: requestedEmail,
      emergencyContact: emergencyContact || null,
      address: address || null,
      photoUrl: photoUrl || null,
      declarationAccepted: true,
      declarationTimestamp: new Date().toISOString(),
    };

    const targetState = GateState.PROFILE_DRAFT;

    updateUser(user.id, {
      name: profileData.name,
      email: profileData.email,
      guardianName: profileData.guardianName,
      dob: profileData.dob,
      gender: profileData.gender,
      profile: profileData,
      accountState: targetState,
      ...(boundEmail ? {} : { emailVerifiedAt: null }),
    });

    appendAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "GATE_PROFILE_SAVED",
      entityType: "profile",
      entityId: user.id,
      payload: { accountState: targetState },
    });

    const updatedToken = signToken(
      {
        ...auth.decoded,
        name: profileData.name,
        accountState: targetState,
      },
      undefined,
      "access"
    );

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
