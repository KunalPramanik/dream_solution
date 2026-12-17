import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { createStaffMember, getStaffList } from "../../../../../lib/staff/staff-store.js";
import { exportStaffRosterToCSV } from "../../../../../lib/staff/csv-exporter.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.DEO],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const staffType = searchParams.get("staffType");
    const role = searchParams.get("role");
    const projectCategory = searchParams.get("projectCategory");
    const status = searchParams.get("status");
    const district = searchParams.get("district");
    const format = searchParams.get("format");

    const list = getStaffList({ staffType, role, projectCategory, status, district });

    if (format === "csv") {
      const csv = exportStaffRosterToCSV(list);
      return new Response(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="dream_solutions_staff_roster.csv"',
        },
      });
    }

    return json({
      success: true,
      count: list.length,
      staff: list,
    });
  } catch (err) {
    return json({ error: "Error retrieving staff roster." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    if (!caller || (caller.role !== Roles.OWNER && caller.role !== Roles.TECHNICAL_ADMIN)) {
      return json({ error: "Only Owner or Technical Admin can onboard staff." }, { status: 403 });
    }

    const body = await req.json();
    const {
      name,
      mobile,
      email,
      role,
      staffType,
      projectCategory,
      jurisdiction,
      permissions,
      validityDays,
      wagesOrContractPaise,
    } = body;

    const newStaff = createStaffMember({
      name,
      mobile,
      email,
      role,
      staffType,
      projectCategory,
      jurisdiction,
      permissions,
      validityDays,
      wagesOrContractPaise,
      createdBy: caller.id,
    });

    const { generatedTempPassword, generatedPin, ...publicStaffRecord } = newStaff;

    return json({
      success: true,
      message: `Staff member registered with Auto-ID: ${newStaff.id}`,
      staff: publicStaffRecord,
      initialCredentials: {
        id: newStaff.id,
        email: newStaff.email,
        mobile: newStaff.mobile,
        tempPassword: generatedTempPassword,
        pin: generatedPin,
      },
    });
  } catch (err) {
    return json({ error: err.message || "Error creating staff record." }, { status: 500 });
  }
}
