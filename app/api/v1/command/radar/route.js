import {
  getStaffLiveRadar,
  triggerEmergencySos,
  clearEmergencySos,
} from "../../../../../lib/command/command-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

const RADAR_VIEW_ROLES = [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.DEO];
const SOS_CLEAR_ROLES = [Roles.OWNER, Roles.TECHNICAL_ADMIN];

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: RADAR_VIEW_ROLES });
    if (!auth.ok) return auth.response;
    const data = getStaffLiveRadar();
    return Response.json({ success: true, ...data });
  } catch {
    return Response.json({ error: "Failed to load staff radar.", code: "RADAR_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const { action, staffId, venueId, latitude, longitude, message } = body;
    const targetStaffId = SOS_CLEAR_ROLES.includes(auth.user.role) ? staffId || auth.user.id : auth.user.id;

    if (!targetStaffId) {
      return Response.json({ error: "staffId is required.", code: "MISSING_STAFF_ID" }, { status: 400 });
    }

    if (action === "CLEAR") {
      if (!SOS_CLEAR_ROLES.includes(auth.user.role)) {
        return Response.json(
          { error: "Forbidden: only administrators can clear SOS alerts.", code: "FORBIDDEN" },
          { status: 403 }
        );
      }
      const cleared = clearEmergencySos(targetStaffId);
      return Response.json({ success: cleared, cleared });
    }

    const result = triggerEmergencySos({
      staffId: targetStaffId,
      venueId,
      latitude,
      longitude,
      message,
    });

    return Response.json({ success: true, ...result }, { status: 201 });
  } catch {
    return Response.json({ error: "Failed to process SOS request.", code: "SOS_ERROR" }, { status: 500 });
  }
}
