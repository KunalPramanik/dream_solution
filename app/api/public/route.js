import { readDB, writeDB, notify, uid } from "../../../lib/server";

export const dynamic = "force-dynamic";

const publicRateLimits = {};

export async function GET() {
  const db = readDB();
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

  if (process.env.NODE_ENV !== "production") {
    console.log(`\n======================================================`);
    console.log(`[DIRECT OWNER NOTIFICATION - M/S DREAM SOLUTIONS]`);
    console.log(`Type: ${kind.toUpperCase()} | ID: ${id}`);
    console.log(`Client: ${cleanName} | Mobile: ${cleanMobile}`);
    console.log(`Summary: ${summary}`);
    console.log(`Location: ${data.loc || data.addr || data.area || "Kasthasali / Purbasthali"}`);
    console.log(`Recipient: ${process.env.OWNER_EMAIL || "dreamsolution97@gmail.com"}`);
    console.log(`======================================================\n`);
  }

  writeDB(db);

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
