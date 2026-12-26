import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { resolveDistrictScope } from "../../../../../lib/auth/jurisdiction.js";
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

    const scope = resolveDistrictScope(auth.user, district);
    if (!scope.ok) {
      return json({ error: "District jurisdiction access denied." }, { status: 403 });
    }

    const list = getStaffList({ staffType, role, projectCategory, status, district: scope.district });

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
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;

    const caller = auth.user;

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
    console.error("Staff roster POST error:", err);
    return json({ error: "Error creating staff record." }, { status: 500 });
  }
}
