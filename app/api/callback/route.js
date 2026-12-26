import { readDB, writeDB, uid, notify } from "../../../lib/server";
import { logger } from "../../../lib/logging/logger.js";
import { createInquiry } from "../../../lib/db/repositories/inquiry.repository.js";
import { dispatchAlert } from "../../../lib/db/repositories/alert.repository.js";

const cbRateLimits = {};

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, mobile, time, note, hp } = body || {};

    // 1. Honeypot check (hidden bot field)
    if (hp) {
      // Silently return success to mislead spambots
      return Response.json({ ok: true, message: "Request received." });
    }

    // 2. Rate limiting by IP
    const ip = req.headers.get("x-forwarded-for") || "local";
    const now = Date.now();
    const rl = cbRateLimits[ip] || { count: 0, first: now };
    if (now - rl.first > 10 * 60 * 1000) {
      rl.count = 0;
      rl.first = now;
    }
    if (rl.count >= 4) {
      return Response.json(
        { error: "Too many requests. Please wait a few minutes before submitting again." },
        { status: 429 }
      );
    }
    rl.count++;
    cbRateLimits[ip] = rl;

    // 3. Validation
    const cleanName = String(name || "")
      .trim()
      .slice(0, 80);
    const cleanMobile = String(mobile || "")
      .replace(/\D/g, "")
      .slice(-10);
    const cleanTime = String(time || "Any time")
      .trim()
      .slice(0, 50);
    const cleanNote = String(note || "")
      .trim()
      .slice(0, 400);

    if (cleanName.length < 2) {
      return Response.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (cleanMobile.length !== 10) {
      return Response.json({ error: "Please enter a valid 10-digit mobile number." }, { status: 400 });
    }

    // 4. Save to database
    const db = readDB();
    const id = uid("CB");
    const item = {
      id,
      type: "Call back request",
      name: cleanName,
      mobile: cleanMobile,
      preferredTime: cleanTime,
      note: cleanNote,
      status: "New",
      t: new Date().toISOString(),
    };

    if (!db.req) db.req = [];
    db.req.unshift(item);

    if (!db.alerts) db.alerts = [];
    db.alerts.unshift({
      id: uid("AL"),
      t: new Date().toISOString(),
      kind: "web_request",
      name: cleanName,
      mobile: cleanMobile,
      msg: `New Call Back Request ${id}: ${cleanName} (${cleanMobile}) - Preferred: ${cleanTime}`,
      data: item,
      seen: false,
    });
    db.alerts = db.alerts.slice(0, 500);

    writeDB(db);

    try {
      createInquiry({
        clientName: cleanName,
        mobile: cleanMobile,
        eventType: "CALLBACK_REQUEST",
        notes: `Preferred time: ${cleanTime}. ${cleanNote ? "Note: " + cleanNote : ""}`,
        ipAddress: ip,
      });
      dispatchAlert({
        title: `New Call Back Request: ${cleanName}`,
        message: `Preferred: ${cleanTime}. Mobile: ${cleanMobile}`,
        severity: "INFO",
        type: "CALLBACK_REQUEST",
        metadata: { id, client: cleanName, mobile: cleanMobile },
      });
    } catch {}

    logger.info("Call back request received", {
      id,
      client: cleanName,
      mobile: cleanMobile,
      preferredTime: cleanTime,
    });

    // 5. Notify owner
    await notify(
      `NEW CALL BACK REQUEST ${id}: ${cleanName} (${cleanMobile}). Preferred: ${cleanTime}. ${cleanNote ? "Note: " + cleanNote : ""}`
    );

    return Response.json({
      ok: true,
      id,
      message: "Thank you! We have received your request and will call you soon.",
    });
  } catch (err) {
    console.error("Error in callback route:", err);
    return Response.json({ error: "Failed to process request." }, { status: 500 });
  }
}
