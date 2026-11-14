import {
  allocateManifestItem,
  verifyAndInstallItem,
  transitionManifestStatus,
  getVenueManifestSummary,
  listManifestItems,
} from "../../../../../lib/deployments/manifest-allocator.js";

export async function GET(request) {
  try {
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
    return Response.json({ error: err.message, code: "MANIFEST_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const actorId = request.headers.get("x-user-id") || "DS-OWNER-01";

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

    // Default action: allocate
    const allocated = allocateManifestItem({
      venueId: body.venueId,
      assetSerial: body.assetSerial,
      allocatedBy: actorId,
      templateKey: body.templateKey,
      notes: body.notes,
    });

    return Response.json({ success: true, manifestItem: allocated }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message, code: "MANIFEST_OPERATION_FAILED" }, { status: 400 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const actorId = request.headers.get("x-user-id") || "DS-TECH-01";
    const actorRole = request.headers.get("x-user-role") || "technician";

    const updated = transitionManifestStatus({
      manifestId: body.manifestId,
      nextStatus: body.nextStatus,
      actorId,
      actorRole,
      reason: body.reason,
    });

    return Response.json({ success: true, item: updated });
  } catch (err) {
    return Response.json({ error: err.message, code: "TRANSITION_FAILED" }, { status: 400 });
  }
}
