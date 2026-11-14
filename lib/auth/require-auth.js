import { verifyToken } from "./jwt-session.js";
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
  const authHeader =
    request.headers.get("authorization") ||
    request.headers.get("Authorization") ||
    "";
  let token = "";

  if (authHeader.startsWith("Bearer ") || authHeader.startsWith("bearer ")) {
    token = authHeader.substring(7).trim();
  } else {
    // Check cookie fallback
    const cookieHeader = request.headers.get("cookie") || "";
    const sessionMatch = cookieHeader.match(/(?:^|;\s*)(?:ds_session|session)=([^;]+)/);
    if (sessionMatch) {
      token = decodeURIComponent(sessionMatch[1]);
    }
  }

  if (!token) {
    const errorRes = Response.json(
      { error: "Authentication required.", code: "AUTH_REQUIRED" },
      { status: 401 }
    );
    return { ok: false, user: null, status: 401, error: errorRes, response: errorRes };
  }

  // 2. Cryptographic token verification
  const decoded = verifyToken(token);
  if (!decoded || !decoded.sub) {
    const errorRes = Response.json(
      { error: "Invalid or expired session token.", code: "INVALID_TOKEN" },
      { status: 401 }
    );
    return { ok: false, user: null, status: 401, error: errorRes, response: errorRes };
  }

  // 3. User lookup (or token payload fallback)
  let user = findUserById(decoded.sub);
  if (!user) {
    user = {
      id: decoded.sub,
      name: decoded.name || "Authenticated User",
      role: decoded.role,
      accountState: decoded.accountState || GateState.ACTIVE,
      jurisdiction: decoded.jurisdiction || {},
    };
  }

  // 4. Gate State verification
  if (!allowIncompleteGate && user.accountState && user.accountState !== GateState.ACTIVE) {
    const errorRes = Response.json(
      {
        error: "Account onboarding gate incomplete. Complete gate steps first.",
        code: "GATE_INCOMPLETE",
        redirect: "/portal/gate",
      },
      { status: 403 }
    );
    return { ok: false, user, status: 403, error: errorRes, response: errorRes };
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
    return { ok: false, user, status: 403, error: errorRes, response: errorRes };
  }

  return { ok: true, user, status: 200, error: null, response: null };
}

export default requireAuth;
