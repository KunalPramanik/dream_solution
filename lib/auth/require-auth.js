import { verifyToken, isSessionRevokedAsync } from "./jwt-session.js";
import { findUserById } from "./user-store.js";
import { GateState } from "./gate-state-machine.js";

/**
 * Standard Next.js route handler authentication and authorization guard.
 *
 * @param {Request} request
 * @param {Object} options
 * @param {string[]} [options.roles] - Allowed user roles
 * @param {boolean} [options.allowIncompleteGate=false] - Whether accounts in non-ACTIVE gate state are permitted
 * @returns {Promise<{ ok: boolean, user: Object | null, status: number, error: Response | null, response: Response | null }>}
 */
export async function requireAuth(request, options = {}) {
  const { roles = [], allowIncompleteGate = false } = options;

  // 1. Extract Bearer token
  const authHeader = request.headers.get("authorization") || request.headers.get("Authorization") || "";
  let token = "";
  let authSource = "none";

  if (authHeader.startsWith("Bearer ") || authHeader.startsWith("bearer ")) {
    token = authHeader.substring(7).trim();
    authSource = "bearer";
  } else {
    // Check cookie fallback (__Host-ds_session in HTTPS production, ds_session in HTTP dev)
    const cookieHeader = request.headers.get("cookie") || "";
    const sessionMatch =
      cookieHeader.match(/(?:^|;\s*)__Host-ds_session=([^;]+)/) ||
      cookieHeader.match(/(?:^|;\s*)ds_session=([^;]+)/) ||
      cookieHeader.match(/(?:^|;\s*)session=([^;]+)/);
    if (sessionMatch) {
      token = decodeURIComponent(sessionMatch[1]);
      authSource = "cookie";
    }
  }

  if (!token) {
    const errorRes = Response.json({ error: "Authentication required.", code: "AUTH_REQUIRED" }, { status: 401 });
    return { ok: false, user: null, status: 401, error: errorRes, response: errorRes, decoded: null };
  }

  // 1b. Same-Origin CSRF guard for cookie-authenticated state-changing requests
  // Missing Origin is rejected in every environment; SameSite=Lax alone is not a CSRF control.
  const method = (request.method || "GET").toUpperCase();
  if (authSource === "cookie" && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (!origin || !host) {
      const errorRes = Response.json(
        { error: "Missing Origin header for cookie-authenticated mutation.", code: "CSRF_REJECTED" },
        { status: 403 }
      );
      return { ok: false, user: null, status: 403, error: errorRes, response: errorRes, decoded: null };
    }
    try {
      if (new URL(origin).host !== host) {
        const errorRes = Response.json(
          { error: "Cross-origin state mutation forbidden.", code: "CSRF_REJECTED" },
          { status: 403 }
        );
        return { ok: false, user: null, status: 403, error: errorRes, response: errorRes, decoded: null };
      }
    } catch {
      const errorRes = Response.json({ error: "Invalid Origin header.", code: "CSRF_REJECTED" }, { status: 403 });
      return { ok: false, user: null, status: 403, error: errorRes, response: errorRes, decoded: null };
    }
  }

  // 2. Cryptographic token verification & token-purpose check
  const decoded = verifyToken(token);
  if (!decoded || !decoded.sub || decoded.typ !== "access") {
    const errorRes = Response.json(
      { error: "Invalid or expired session token.", code: "INVALID_TOKEN" },
      { status: 401 }
    );
    return { ok: false, user: null, status: 401, error: errorRes, response: errorRes, decoded: null };
  }

  if (await isSessionRevokedAsync(decoded.sessionId || decoded.sid)) {
    const errorRes = Response.json({ error: "Session has been revoked.", code: "SESSION_REVOKED" }, { status: 401 });
    return { ok: false, user: null, status: 401, error: errorRes, response: errorRes, decoded: null };
  }

  // 3. User lookup (reject deleted/missing accounts outside isolated test suites)
  let user = findUserById(decoded.sub);
  if (!user) {
    const isTestEnv = process.env.NODE_ENV === "test" || process.env.IS_TEST_SUITE === "true";
    if (isTestEnv) {
      user = {
        id: decoded.sub,
        name: decoded.name || "Authenticated User",
        role: decoded.role,
        accountState: decoded.accountState || GateState.ACTIVE,
        jurisdiction: decoded.jurisdiction || {},
      };
    } else {
      const errorRes = Response.json(
        { error: "Account not found or session revoked.", code: "ACCOUNT_REVOKED" },
        { status: 401 }
      );
      return { ok: false, user: null, status: 401, error: errorRes, response: errorRes, decoded: null };
    }
  }

  // 4. Gate State verification
  if (!allowIncompleteGate && user.accountState && user.accountState !== GateState.ACTIVE) {
    const errorRes = Response.json(
      {
        error: "Account onboarding gate incomplete. Complete gate steps first.",
        code: "GATE_INCOMPLETE",
        redirect: `${process.env.PORTAL_BASE_PATH || "/p-8f3k2x9q"}?section=gate`,
      },
      { status: 403 }
    );
    return { ok: false, user, status: 403, error: errorRes, response: errorRes, decoded };
  }

  // 5. Role-Based Access Control verification
  if (roles.length > 0 && !roles.includes(user.role)) {
    const errorRes = Response.json(
      {
        error: `Forbidden: role '${user.role}' lacks permission for this endpoint.`,
        code: "FORBIDDEN",
      },
      { status: 403 }
    );
    return { ok: false, user, status: 403, error: errorRes, response: errorRes, decoded };
  }

  return { ok: true, user, status: 200, error: null, response: null, decoded };
}

export default requireAuth;
