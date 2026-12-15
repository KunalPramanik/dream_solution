import fs from "fs";
import path from "path";
import crypto from "crypto";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";

const DATA_FILE = path.join(process.cwd(), "data", "staff-equipment.json");

function getStore() {
  if (!globalThis.__dsStaffEquipment) {
    try {
      if (fs.existsSync(DATA_FILE)) {
        globalThis.__dsStaffEquipment = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      } else {
        globalThis.__dsStaffEquipment = [];
      }
    } catch {
      globalThis.__dsStaffEquipment = [];
    }
  }
  return globalThis.__dsStaffEquipment;
}

function saveStore(items) {
  globalThis.__dsStaffEquipment = items;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
  } catch {}
}

export async function GET(request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const staffId = searchParams.get("staffId");
  const all = getStore();
  const assignments = staffId ? all.filter((a) => a.staffId === staffId) : all;

  return Response.json({ success: true, count: assignments.length, assignments });
}

export async function POST(request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const items = getStore();

    if (body.action === "return" && body.assignmentId) {
      const idx = items.findIndex((a) => a.id === body.assignmentId);
      if (idx === -1) {
        return Response.json({ error: "Assignment not found." }, { status: 404 });
      }
      items[idx] = {
        ...items[idx],
        status: "RETURNED",
        returnedAt: new Date().toISOString(),
        returnedBy: auth.user.id,
      };
      saveStore(items);
      return Response.json({ success: true, assignment: items[idx] });
    }

    if (!body.staffId || !body.staffName) {
      return Response.json({ error: "staffId and staffName are required." }, { status: 400 });
    }

    const assignment = {
      id: `KIT-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      staffId: String(body.staffId),
      staffName: String(body.staffName),
      staffRole: body.staffRole || "technician",
      destination: body.destination || {},
      quantities: {
        cameras: Number(body.quantities?.cameras || 0),
        adapters: Number(body.quantities?.adapters || 0),
        bags: Number(body.quantities?.bags || 0),
        powerbanks: Number(body.quantities?.powerbanks || 0),
        nvrs: Number(body.quantities?.nvrs || 0),
        routers: Number(body.quantities?.routers || 0),
        cables: Number(body.quantities?.cables || 0),
      },
      customFields: Array.isArray(body.customFields)
        ? body.customFields.filter((cf) => cf?.label && String(cf.label).trim())
        : [],
      notes: body.notes || "",
      status: "DISPATCHED",
      assignedBy: auth.user.id,
      assignedAt: new Date().toISOString(),
    };

    const next = [assignment, ...items];
    saveStore(next);
    return Response.json({ success: true, assignment }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message || "Failed to save kit assignment." }, { status: 500 });
  }
}
