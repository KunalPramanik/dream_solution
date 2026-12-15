const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel = process.env.LOG_LEVEL || (process.env.NODE_ENV === "production" ? "info" : "debug");
const isProduction = process.env.NODE_ENV === "production";

/**
 * Redacts sensitive PII and cryptographic tokens from strings or objects.
 */
export function redactPII(input) {
  if (input === null || input === undefined) return input;

  if (typeof input === "string") {
    let sanitized = input;

    // Mask phone numbers (Indian 10-12 digit format: +91 9832000000, 9832000000)
    sanitized = sanitized.replace(/(?:\+91[\s-]?)?([6-9]\d{5})(\d{4})\b/g, "XXXXXX$2");

    // Mask Aadhaar numbers (12 digits)
    sanitized = sanitized.replace(/\b\d{4}[-\s]?\d{4}[-\s]?(\d{4})\b/g, "XXXX-XXXX-$1");

    // Mask email addresses (keep first char and domain)
    sanitized = sanitized.replace(
      /\b([a-zA-Z0-9_.+-])[a-zA-Z0-9_.+-]*@([a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)\b/g,
      "$1***@$2"
    );

    // Mask Bearer tokens / JWTs
    sanitized = sanitized.replace(/Bearer\s+[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/gi, "Bearer [REDACTED_JWT]");

    // Mask PINs
    sanitized = sanitized.replace(/(?:pin|password|secret)["']?\s*[:=]\s*["']?(\d{4,8})["']?/gi, "pin:[REDACTED]");

    return sanitized;
  }

  if (Array.isArray(input)) {
    return input.map(redactPII);
  }

  if (typeof input === "object") {
    const cleaned = {};
    for (const [key, val] of Object.entries(input)) {
      const lower = key.toLowerCase();
      if (
        lower.includes("secret") ||
        lower.includes("password") ||
        lower.includes("pin") ||
        lower.includes("token") ||
        lower.includes("auth") ||
        lower.includes("key")
      ) {
        cleaned[key] = "[REDACTED]";
      } else if (lower.includes("aadhaar") && typeof val === "string") {
        cleaned[key] = val.replace(/\d{8}(\d{4})/, "XXXXXXXX$1");
      } else {
        cleaned[key] = redactPII(val);
      }
    }
    return cleaned;
  }

  return input;
}

function output(level, message, meta) {
  if (LOG_LEVELS[level] < LOG_LEVELS[currentLevel]) return;

  const timestamp = new Date().toISOString();
  const cleanMessage = redactPII(message);
  const cleanMeta = meta !== undefined ? redactPII(meta) : undefined;

  if (isProduction) {
    const logObj = {
      timestamp,
      level: level.toUpperCase(),
      message: cleanMessage,
      ...(cleanMeta ? { meta: cleanMeta } : {}),
    };
    process.stdout.write(`${JSON.stringify(logObj)}\n`);
  } else {
    const metaStr = cleanMeta ? ` ${JSON.stringify(cleanMeta)}` : "";
    const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
    if (level === "error") {
      console.error(`${prefix} ${cleanMessage}${metaStr}`);
    } else if (level === "warn") {
      console.warn(`${prefix} ${cleanMessage}${metaStr}`);
    } else {
      console.log(`${prefix} ${cleanMessage}${metaStr}`);
    }
  }
}

export const logger = {
  debug: (msg, meta) => output("debug", msg, meta),
  info: (msg, meta) => output("info", msg, meta),
  warn: (msg, meta) => output("warn", msg, meta),
  error: (msg, meta) => output("error", msg, meta),
};

export default logger;
