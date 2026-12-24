import { requireAuth } from "../../../../../lib/auth/require-auth.js";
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
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.DEO, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;

    let reports = getIncidentReports();

    // Row-level jurisdiction scoping: DEO sees their district, technicians see their own reports.
    if (auth.user.role === Roles.DEO) {
      const district = String(auth.user.jurisdiction?.district || "")
        .trim()
        .toLowerCase();
      if (!district) {
        return json({ error: "District jurisdiction is not configured for this account." }, { status: 403 });
      }
      reports = reports.filter(
        (r) =>
          String(r.district || "")
            .trim()
            .toLowerCase() === district
      );
    } else if (auth.user.role === Roles.TECHNICIAN) {
      reports = reports.filter((r) => r.reportedByStaffId === auth.user.id);
    }

    return json({ success: true, count: reports.length, reports });
  } catch (err) {
    console.error("Loss report GET error:", err);
    return json({ error: "Error fetching incident reports." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;
    const caller = auth.user;
    const body = await req.json();
    const {
      serialNumber,
      conditionReported = AssetCondition.FAULTY,
      reason,
      photoUrl,
      gpsLocation,
      jobVenueId,
      district,
    } = body;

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
      reportedByStaffId: caller.id,
    });

    return json({
      success: true,
      message: `Incident ${incident.reportId} recorded for asset ${serialNumber}.`,
      incident,
    });
  } catch (err) {
    console.error("Loss report POST error:", err);
    return json({ error: "Error submitting incident report." }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;
    const caller = auth.user;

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
    console.error("Loss report PATCH error:", err);
    return json({ error: "Error approving loss incident." }, { status: 500 });
  }
}
