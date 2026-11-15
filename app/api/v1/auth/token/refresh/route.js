import { rotateRefreshToken } from "../../../../../../lib/auth/jwt-session.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const body = await req.json();
    const { refreshToken, deviceId } = body;

    if (!refreshToken) {
      return json({ error: "Refresh token is required." }, { status: 400 });
    }

    const rotated = rotateRefreshToken(refreshToken, deviceId);
    if (!rotated) {
      return json({ error: "Invalid, expired, or reused refresh token." }, { status: 401 });
    }

    return json({
      status: "OK",
      success: true,
      tokens: {
        accessToken: rotated.accessToken,
        refreshToken: rotated.refreshToken,
      },
    });
  } catch (err) {
    return json({ error: "Internal error refreshing token." }, { status: 500 });
  }
}
