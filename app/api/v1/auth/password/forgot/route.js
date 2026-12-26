import { findUserByIdentifier } from "../../../../../../lib/auth/user-store.js";
import { createOtp } from "../../../../../../lib/auth/otp-service.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const body = await req.json();
    const { identifier } = body;

    if (!identifier) {
      return json({ error: "Email or mobile is required." }, { status: 400 });
    }

    const user = findUserByIdentifier(identifier);
    if (user && user.email) {
      await createOtp(user.email, "email", "password_reset");
    }

    // Generic response to prevent enumeration per 06 section 5.4
    return json({
      status: "OK",
      message: "If an account matches, a recovery code has been sent to the registered email.",
    });
  } catch (err) {
    return json({ error: "Internal error processing password recovery." }, { status: 500 });
  }
}
