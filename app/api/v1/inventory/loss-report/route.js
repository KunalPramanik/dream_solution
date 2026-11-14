import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { AssetCondition } from "../../../../../lib/inventory/asset-schema.js";
import {
  reportAssetIncident,
  approveLossIncident,
  getIncidentReports,
} from "../../../../../lib/inventory/loss-fault-service.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const reports = getIncidentReports();
    return json({ success: true, count: reports.length, reports });
  } catch (err) {
    return json({ error: "Error fetching incident reports." }, { status: 500 });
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
    const body = await req.json();
    const { serialNumber, conditionReported = AssetCondition.FAULTY, reason, photoUrl, gpsLocation, jobVenueId, district } = body;

    if (!serialNumber || !reason) {
      return json({ error: "serialNumber and reason are required." }, { status: 400 });
    }

    const incident = reportAssetIncident({
      serialNumber,
      conditionReported,
      reason,
      photoUrl,
      gpsLocation,
      jobVenueId,
      district,
      reportedByStaffId: caller?.id || decoded.sub,
    });

    return json({
      success: true,
      message: `Incident ${incident.reportId} recorded for asset ${serialNumber}.`,
      incident,
    });
  } catch (err) {
    return json({ error: err.message || "Error submitting incident report." }, { status: 500 });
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
      return json({ error: "Only Owner or Technical Admin can approve loss reports." }, { status: 403 });
    }

    const body = await req.json();
    const { reportId, approvedCondition = AssetCondition.LOST, recoveryPlan } = body;

    if (!reportId) {
      return json({ error: "reportId is required." }, { status: 400 });
    }

    const approved = approveLossIncident(reportId, {
      approvedCondition,
      recoveryPlan,
      reviewerId: caller.id,
    });

    return json({
      success: true,
      message: `Incident ${reportId} approved as ${approvedCondition}.`,
      incident: approved,
    });
  } catch (err) {
    return json({ error: err.message || "Error approving loss incident." }, { status: 500 });
  }
}
