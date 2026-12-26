/**
 * Central Error Handler & Validation Response Formatter
 * Satisfies Sprint 2 Task 7: Safe error responses, zero stack trace leaks in production.
 */

import { z } from "zod";
import { logger } from "../logging/logger.js";

const isProduction = process.env.NODE_ENV === "production";

/**
 * Handles errors and returns a safe, compliant Response.
 */
export function handleApiError(err, context = "API_REQUEST") {
  // 1. Zod Validation Errors
  if (err instanceof z.ZodError) {
    const fieldErrors = {};
    for (const issue of err.issues) {
      const field = issue.path.join(".");
      fieldErrors[field] = issue.message;
    }

    logger.warn(`Validation failed in ${context}`, { errors: fieldErrors });

    return Response.json(
      {
        success: false,
        error: "Validation failed for request parameters.",
        code: "VALIDATION_ERROR",
        errors: fieldErrors,
      },
      { status: 422 }
    );
  }

  // 2. Known Domain Errors with explicit status codes
  const status = Number(err.statusCode || err.status || 500);
  const message =
    isProduction && status === 500 ? "Internal server error." : err.message || "An unexpected error occurred.";

  logger.error(`Error in ${context}`, {
    status,
    message: err.message,
    code: err.code,
    stack: !isProduction ? err.stack : undefined,
  });

  return Response.json(
    {
      success: false,
      error: message,
      code: err.code || "INTERNAL_ERROR",
    },
    { status }
  );
}

export default { handleApiError };
