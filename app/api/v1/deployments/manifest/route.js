import {
  allocateManifestItem,
  verifyAndInstallItem,
  transitionManifestStatus,
  getVenueManifestSummary,
  listManifestItems,
} from "../../../../../lib/deployments/manifest-allocator.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request);
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const venueId = searchParams.get("venueId");
    const district = searchParams.get("district");
    const status = searchParams.get("status");

    if (venueId && searchParams.get("summary") === "true") {
      const summary = getVenueManifestSummary(venueId);
      return Response.json({ success: true, summary });
    }

    const items = listManifestItems({ venueId, district, status });
    return Response.json({ success: true, count: items.length, manifest: items });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "MANIFEST_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;

    if (body.action === "verify_install") {
      const installed = verifyAndInstallItem({
        manifestId: body.manifestId,
        scannedCode: body.scannedCode,
        technicianStaffId: actorId,
        technicianNotes: body.technicianNotes,
        photoUrl: body.photoUrl,
      });
      return Response.json({ success: true, item: installed });
    }

    // Default action: allocate requires OWNER, TECHNICAL_ADMIN, or STOCK_MANAGER
    if (
      auth.user.role !== Roles.OWNER &&
      auth.user.role !== Roles.TECHNICAL_ADMIN &&
      auth.user.role !== Roles.STOCK_MANAGER
    ) {
      return Response.json(
        { error: "Insufficient permissions to allocate manifest items.", code: "FORBIDDEN" },
        { status: 403 }
      );
    }

    const allocated = allocateManifestItem({
      venueId: body.venueId,
      assetSerial: body.assetSerial,
      allocatedBy: actorId,
      templateKey: body.templateKey,
      notes: body.notes,
    });

    return Response.json({ success: true, manifestItem: allocated }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Request failed.", code: "MANIFEST_OPERATION_FAILED" }, { status: 400 });
  }
}

export async function PATCH(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;
    const actorRole = auth.user.role;

    const updated = transitionManifestStatus({
      manifestId: body.manifestId,
      nextStatus: body.nextStatus,
      actorId,
      actorRole,
      reason: body.reason,
    });

    return Response.json({ success: true, item: updated });
  } catch (err) {
    return Response.json({ error: "Request failed.", code: "TRANSITION_FAILED" }, { status: 400 });
  }
}
