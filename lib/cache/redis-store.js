import net from "net";
import tls from "tls";

/**
 * Lightweight zero-dependency Redis client supporting:
 * - Standard TCP (`redis://...`) and TLS (`rediss://...`) via RESP2
 * - Automatic in-memory Map fallback when REDIS_URL is not configured
 */

const globalForRedis = globalThis;
if (!globalForRedis.__dsRedisFallback) {
  globalForRedis.__dsRedisFallback = new Map();
}
const fallbackMap = globalForRedis.__dsRedisFallback;

function encodeResp(args) {
  let out = `*${args.length}\r\n`;
  for (const arg of args) {
    const s = String(arg);
    out += `$${Buffer.byteLength(s, "utf8")}\r\n${s}\r\n`;
  }
  return out;
}

function sendRedisCommand(redisUrl, args, timeoutMs = 1500) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(redisUrl);
    } catch (err) {
      return reject(err);
    }

    const useTls = parsed.protocol === "rediss:";
    const host = parsed.hostname || "127.0.0.1";
    const port = Number(parsed.port || 6379);
    const password = parsed.password ? decodeURIComponent(parsed.password) : "";

    const socket = useTls
      ? tls.connect({ host, port, rejectUnauthorized: true })
      : net.createConnection({ host, port });

    let buffer = "";
    let settled = false;

    const finish = (err, val) => {
      if (settled) return;
      settled = true;
      try {
        socket.destroy();
      } catch {}
      if (err) reject(err);
      else resolve(val);
    };

    socket.setTimeout(timeoutMs, () => finish(new Error("Redis timeout")));
    socket.on("error", (err) => finish(err));

    socket.on("connect", () => {
      let payload = "";
      if (password) payload += encodeResp(["AUTH", password]);
      payload += encodeResp(args);
      socket.write(payload);
    });

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\r\n");
      // Wait for at least one complete RESP line (skip AUTH +OK if password was sent)
      const targetIdx = password ? 1 : 0;
      const nonEmpty = lines.filter((l) => l.length > 0);
      if (nonEmpty.length > targetIdx) {
        const line = nonEmpty[targetIdx];
        if (line.startsWith("-")) {
          return finish(new Error(line.slice(1)));
        }
        if (line.startsWith("+")) {
          return finish(null, line.slice(1));
        }
        if (line.startsWith(":")) {
          return finish(null, Number(line.slice(1)));
        }
        if (line.startsWith("$-1")) {
          return finish(null, null);
        }
        if (line.startsWith("$") && nonEmpty.length > targetIdx + 1) {
          return finish(null, nonEmpty[targetIdx + 1]);
        }
      }
    });
  });
}

export async function redisSet(key, value, ttlSec = 0) {
  const redisUrl = process.env.REDIS_URL;
  const serialized = typeof value === "string" ? value : JSON.stringify(value);
  fallbackMap.set(key, {
    value: serialized,
    expiresAt: ttlSec > 0 ? Date.now() + ttlSec * 1000 : null,
  });

  if (!redisUrl || !redisUrl.startsWith("redis")) return true;
  try {
    const args = ttlSec > 0 ? ["SET", key, serialized, "EX", String(ttlSec)] : ["SET", key, serialized];
    await sendRedisCommand(redisUrl, args);
    return true;
  } catch {
    return false;
  }
}

export async function redisGet(key) {
  const redisUrl = process.env.REDIS_URL;
  if (redisUrl && redisUrl.startsWith("redis")) {
    try {
      const val = await sendRedisCommand(redisUrl, ["GET", key]);
      if (val !== null && val !== undefined) return val;
    } catch {
      // Fallback to local map on transient Redis error
    }
  }
  const entry = fallbackMap.get(key);
  if (!entry) return null;
  if (entry.expiresAt && Date.now() > entry.expiresAt) {
    fallbackMap.delete(key);
    return null;
  }
  return entry.value;
}

export async function redisDel(key) {
  fallbackMap.delete(key);
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl || !redisUrl.startsWith("redis")) return true;
  try {
    await sendRedisCommand(redisUrl, ["DEL", key]);
    return true;
  } catch {
    return false;
  }
}

export default { redisSet, redisGet, redisDel };
