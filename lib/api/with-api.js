import crypto from "crypto";
import { z } from "zod";
import { AppError } from "../errors/app-error.js";
import { requireAuth } from "../auth/require-auth.js";
import { logger } from "../logging/logger.js";
import { redisGet, redisSet } from "../cache/redis-store.js";

const isProd = process.env.NODE_ENV === "production";

/**
 * Unified API Route Wrapper
 * Provides:
 * - Correlation requestId (`x-request-id`)
 * - Centralized `requireAuth(roles)` enforcement
 * - Optional sliding-window rate limiting
 * - Zod validation for `body`, `query`, and `params`
 * - Typed `AppError` handling & structured logging with zero stack leaks in production
 *
 * @param {(ctx: { req: Request, user: Object|null, body: any, query: any, params: any, requestId: string }) => Promise<Response|Object>} handler
 * @param {Object} [options]
 * @param {boolean} [options.auth=false]
 * @param {string[]} [options.roles=[]]
 * @param {boolean} [options.allowIncompleteGate=false]
 * @param {{ body?: z.ZodTypeAny, query?: z.ZodTypeAny, params?: z.ZodTypeAny }} [options.schema]
 * @param {{ windowSec?: number, max?: number, keyPrefix?: string }} [options.rateLimit]
 * @param {string} [options.context="API"]
 */
export function withApi(handler, options = {}) {
  const {
    auth = false,
    roles = [],
    allowIncompleteGate = false,
    schema = {},
    rateLimit = null,
    context = "API",
  } = options;

  return async function wrappedRoute(req, routeContext = {}) {
    const requestId = req.headers.get("x-request-id") || crypto.randomUUID();
    const start = Date.now();

    try {
      // 1. Optional Rate Limit
      if (rateLimit && rateLimit.max > 0) {
        const ip = (req.headers.get("x-forwarded-for") || "127.0.0.1").split(",")[0].trim();
        const windowSec = rateLimit.windowSec || 60;
        const key = `rl:${rateLimit.keyPrefix || context}:${ip}`;
        const rawCount = await redisGet(key);
        const count = Number(rawCount || 0) + 1;
        if (count > rateLimit.max) {
          throw AppError.tooManyRequests();
        }
        await redisSet(key, String(count), windowSec);
      }

      // 2. Authentication & RBAC
      let user = null;
      if (auth || roles.length > 0) {
        const authRes = await requireAuth(req, { roles, allowIncompleteGate });
        if (!authRes.ok) {
          const cloned = authRes.response;
          cloned.headers.set("x-request-id", requestId);
          return cloned;
        }
        user = authRes.user;
      }

      // 3. Params, Query, and Body Validation
      const rawParams = routeContext?.params ? await routeContext.params : {};
      const url = new URL(req.url);
      const rawQuery = Object.fromEntries(url.searchParams.entries());

      let rawBody = undefined;
      const method = (req.method || "GET").toUpperCase();
      if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
        const contentType = req.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          try {
            rawBody = await req.json();
          } catch {
            throw AppError.badRequest("Invalid JSON request body.", "INVALID_JSON");
          }
        }
      }

      const params = schema.params ? schema.params.parse(rawParams) : rawParams;
      const query = schema.query ? schema.query.parse(rawQuery) : rawQuery;
      const body = schema.body ? schema.body.parse(rawBody ?? {}) : rawBody;

      // 4. Execute Handler
      const result = await handler({ req, user, body, query, params, requestId });

      const response =
        result instanceof Response
          ? result
          : Response.json(result, { status: 200 });

      response.headers.set("x-request-id", requestId);
      return response;
    } catch (err) {
      if (err instanceof z.ZodError) {
        const fieldErrors = {};
        for (const issue of err.issues) {
          fieldErrors[issue.path.join(".") || "_root"] = issue.message;
        }
        logger.warn(`Validation error in ${context}`, { requestId, errors: fieldErrors });
        return Response.json(
          {
            success: false,
            error: "Validation failed for request parameters.",
            code: "VALIDATION_ERROR",
            errors: fieldErrors,
            requestId,
          },
          { status: 422, headers: { "x-request-id": requestId } }
        );
      }

      const isAppErr = err instanceof AppError;
      const status = isAppErr ? err.status : Number(err?.statusCode || err?.status || 500);
      const code = err?.code || (status >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR");
      const safeMessage = isAppErr
        ? err.safeMessage
        : isProd && status >= 500
          ? "Internal server error."
          : err?.message || "An unexpected error occurred.";

      logger.error(`Request failed in ${context}`, {
        requestId,
        status,
        code,
        durationMs: Date.now() - start,
        message: err?.message,
        stack: !isProd ? err?.stack : undefined,
      });

      return Response.json(
        {
          success: false,
          error: safeMessage,
          code,
          ...(isAppErr && err.details ? { details: err.details } : {}),
          requestId,
        },
        { status, headers: { "x-request-id": requestId } }
      );
    }
  };
}

export default withApi;
