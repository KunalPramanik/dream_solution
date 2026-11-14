import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import {
  addCustomLocation,
  updateCustomLocationStatus,
  getCustomLocations,
  CustomLocationStatus,
} from "../../../../../lib/geo/custom-location-store.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const parentId = searchParams.get("parentId");

    const locations = getCustomLocations({ status, parentId });
    return json({ success: true, count: locations.length, locations });
  } catch (err) {
    return json({ error: "Error fetching custom locations." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    const callerId = decoded?.sub || "anonymous_submitter";

    const body = await req.json();
    const { parentId, parentType, name, type, pin, policeStation, boothCount, meta } = body;

    if (!parentId || !name || !type) {
      return json({ error: "parentId, name, and type are mandatory." }, { status: 400 });
    }

    const record = addCustomLocation({
      parentId,
      parentType,
      name,
      type,
      pin,
      policeStation,
      boothCount,
      createdBy: callerId,
      meta,
    });

    return json({
      success: true,
      message: "Custom location submitted for Owner verification. Status: PENDING_REVIEW.",
      location: record,
    });
  } catch (err) {
    return json({ error: err.message || "Error submitting custom location." }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    if (!caller || (caller.role !== Roles.OWNER && caller.role !== Roles.TECHNICAL_ADMIN)) {
      return json({ error: "Only Owner or Technical Admin can review custom locations." }, { status: 403 });
    }

    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return json({ error: "id and status are required." }, { status: 400 });
    }

    const updated = updateCustomLocationStatus(id, status, caller.id);
    if (!updated) {
      return json({ error: "Custom location not found." }, { status: 404 });
    }

    return json({
      success: true,
      message: `Custom location ${updated.name} updated to status ${status}.`,
      location: updated,
    });
  } catch (err) {
    return json({ error: err.message || "Error reviewing custom location." }, { status: 500 });
  }
}
