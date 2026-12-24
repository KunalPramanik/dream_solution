import crypto from "crypto";
import { readDB, writeDB, session, notify, raise } from "../../../lib/server";

export const dynamic = "force-dynamic";

async function run(db, only) {
  const out = { reminded: 0, sent: 0, silent: 0, cleanedLogs: 0 };
  const days = +process.env.REMIND_DAYS || 3;

  // 1. Invoice due payment reminders
  if (db.invoices && Array.isArray(db.invoices)) {
    for (const v of db.invoices) {
      const paid = (v.payments || []).reduce((s, p) => s + +p.amt, 0);
      const due = v.total - paid;
      if (due <= 0 || !v.mobile) continue;

      if (
        only
          ? v.id !== only
          : v.lastRemind && Date.now() - new Date(v.lastRemind).getTime() < days * 864e5
      ) {
        continue;
      }

      out.sent += await notify(
        `Dear ${v.client}, a balance of Rs.${Math.round(due)} is due on invoice ${v.id}. Kindly arrange the payment at your earliest convenience. - M/S Dream Solutions`,
        { owner: false, to: v.mobile, ch: "sms" }
      );
      v.lastRemind = new Date().toISOString();
      out.reminded++;
    }
  }

  // 2. Silent staff alert (working staff with no location for > 5 minutes)
  if (!only && db.presence && Array.isArray(db.presence)) {
    for (const p of db.presence) {
      const e = (db.emp || []).find((x) => x.id === p.id);
      if (e && p.working && Date.now() - new Date(p.t).getTime() > 5 * 60 * 1000) {
        p.status = "Offline (no signal)";
        await raise(
          db,
          e,
          "silent",
          `${e.name} has transmitted no location for 5+ minutes (phone turned off, app closed, or disconnected)`
        );
        out.silent++;
      }
    }
  }

  // 3. Location logs retention cleanup (retention default: 60 days)
  if (!only && db.logs && Array.isArray(db.logs)) {
    const retentionDays = +(process.env.LOCATION_RETENTION_DAYS || 60);
    const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
    const initialCount = db.logs.length;
    db.logs = db.logs.filter((l) => new Date(l.t).getTime() >= cutoff);
    out.cleanedLogs = initialCount - db.logs.length;
  }

  return out;
}

// Scheduled invocation: GET /api/cron (Authorization: Bearer CRON_SECRET, or ?key= strictly in non-production)
export async function GET(req) {
  const url = new URL(req.url);
  const k = url.searchParams.get("key") || "";
  const authHeader = req.headers.get("authorization") || "";
  const cronSecret = process.env.CRON_SECRET || "";
  const allowQueryKey =
    process.env.NODE_ENV !== "production" && process.env.ALLOW_CRON_QUERY_KEY === "true";

  const safeEqual = (a, b) => {
    if (!a || !b) return false;
    const bufA = Buffer.from(String(a), "utf8");
    const bufB = Buffer.from(String(b), "utf8");
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
  };

  const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const isAuthorized =
    (cronSecret && safeEqual(bearerToken, cronSecret)) ||
    (allowQueryKey && cronSecret && safeEqual(k, cronSecret));

  if (!isAuthorized) {
    return Response.json({ error: "Forbidden: valid cron key required." }, { status: 403 });
  }

  const db = readDB();
  const o = await run(db);
  writeDB(db);
  return Response.json({ ok: true, ...o });
}

// Manual trigger from owner portal: POST /api/cron with { id: invoiceId } or { id: "INVITE", to, text }
export async function POST(req) {
  const s = session(req);
  if (!s || s.role !== "owner") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  if (body.id === "INVITE" && body.to && body.text) {
    await notify(body.text, { owner: false, to: body.to, ch: "whatsapp" }).catch(() => {});
    await notify(body.text, { owner: false, to: body.to, ch: "sms" }).catch(() => {});
    return Response.json({ ok: true, invited: body.to });
  }

  const { id } = body;
  const db = readDB();
  const o = await run(db, id);
  writeDB(db);
  return Response.json({ ok: true, ...o });
}
