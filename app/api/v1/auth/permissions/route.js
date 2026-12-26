import fs from "fs";
import path from "path";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

const DATA_FILE = path.join(process.cwd(), "data", "role-permissions.json");

const DEFAULT_DASHBOARD_PERMISSIONS = {
  owner: [
    "hub",
    "deployments",
    "manifest",
    "stock",
    "roster",
    "inquiries",
    "bookings",
    "rates",
    "billing",
    "attendance",
    "expenses",
    "audit",
    "authority",
    "feeds",
  ],
  technical_admin: [
    "hub",
    "deployments",
    "manifest",
    "stock",
    "roster",
    "inquiries",
    "bookings",
    "rates",
    "billing",
    "attendance",
    "expenses",
    "audit",
    "authority",
    "feeds",
  ],
  stock_manager: ["hub", "manifest", "stock", "inquiries", "bookings"],
  technician: ["hub", "deployments", "manifest", "attendance", "expenses"],
  deo: ["hub", "deployments", "authority", "feeds"],
  block_officer: ["hub", "deployments", "authority", "feeds"],
  authority: ["hub", "authority", "feeds"],
  exam_superintendent: ["hub", "authority", "feeds"],
  puja_organizer: ["hub", "authority", "feeds"],
};

function getPerms() {
  if (!globalThis.__dsDashboardPermissions) {
    try {
      if (fs.existsSync(DATA_FILE)) {
        globalThis.__dsDashboardPermissions = {
          ...DEFAULT_DASHBOARD_PERMISSIONS,
          ...JSON.parse(fs.readFileSync(DATA_FILE, "utf8")),
        };
      } else {
        globalThis.__dsDashboardPermissions = { ...DEFAULT_DASHBOARD_PERMISSIONS };
      }
    } catch {
      globalThis.__dsDashboardPermissions = { ...DEFAULT_DASHBOARD_PERMISSIONS };
    }
  }
  return globalThis.__dsDashboardPermissions;
}

function savePerms(perms) {
  globalThis.__dsDashboardPermissions = perms;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(perms, null, 2), "utf8");
  } catch {}
}

export async function GET(request) {
  const auth = await requireAuth(request, { allowIncompleteGate: true });
  if (!auth.ok) return auth.response;

  const permissions = getPerms();
  return Response.json({
    success: true,
    permissions,
    myAllowedSections: permissions[String(auth.user.role || "").toLowerCase()] || permissions.technician,
  });
}

export async function POST(request) {
  const auth = await requireAuth(request, {
    roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
  });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    if (!body.permissions || typeof body.permissions !== "object") {
      return Response.json({ error: "permissions object is required." }, { status: 400 });
    }
    const merged = {
      ...getPerms(),
      ...body.permissions,
      owner: DEFAULT_DASHBOARD_PERMISSIONS.owner, // Owner always retains full access
    };
    savePerms(merged);
    return Response.json({ success: true, permissions: merged });
  } catch (err) {
    return Response.json({ error: "Failed to update permissions." }, { status: 500 });
  }
}
