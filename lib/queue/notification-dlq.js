import fs from "fs";
import path from "path";
import crypto from "crypto";
import { redisSet } from "../cache/redis-store.js";

const DLQ_FILE = path.join(process.env.DATA_DIR || path.join(process.cwd(), "data"), "notification-dlq.json");

const globalForDlq = globalThis;
if (!globalForDlq.__dsNotificationDlq) {
  globalForDlq.__dsNotificationDlq = [];
}

/**
 * Records a permanently failed external notification into the Dead-Letter Queue (DLQ).
 */
export async function enqueueDeadLetter(entry) {
  const record = {
    id: `DLQ-${crypto.randomBytes(6).toString("hex")}`,
    channel: entry.channel,
    recipient: entry.recipient,
    error: String(entry.error || "Unknown error"),
    attempts: Number(entry.attempts || 1),
    createdAt: new Date().toISOString(),
  };

  globalForDlq.__dsNotificationDlq.push(record);
  if (globalForDlq.__dsNotificationDlq.length > 500) {
    globalForDlq.__dsNotificationDlq.shift();
  }

  try {
    await redisSet(`dlq:${record.id}`, record, 7 * 24 * 60 * 60);
  } catch {}

  try {
    fs.mkdirSync(path.dirname(DLQ_FILE), { recursive: true });
    let existing = [];
    if (fs.existsSync(DLQ_FILE)) {
      existing = JSON.parse(fs.readFileSync(DLQ_FILE, "utf8"));
      if (!Array.isArray(existing)) existing = [];
    }
    existing.push(record);
    if (existing.length > 500) existing = existing.slice(-500);
    const tmp = `${DLQ_FILE}.tmp.${process.pid}.${Date.now()}`;
    fs.writeFileSync(tmp, JSON.stringify(existing, null, 2), "utf8");
    fs.renameSync(tmp, DLQ_FILE);
  } catch {}

  return record;
}

/**
 * Executes an async dispatch function with bounded retries before dead-lettering.
 */
export async function dispatchWithRetry(channel, recipient, fn, maxAttempts = 3) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fn();
      if (res && typeof res.ok === "boolean" && !res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return { delivered: true, attempts: attempt };
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, attempt * 150));
      }
    }
  }
  const dlqRecord = await enqueueDeadLetter({
    channel,
    recipient,
    error: lastError?.message || String(lastError),
    attempts: maxAttempts,
  });
  return { delivered: false, attempts: maxAttempts, dlqId: dlqRecord.id };
}

export function getDeadLetters() {
  return [...globalForDlq.__dsNotificationDlq];
}

export default { enqueueDeadLetter, dispatchWithRetry, getDeadLetters };
