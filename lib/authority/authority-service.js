/**
 * Authority Scoped Dashboard Roll-Up & Live CCTV Stream Service
 * Implements PRD v2 §1.4, §2, §3, §7 and CODING_STANDARDS.md §20
 * Strict RLS isolation and hierarchical roll-up for DEO, Block Officer,
 * Exam Superintendent, and Puja Organizer.
 */

import { listVenues, getVenueById } from "../deployments/venue-registry.js";
import { listManifestItems, ManifestStatus } from "../deployments/manifest-allocator.js";
import { listShiftEvents } from "../deployments/shift-tracker.js";
import { listFaultLogs } from "../deployments/on-site-fault.js";
import { executeQueryWithDatabaseRLS, assertJurisdictionAccess } from "./rls-enforcer.js";

/**
 * Aggregates a multi-tier jurisdiction roll-up dashboard for an authority user.
 * Strictly respects Row-Level Security boundaries.
 */
export function getAuthorityDashboard(user) {
  if (!user || !user.role) {
    throw new Error("User must be authenticated to access authority dashboard.");
  }

  // 1. Fetch all raw venues and apply database RLS
  const allVenues = listVenues({ activeOnly: true });
  const scopedVenues = executeQueryWithDatabaseRLS(user, "venue", allVenues);

  const scopedVenueIds = new Set(scopedVenues.map((v) => v.venueId));

  // 2. Fetch all deployed hardware and filter to accessible venues
  const allManifests = listManifestItems();
  const scopedManifests = allManifests.filter((m) => scopedVenueIds.has(m.venueId));

  // 3. Fetch shifts and count active technicians on duty
  const allShifts = listShiftEvents({ limit: 500 });
  const scopedShifts = allShifts.filter((s) => scopedVenueIds.has(s.venueId));

  const activeTechnicianIds = new Set(
    scopedShifts
      .filter((s) => s.eventType !== "END")
      .map((s) => s.staffId)
  );

  // 4. Fetch open fault logs within scope
  const allFaults = listFaultLogs({ faultyOnly: true });
  const scopedFaults = allFaults.filter((f) => scopedVenueIds.has(f.venueId));

  // 5. Compute roll-up statistics
  const totalVenues = scopedVenues.length;
  const totalCamerasDeployed = scopedManifests.filter(
    (m) => m.status === ManifestStatus.INSTALLED_VERIFIED || m.status === ManifestStatus.FAULTY
  ).length;

  const operationalCameras = scopedManifests.filter(
    (m) => m.status === ManifestStatus.INSTALLED_VERIFIED
  ).length;

  const faultyCameras = scopedManifests.filter(
    (m) => m.status === ManifestStatus.FAULTY
  ).length;

  // Build per-venue detailed roll-up roster
  const venueRollup = scopedVenues.map((venue) => {
    const venueItems = scopedManifests.filter((m) => m.venueId === venue.venueId);
    const venueFaults = scopedFaults.filter((f) => f.venueId === venue.venueId);
    const venueShifts = scopedShifts.filter((s) => s.venueId === venue.venueId);

    return {
      venueId: venue.venueId,
      name: venue.name,
      district: venue.district,
      block: venue.block,
      scenario: venue.scenario,
      boothNo: venue.boothNo || "N/A",
      latitude: venue.latitude,
      longitude: venue.longitude,
      totalDeployed: venueItems.length,
      operational: venueItems.filter((i) => i.status === ManifestStatus.INSTALLED_VERIFIED).length,
      faulty: venueItems.filter((i) => i.status === ManifestStatus.FAULTY).length,
      openIncidents: venueFaults.length,
      activeStaffCount: new Set(venueShifts.map((s) => s.staffId)).size,
      lastAuditStatus: venueFaults.length > 0 ? "ATTENTION_REQUIRED" : "NORMAL",
    };
  });

  return {
    totalVenues,
    totalCamerasDeployed,
    operationalCameras,
    faultyCameras,
    activeTechniciansOnDuty: activeTechnicianIds.size,
    authority: {
      userId: user.id,
      name: user.name || "Authority Official",
      role: user.role,
      jurisdiction: user.jurisdiction || {},
    },
    summary: {
      totalVenues,
      totalCamerasDeployed,
      operationalCameras,
      faultyCameras,
      cameraUptimePercent:
        totalCamerasDeployed > 0
          ? Math.round((operationalCameras / totalCamerasDeployed) * 1000) / 10
          : 100.0,
      activeTechniciansOnDuty: activeTechnicianIds.size,
      openIncidentsCount: scopedFaults.length,
    },
    venues: venueRollup,
  };
}

/**
 * Returns accessible live CCTV streams with Telemetry HUD and [DEMO] tag
 * strictly enforcing user's jurisdiction scope.
 */
export function getScopedCCTVStreams(user, requestedVenueId = null) {
  if (!user || !user.role) {
    throw new Error("User must be authenticated to view CCTV feeds.");
  }

  // Fetch all venues
  const allVenues = listVenues({ activeOnly: true });
  const scopedVenues = executeQueryWithDatabaseRLS(user, "venue", allVenues);
  const scopedVenueIds = new Set(scopedVenues.map((v) => v.venueId));

  if (requestedVenueId) {
    const venue = getVenueById(requestedVenueId);
    if (!venue) {
      const error = new Error(`Venue ${requestedVenueId} not found.`);
      error.statusCode = 404;
      error.code = "VENUE_NOT_FOUND";
      throw error;
    }

    // Asserts jurisdiction access, throwing 403 on out-of-scope read
    assertJurisdictionAccess(user, venue, "CCTV stream");
  }

  // Get manifest items installed across accessible venues
  const allManifests = listManifestItems({ status: ManifestStatus.INSTALLED_VERIFIED });
  let accessibleItems = allManifests.filter((m) => scopedVenueIds.has(m.venueId));

  if (requestedVenueId) {
    accessibleItems = accessibleItems.filter((m) => m.venueId === requestedVenueId);
  }

  // Generate RTSP/WebRTC telemetry streams with mandatory [DEMO] tag per PRD §2
  const streams = accessibleItems.map((item, index) => {
    return {
      streamId: `STRM-${item.assetSerial}`,
      venueId: item.venueId,
      venueName: item.venueName,
      district: item.district,
      cameraSerial: item.assetSerial,
      channelNumber: (index % 4) + 1,
      resolution: "1080p (1920x1080)",
      fps: 25,
      bitrateKbps: 2048,
      codec: "H.264 / AAC",
      connectionStatus: "LIVE",
      streamUrl: `rtsp://stream.dreamsolutions.in/live/${item.district.toLowerCase().replace(/\s+/g, "-")}/${item.assetSerial.toLowerCase()}`,
      isDemo: true, // Demo simulation mode per PRD §2 & REVIEW_FIXES #12
      tag: "[DEMO]",
      updatedAt: new Date().toISOString(),
    };
  });

  return {
    count: streams.length,
    streams,
  };
}
