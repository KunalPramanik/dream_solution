import { rotateRefreshToken } from "../../../../../../lib/auth/jwt-session.js";

const json = (data, init) => Response.json(data, init);

function isHttpsRequest(req) {
  const proto = req?.headers?.get("x-forwarded-proto") || "";
  return proto.split(",")[0].trim().toLowerCase() === "https" || String(req?.url || "").startsWith("https://");
}

export async function POST(req) {
  try {
    const isHttps = isHttpsRequest(req);
    const prefix = isHttps ? "__Host-" : "";
    const body = await req.json().catch(() => ({}));
    const cookieHeader = req.headers.get("cookie") || "";
    const refreshMatch =
      cookieHeader.match(/(?:^|;\s*)__Host-ds_refresh=([^;]+)/) || cookieHeader.match(/(?:^|;\s*)ds_refresh=([^;]+)/);
    const cookieRefresh = refreshMatch ? decodeURIComponent(refreshMatch[1]) : "";
    const refreshToken = body.refreshToken || cookieRefresh;
    const deviceId = body.deviceId || "default_device";

    if (!refreshToken) {
      return json({ error: "Refresh token is required." }, { status: 401 });
    }

    const rotated = rotateRefreshToken(refreshToken, deviceId);
    if (!rotated || !rotated.success || !rotated.accessToken || !rotated.refreshToken) {
      const clearHeaders = new Headers();
      clearHeaders.append("Set-Cookie", "ds_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
      clearHeaders.append("Set-Cookie", "ds_refresh=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0");
      if (isHttps) {
        clearHeaders.append("Set-Cookie", "__Host-ds_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
        clearHeaders.append("Set-Cookie", "__Host-ds_refresh=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
      }
      return json(
        { error: rotated?.error || "Invalid, expired, or reused refresh token.", code: "REFRESH_FAILED" },
        { status: 401, headers: clearHeaders }
      );
    }

    const headers = new Headers();
    const sessionCookie = [
      `${prefix}ds_session=${encodeURIComponent(rotated.accessToken)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      "Max-Age=900",
    ];
    if (isHttps) sessionCookie.push("Secure");
    headers.append("Set-Cookie", sessionCookie.join("; "));

    const refreshCookie = [
      `${prefix}ds_refresh=${encodeURIComponent(rotated.refreshToken)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      "Max-Age=2592000",
    ];
    if (isHttps) refreshCookie.push("Secure");
    headers.append("Set-Cookie", refreshCookie.join("; "));

    return json(
      {
        status: "OK",
        success: true,
        tokens: {
          accessToken: rotated.accessToken,
          refreshToken: rotated.refreshToken,
        },
      },
      { headers }
    );
  } catch (err) {
    return json({ error: "Internal error refreshing token." }, { status: 500 });
  }
}
