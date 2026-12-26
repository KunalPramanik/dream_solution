import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getTodayIST } from "./time.js";
import { appendAuditLog } from "./audit/hash-chain.js";
import { dispatchAlert } from "./db/repositories/alert.repository.js";

const dir = process.env.DATA_DIR || path.join(process.cwd(), "data");
const file = path.join(dir, "db.json");

export const KEYS = [
  "items",
  "issues",
  "emp",
  "locs",
  "book",
  "req",
  "invoices",
  "logs",
  "alerts",
  "presence",
  "documents",
  "audit",
  "otps",
  "sessions",
  "incidents",
  "customRates",
  "activeBrands",
  "ownerSettings",
  "deployments",
];

const generateServerUid = (p) => p + "-" + (1000 + (crypto.randomBytes(2).readUInt16BE(0) % 9000));
export const uid = generateServerUid;

export function haversineDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371e3; // metres
  const φ1 = (Number(lat1) * Math.PI) / 180;
  const φ2 = (Number(lat2) * Math.PI) / 180;
  const Δφ = ((Number(lat2) - Number(lat1)) * Math.PI) / 180;
  const Δλ = ((Number(lon2) - Number(lon1)) * Math.PI) / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c); // in meters
}

export function seed() {
  return {
    items: [
      ["CAM-101", "CP Plus 2MP HD Dome Camera", "Camera", 16, "CP-D20-001", ""],
      ["CAM-102", "TrueView 4MP Bullet Camera", "Camera", 12, "TV-B40-002", ""],
      ["CAM-103", "NexusView WiFi PTZ Camera", "Camera", 8, "NV-PTZ-003", ""],
      ["REC-201", "8-Channel NVR", "Recorder", 4, "NVR-8CH-01", ""],
      ["REC-202", "4-Channel DVR", "Recorder", 3, "DVR-4CH-02", ""],
      ["HDD-301", "Surveillance HDD 2TB", "HDD", 6, "HDD-2TB-01", ""],
      ["HDD-302", "Surveillance HDD 4TB", "HDD", 4, "HDD-4TB-02", ""],
      ["MON-401", "22-inch LED Monitor", "Monitor", 5, "MON-22-01", ""],
      ["UPS-501", "600VA Line Interactive UPS", "UPS", 6, "UPS-600-01", ""],
      ["BOX-601", "8-Channel Power Box", "Power box", 8, "PWR-8CH-01", ""],
      ["LAP-701", "Core i5 Laptop 16GB", "Laptop", 4, "LAP-I5-01", ""],
      ["DSK-702", "Desktop Computer Full Set", "Desktop", 2, "DSK-SET-01", ""],
      ["PRN-703", "HP Laser Printer", "Printer", 3, "PRN-HP-01", ""],
      ["CBL-801", "CAT6 Cable Roll (305m)", "Cable", 10, "CAT6-305M", ""],
      ["ADP-802", "12V 2A Power Adapter", "Adapter", 25, "ADP-12V2A", ""],
      ["SIM-901", "Airtel 4G IoT Data SIM", "SIM", 6, "SIM-8991-01", "Airtel 4G Unlimited Data"],
    ].map(([id, name, cat, qty, barcode, sim]) => ({
      id,
      name,
      cat,
      qty,
      barcode: barcode || "",
      sim: sim || "",
    })),
    locs: [
      { id: "sdo-kalna", name: "SDO Office, Kalna", lat: 23.2186, lng: 88.3667, r: 50 },
      { id: "purbasthali-bdo", name: "Purbasthali-II BDO Office", lat: 23.456, lng: 88.334, r: 60 },
      { id: "kasthasali-hq", name: "Dream Solutions HQ, Kasthasali", lat: 23.452, lng: 88.328, r: 50 },
    ],
    issues: [],
    emp: [],
    book: [],
    req: [],
    invoices: [],
    logs: [],
    alerts: [],
    presence: [],
    documents: [],
    incidents: [],
    audit: [],
    otps: [],
    sessions: [],
    customRates: {
      cam: { rent: 150, buy: 1800 },
      rec: { rent: 300, buy: 5000 },
      hdd: { rent: 50, buy: 2500 },
      monitor: { rent: 250, buy: 5500 },
      ups: { rent: 150, buy: 3000 },
      pwr: { rent: 50, buy: 1200 },
      laptop: { rent: 600, buy: 32000 },
      desktop: { rent: 500, buy: 24000 },
      printer: { rent: 350, buy: 14000 },
      router: { rent: 150, buy: 2800 },
      fire_smoke: { rent: 120, buy: 950 },
      fire_heat: { rent: 120, buy: 1100 },
      fire_panel: { rent: 450, buy: 6500 },
      fire_hooter: { rent: 80, buy: 850 },
      fire_mcp: { rent: 60, buy: 650 },
      fire_gas: { rent: 140, buy: 1450 },
    },
    activeBrands: {
      cctv: ["CP Plus", "TrueView", "NexusView", "Hikvision", "Dahua", "Uniview", "Honeywell", "Bosch", "Panasonic"],
      it: ["HP", "Dell", "Lenovo", "Acer", "Asus", "Apple"],
      fire: ["Agni", "Apollo", "Ravel", "Honeywell Morley", "Ceasefire", "Schneider Electric"],
      storage: [
        "Western Digital (WD Purple)",
        "Seagate (SkyHawk AI)",
        "Toshiba (S300 Surveillance)",
        "SanDisk High Endurance",
        "Kingston",
      ],
    },
    ownerSettings: {
      ownerPinHash: process.env.OWNER_PIN_HASH || "",
      ownerEmail: process.env.OWNER_EMAIL || "",
      ownerPhone: process.env.OWNER_PHONE || "",
    },
    deployments: [
      {
        id: "DEP-PUR-101",
        name: "Kasthasali Primary School (Polling Booth 104-105)",
        type: "election",
        categoryLabel: "Election Webcasting",
        district: "Purba Bardhaman",
        subDivision: "Kalna",
        address: "Kasthasali, PO Purbasthali, Purba Bardhaman 713513",
        lat: 23.4542,
        lng: 88.3421,
        radiusMeters: 300,
        supervisingOfficerId: "DS-ELC-101",
        supervisingOfficerName: "Amitava Roy (Nodal Surveillance Officer)",
        supervisingOfficerMobile: "9832000002",
        assignedWorkerIds: ["DS-EMP-001"],
        status: "in_progress",
        equipment: [
          {
            id: "EQ-101-1",
            name: "CP Plus 2MP HD Dome Camera",
            cat: "Camera",
            qty: 2,
            serial: "CP-D20-4101",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
          {
            id: "EQ-101-2",
            name: "12V 2A Power Adapter",
            cat: "Adapter",
            qty: 2,
            serial: "ADP-12V-551",
            status: "faulty",
            faultNote: "Burnt coil on voltage surge; standby unit required immediately",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
          {
            id: "EQ-101-3",
            name: "Airtel 4G IoT SIM + Dual-SIM Router",
            cat: "SIM/Router",
            qty: 1,
            serial: "SIM-8991-01",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
          {
            id: "EQ-101-4",
            name: "Cat6 Patch Cable 50m",
            cat: "Cable",
            qty: 2,
            serial: "CAT6-50M-01",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
          {
            id: "EQ-101-5",
            name: "600VA Line Interactive UPS",
            cat: "UPS",
            qty: 1,
            serial: "UPS-600-01",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
        ],
        checkins: [
          {
            workerId: "DS-EMP-001",
            workerName: "Subrata Mondal",
            timestamp: new Date().toISOString(),
            lat: 23.45415,
            lng: 88.34212,
            distanceMeters: 14,
            isGeoLocked: true,
            status: "On-Site Verified",
            remarks: "All 2 cameras mounted facing ballot unit & entry, adapter 2 damaged.",
          },
        ],
        liveStreamActive: true,
      },
      {
        id: "DEP-PUR-102",
        name: "Kalna Maharaja's High School (WBBSE Center 201)",
        type: "board_exam",
        categoryLabel: "Board Examination Hall",
        district: "Purba Bardhaman",
        subDivision: "Kalna",
        address: "Kalna Town, Purba Bardhaman 713409",
        lat: 23.2201,
        lng: 88.3654,
        radiusMeters: 250,
        supervisingOfficerId: "DS-EXM-201",
        supervisingOfficerName: "Priyanka Sen (Centre In-Charge)",
        supervisingOfficerMobile: "9832000003",
        assignedWorkerIds: ["DS-EMP-001"],
        status: "live_active",
        equipment: [
          {
            id: "EQ-102-1",
            name: "CP Plus 2MP HD Dome Camera",
            cat: "Camera",
            qty: 6,
            serial: "CP-D20-7719",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
          {
            id: "EQ-102-2",
            name: "8-Channel NVR + 4TB HDD",
            cat: "Recorder",
            qty: 1,
            serial: "NVR-8CH-01",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
          {
            id: "EQ-102-3",
            name: "12V 2A Power Adapter",
            cat: "Adapter",
            qty: 6,
            serial: "ADP-12V-802",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
          {
            id: "EQ-102-4",
            name: "22-inch LED Monitor",
            cat: "Monitor",
            qty: 1,
            serial: "MON-22-01",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
        ],
        checkins: [],
        liveStreamActive: true,
      },
      {
        id: "DEP-PAS-201",
        name: "Asansol Durgapur Collegiate School (Booth 12-16)",
        type: "election",
        categoryLabel: "Election Webcasting",
        district: "Paschim Bardhaman",
        subDivision: "Asansol Sadar",
        address: "Collegiate Road, Asansol, Paschim Bardhaman 713303",
        lat: 23.6889,
        lng: 86.9661,
        radiusMeters: 300,
        supervisingOfficerId: "DS-ELC-102",
        supervisingOfficerName: "Rajesh Banerjee (District Election Officer)",
        supervisingOfficerMobile: "9832000004",
        assignedWorkerIds: ["DS-EMP-003"],
        status: "planned",
        equipment: [
          {
            id: "EQ-201-1",
            name: "TrueView 4MP Bullet Camera",
            cat: "Camera",
            qty: 4,
            serial: "TV-B40-221",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Anup Roy",
          },
          {
            id: "EQ-201-2",
            name: "12V 2A Power Adapter",
            cat: "Adapter",
            qty: 4,
            serial: "ADP-12V-601",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Anup Roy",
          },
          {
            id: "EQ-201-3",
            name: "Airtel 4G IoT SIM + Dual-SIM Router",
            cat: "SIM/Router",
            qty: 1,
            serial: "SIM-8991-02",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Anup Roy",
          },
        ],
        checkins: [],
        liveStreamActive: false,
      },
      {
        id: "DEP-NAD-301",
        name: "Krishnanagar Collegiate School (Booth 71-74)",
        type: "election",
        categoryLabel: "Election Webcasting",
        district: "Nadia",
        subDivision: "Krishnanagar Sadar",
        address: "Krishnanagar, Nadia 741101",
        lat: 23.4013,
        lng: 88.5034,
        radiusMeters: 300,
        supervisingOfficerId: "DS-ELC-103",
        supervisingOfficerName: "Tapas Das (Nadia Election Observer)",
        supervisingOfficerMobile: "9832000007",
        assignedWorkerIds: [],
        status: "planned",
        equipment: [
          {
            id: "EQ-301-1",
            name: "CP Plus 2MP Dome Camera",
            cat: "Camera",
            qty: 4,
            serial: "CP-D20-9901",
            status: "pending",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "",
          },
          {
            id: "EQ-301-2",
            name: "12V 2A Power Adapter",
            cat: "Adapter",
            qty: 4,
            serial: "ADP-12V-771",
            status: "pending",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "",
          },
        ],
        checkins: [],
        liveStreamActive: false,
      },
      {
        id: "DEP-PUR-103",
        name: "Kalna Barowari Durga Puja Mega Pandal",
        type: "durga_puja",
        categoryLabel: "Durga Puja Mega Pandal",
        district: "Purba Bardhaman",
        subDivision: "Kalna",
        address: "Station Road, Kalna, Purba Bardhaman 713409",
        lat: 23.223,
        lng: 88.362,
        radiusMeters: 400,
        supervisingOfficerId: "DS-ELC-101",
        supervisingOfficerName: "Amitava Roy (Nodal Surveillance Officer)",
        supervisingOfficerMobile: "9832000002",
        assignedWorkerIds: ["DS-EMP-001"],
        status: "live_active",
        equipment: [
          {
            id: "EQ-103-1",
            name: "NexusView WiFi PTZ Camera 360°",
            cat: "Camera",
            qty: 2,
            serial: "NV-PTZ-003",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
          {
            id: "EQ-103-2",
            name: "TrueView 4MP Bullet Camera",
            cat: "Camera",
            qty: 6,
            serial: "TV-B40-002",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
          {
            id: "EQ-103-3",
            name: "12V 2A Power Adapter",
            cat: "Adapter",
            qty: 8,
            serial: "ADP-12V-888",
            status: "working",
            faultNote: "",
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedBy: "Subrata Mondal",
          },
        ],
        checkins: [],
        liveStreamActive: true,
      },
    ],
  };
}

export function readDB() {
  let d = {};
  try {
    if (fs.existsSync(file)) {
      d = JSON.parse(fs.readFileSync(file, "utf8"));
    }
  } catch (err) {
    console.error("Error reading database file, using fallback:", err);
  }
  const s = seed();
  for (const k of KEYS) {
    if (!d[k]) d[k] = s[k];
  }
  return d;
}

const globalForDbLock = globalThis;
if (!globalForDbLock.__dsDbWriteQueue) {
  globalForDbLock.__dsDbWriteQueue = Promise.resolve();
}

/**
 * Serializes asynchronous database read-modify-write cycles in-process.
 */
export function withDBLock(fn) {
  const next = globalForDbLock.__dsDbWriteQueue.then(() => fn());
  globalForDbLock.__dsDbWriteQueue = next.catch(() => {});
  return next;
}

export function writeDB(db) {
  try {
    fs.mkdirSync(dir, { recursive: true });
    const tempFile = `${file}.tmp.${process.pid}.${Date.now()}.${crypto.randomBytes(4).toString("hex")}`;
    fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tempFile, file);
  } catch (err) {
    console.error("Error writing database file:", err);
  }
}

const SEC = () => {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  throw new Error("AUTH_SECRET is required.");
};

export function hashPin(pin) {
  return crypto
    .createHmac("sha256", SEC())
    .update(String(pin || "").trim())
    .digest("hex");
}

const mac = (b) => crypto.createHmac("sha256", SEC()).update(b).digest("base64url");

export const sign = (o) => {
  const b = Buffer.from(JSON.stringify(o)).toString("base64url");
  return b + "." + mac(b);
};

export function verifySignedToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [b, s] = parts;
  if (!b || !s) return null;
  const expected = mac(b);
  if (s.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expected))) return null;
  try {
    const o = JSON.parse(Buffer.from(b, "base64url").toString());
    if (o.exp && o.exp < Date.now()) return null;
    return o;
  } catch {
    return null;
  }
}

export function session(req) {
  let token = null;

  // 1. Check Cookie header: ds_s=...
  const cookieHeader = req.headers.get("cookie") || "";
  const match = cookieHeader.match(/ds_s=([^;]+)/);
  if (match) {
    token = decodeURIComponent(match[1].trim());
  }

  // 2. Fallback to Authorization: Bearer <token> (for mobile native app)
  if (!token) {
    const authHeader = req.headers.get("authorization") || "";
    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.slice(7).trim();
    }
  }

  if (!token) return null;
  const s = verifySignedToken(token);
  if (!s) return null;

  // Enforce staff active dates & disabled status
  if (s.role === "emp" && s.id !== "OWNER") {
    try {
      const db = readDB();
      const emp = db.emp.find((x) => x.id === s.id);
      if (!emp || !emp.active) return null;
      const today = getTodayIST();
      if (emp.empType !== "permanent" && emp.from && emp.to && (today < emp.from || today > emp.to)) {
        return null;
      }
    } catch {
      // If check fails gracefully maintain session
    }
  }

  return s;
}

// Format phone number to standard 10 or 12 digit international string
export const num = (n) => {
  const clean = String(n || "").replace(/\D/g, "");
  return clean.length === 10 ? "91" + clean : clean;
};

// Unified notification dispatcher (WhatsApp Cloud API, SMS, Email)
export async function notify(text, { owner = true, to, ch } = {}) {
  const chans = (ch || process.env.NOTIFY_CHANNELS || "wa,sms").split(",");
  let ok = 0;

  const wa = async (target) => {
    if (!chans.includes("wa") || !process.env.WA_TOKEN || !process.env.WA_PHONE_ID) return;
    try {
      const r = await fetch(`https://graph.facebook.com/v20.0/${process.env.WA_PHONE_ID}/messages`, {
        method: "POST",
        headers: {
          Authorization: "Bearer " + process.env.WA_TOKEN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: num(target),
          type: "text",
          text: { body: text },
        }),
      });
      if (r && r.ok) ok++;
    } catch (err) {
      console.error("WhatsApp notification error:", err.message);
    }
  };

  const sms = async (target) => {
    // Supports Twilio or Fast2SMS / MSG91
    const sid = process.env.TWILIO_SID;
    const tok = process.env.TWILIO_TOKEN;
    const from = process.env.TWILIO_FROM;

    if (!chans.includes("sms")) return;

    if (sid && tok && from) {
      try {
        const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
          method: "POST",
          headers: {
            Authorization: "Basic " + Buffer.from(sid + ":" + tok).toString("base64"),
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            To: "+" + num(target),
            From: from,
            Body: text,
          }),
        });
        if (r && r.ok) ok++;
      } catch (err) {
        console.error("Twilio SMS error:", err.message);
      }
    } else if (process.env.FAST2SMS_API_KEY) {
      try {
        const r = await fetch("https://www.fast2sms.com/dev/bulkV2", {
          method: "POST",
          headers: {
            authorization: process.env.FAST2SMS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            route: "q",
            message: text,
            numbers: String(target).slice(-10),
          }),
        });
        if (r && r.ok) ok++;
      } catch (err) {
        console.error("Fast2SMS error:", err.message);
      }
    }
  };

  const targets = [];
  if (owner && process.env.OWNER_PHONE) {
    targets.push(process.env.OWNER_PHONE);
  }
  if (to) {
    targets.push(to);
  }

  await Promise.all(targets.flatMap((n) => [wa(n), sms(n)]));
  return ok;
}

// Add alert and notify owner (debounced: max once per 10 mins per employee & kind)
export async function raise(db, e, kind, msg) {
  const last = db.alerts.find((a) => a.emp === e.id && a.kind === kind);
  if (last && Date.now() - new Date(last.t).getTime() < 6e5) return;

  const alertItem = {
    id: uid("AL"),
    t: new Date().toISOString(),
    emp: e.id,
    name: e.name,
    kind,
    msg,
    seen: false,
  };

  db.alerts.unshift(alertItem);
  db.alerts = db.alerts.slice(0, 500);
  try {
    dispatchAlert({
      title: `${kind ? String(kind).toUpperCase() : "ALERT"}: ${e.name}`,
      message: msg,
      severity: kind === "silent" ? "HIGH" : "MEDIUM",
      type: "FIELD_ALERT",
      metadata: { empId: e.id, kind },
    });
  } catch {}
  await notify("DREAM SOLUTIONS ALERT: " + msg);
}

// Audit logger for sensitive actions, logins, doc views
export function logAudit(db, { userId, userName, action, targetId = "", details = "", ip = "" }) {
  if (db) {
    if (!db.audit) db.audit = [];
    db.audit.unshift({
      id: uid("AUD"),
      t: new Date().toISOString(),
      userId,
      userName,
      action,
      targetId,
      details,
      ip,
    });
    db.audit = db.audit.slice(0, 2000);
  }
  try {
    appendAuditLog({
      actorId: userId || "SYSTEM",
      actorRole: userName || "user",
      action: action || "LEGACY_AUDIT",
      entityId: targetId || "SYSTEM",
      payload: { details, ip },
    });
  } catch {}
}
