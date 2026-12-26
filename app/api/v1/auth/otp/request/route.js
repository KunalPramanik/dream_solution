import { findUserByIdentifier } from "../../../../../../lib/auth/user-store.js";
import { createOtp } from "../../../../../../lib/auth/otp-service.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const body = await req.json();
    const { identifier } = body;

    if (!identifier) {
      return json({ error: "Identifier is required." }, { status: 400 });
    }

    const user = findUserByIdentifier(identifier);
    if (user) {
      // Send OTP to email or mobile
      const destination = user.email || user.mobile;
      if (destination) {
        const isPrivilegedRole = user.role === "owner" || user.role === "technical_admin";
        if (!isPrivilegedRole) {
          await createOtp(destination, user.email ? "email" : "sms", "login_otp");
        }
      }
    }

    // Always return generic 200 to prevent user enumeration per 06 section 5.3 & section 5.4
    return json({
      status: "SENT_IF_ACCOUNT_EXISTS",
      cooldownSeconds: 60,
      message: "If an account matches this identifier, a one-time code has been dispatched.",
    });
  } catch (err) {
    return json({ error: "Internal error processing OTP request." }, { status: 500 });
  }
}
