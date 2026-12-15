/**
 * Typed Application Error Hierarchy
 * Never leaks internal stack traces or secrets in production responses.
 */
export class AppError extends Error {
  /**
   * @param {Object} opts
   * @param {string} opts.code - Machine-readable error code (e.g. "VALIDATION_ERROR")
   * @param {number} [opts.status=500] - HTTP status code
   * @param {string} [opts.safeMessage] - Client-safe error message
   * @param {string} [opts.message] - Internal log message
   * @param {unknown} [opts.details] - Safe validation/field details
   */
  constructor({ code = "INTERNAL_ERROR", status = 500, safeMessage, message, details } = {}) {
    super(message || safeMessage || "An unexpected error occurred.");
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.statusCode = status;
    this.safeMessage = safeMessage || (status >= 500 ? "Internal server error." : this.message);
    this.details = details;
  }

  static badRequest(safeMessage = "Invalid request.", code = "BAD_REQUEST", details) {
    return new AppError({ code, status: 400, safeMessage, details });
  }

  static unauthorized(safeMessage = "Authentication required.", code = "AUTH_REQUIRED") {
    return new AppError({ code, status: 401, safeMessage });
  }

  static forbidden(safeMessage = "Forbidden.", code = "FORBIDDEN") {
    return new AppError({ code, status: 403, safeMessage });
  }

  static notFound(safeMessage = "Resource not found.", code = "NOT_FOUND") {
    return new AppError({ code, status: 404, safeMessage });
  }

  static conflict(safeMessage = "Conflict.", code = "CONFLICT", details) {
    return new AppError({ code, status: 409, safeMessage, details });
  }

  static validation(details, safeMessage = "Validation failed for request parameters.") {
    return new AppError({ code: "VALIDATION_ERROR", status: 422, safeMessage, details });
  }

  static tooManyRequests(safeMessage = "Too many requests. Please try again later.") {
    return new AppError({ code: "RATE_LIMITED", status: 429, safeMessage });
  }

  static serviceUnavailable(safeMessage = "Service temporarily unavailable.", code = "SERVICE_UNAVAILABLE") {
    return new AppError({ code, status: 503, safeMessage });
  }
}

export default AppError;
