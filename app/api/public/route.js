import { readDB, writeDB, notify, uid } from "../../../lib/server";
import { logger } from "../../../lib/logging/logger.js";
import { createBooking } from "../../../lib/db/repositories/booking.repository.js";
import { recordWebsiteBooking } from "../../../lib/commercial/bookings-ledger.js";
import { createInquiry } from "../../../lib/db/repositories/inquiry.repository.js";
import { dispatchAlert } from "../../../lib/db/repositories/alert.repository.js";

export const dynamic = "force-dynamic";

const publicRateLimits = {};

export async function GET(req) {
  const db = readDB();
  const url = req ? new URL(req.url) : null;
  const ref = url?.searchParams.get("ref")?.trim();

  if (ref) {
    const found = (db.book || []).find((b) => String(b.id).toUpperCase() === ref.toUpperCase());
    if (!found) {
      return Response.json({ found: false, error: "Booking reference not found." }, { status: 404 });
    }
    // Masked status response: zero PII (no phone, email, or full street address)
    return Response.json({
      found: true,
      booking: {
        id: found.id,
        status: found.status || "NEW",
        mode: found.mode || "Rent",
        eventType: found.eventType || "CCTV Surveillance",
        from: found.from || "",
        to: found.to || "",
        district: found.district || "",
        updatedAt: found.t || "",
      },
    });
  }

  const total = db.items
    .filter((i) => i.cat === "Camera")
    .reduce((s, i) => s + +i.qty, 0);

  const booked = {};
  db.book
    .filter((b) => b.status !== "Cancelled" && b.mode === "Rent" && b.from)
    .forEach((b) => {
      const start = new Date(b.from);
      const end = new Date(b.to || b.from);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const k = d.toISOString().slice(0, 10);
        booked[k] = (booked[k] || 0) + (+(b.q && b.q.cam) || 0);
      }
    });

  return Response.json({
    total,
    booked,
    customRates: db.customRates || null,
    activeBrands: db.activeBrands || null,
  });
}

export async function POST(req) {
  // 1. Payload size check
  const txt = await req.text();
  if (txt.length > 25000) {
    return Response.json({ error: "Payload too large" }, { status: 413 });
  }

  // 2. Rate limiting by IP
  const ip = req.headers.get("x-forwarded-for") || "local";
  const now = Date.now();
  const rl = publicRateLimits[ip] || { count: 0, first: now };
  if (now - rl.first > 10 * 60 * 1000) {
    rl.count = 0;
    rl.first = now;
  }
  if (rl.count >= 6) {
    return Response.json(
      { error: "Too many submissions. Please wait a few minutes before submitting again." },
      { status: 429 }
    );
  }
  rl.count++;
  publicRateLimits[ip] = rl;

  let body;
  try {
    body = JSON.parse(txt);
  } catch {
    return Response.json({ error: "Invalid JSON format" }, { status: 400 });
  }

  const { kind, data, hp } = body || {};

  // 3. Honeypot check
  if (hp || (data && data.hp)) {
    return Response.json({ ok: true, id: "BK-OK" });
  }

  if (!["book", "req"].includes(kind) || !data) {
    return Response.json({ error: "Invalid submission kind" }, { status: 400 });
  }

  const cleanName = String(data.name || "").trim().slice(0, 100);
  const cleanMobile = String(data.mobile || "").replace(/\D/g, "").slice(-10);

  if (cleanName.length < 2 || cleanMobile.length !== 10) {
    return Response.json({ error: "Please enter your name and a valid 10-digit mobile number." }, { status: 400 });
  }

  const db = readDB();

  // Duplicate booking guard (10-minute window for identical mobile + start date + address)
  if (kind === "book" && Array.isArray(db.book)) {
    const tenMinAgo = now - 10 * 60 * 1000;
    const targetFrom = String(data.from || "");
    const targetAddr = String(data.address || "").trim().toLowerCase();
    const existing = db.book.find((b) => {
      const bTime = b.t ? Date.parse(b.t) : 0;
      return (
        bTime >= tenMinAgo &&
        String(b.mobile || "") === cleanMobile &&
        String(b.from || "") === targetFrom &&
        String(b.address || "").trim().toLowerCase() === targetAddr
      );
    });
    if (existing) {
      return Response.json({
        ok: true,
        id: existing.id,
        duplicate: true,
        message: "Duplicate submission prevented; returning existing booking reference.",
      });
    }
  }

  const id = uid(kind === "book" ? "BK" : "RQ");

  const sanitizedData = {
    ...data,
    name: cleanName,
    mobile: cleanMobile,
    id,
    status: "New",
    t: new Date().toISOString(),
  };

  if (!db[kind]) db[kind] = [];
  db[kind].unshift(sanitizedData);
  writeDB(db);

  // 4. Notify owner and create portal alert
  const summary =
    kind === "book"
      ? `${data.mode || "Booking"} ${data.scale || ""}, est Rs.${Math.round(data.sub || 0)}, ${data.from || ""} to ${data.to || ""}`
      : `${data.type || "Request"} - ${data.issue || data.work || data.scope || ""}`;

  if (!db.alerts) db.alerts = [];
  db.alerts.unshift({
    id: uid("AL"),
    t: new Date().toISOString(),
    kind: "web_request",
    name: cleanName,
    mobile: cleanMobile,
    msg: `New Website ${kind === "book" ? "Booking" : "Inquiry"}: ${cleanName} (${cleanMobile}) - ${summary}`,
    data: sanitizedData,
    seen: false,
  });
  db.alerts = db.alerts.slice(0, 500);

  logger.info("Direct notification recorded", {
    type: kind.toUpperCase(),
    id,
    client: cleanName,
    mobile: cleanMobile,
    summary,
  });

  writeDB(db);

  // Synchronize with database repositories (BE-01) and Owner Portal ledger
  try {
    if (kind === "book") {
      recordWebsiteBooking(sanitizedData);
      createBooking({
        clientName: cleanName,
        mobile: cleanMobile,
        startDate: data.from || new Date().toISOString(),
        endDate: data.to || new Date().toISOString(),
        rentalDays: Number(data.days) || 1,
        advancePaidPaise: Math.round((Number(data.advance) || 0) * 100),
        items: data.items || [],
      });
    } else {
      createInquiry({
        clientName: cleanName,
        mobile: cleanMobile,
        district: data.district || "Purba Bardhaman",
        eventType: data.type || "OTHER",
        notes: summary,
        ipAddress: ip,
      });
    }
    dispatchAlert({
      title: `New Website ${kind === "book" ? "Booking" : "Inquiry"}: ${cleanName}`,
      message: summary,
      severity: "INFO",
      type: "WEB_REQUEST",
      metadata: { id, client: cleanName, mobile: cleanMobile },
    });
  } catch {}

  await notify(
    `NEW ${kind === "book" ? "BOOKING" : "REQUEST"} ${id}: ${cleanName} (${cleanMobile}). ${summary}. ${data.loc || data.addr || data.area || ""}`.slice(0, 400)
  );

  // 5. Customer confirmation message (NO phone numbers exposed!)
  await notify(
    `Dear ${cleanName}, we have received your request (${id}). Our team will review the details and reach out to you shortly. - M/S Dream Solutions`,
    { owner: false, to: cleanMobile }
  );

  return Response.json({ ok: true, id });
}
