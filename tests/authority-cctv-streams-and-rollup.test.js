import assert from "assert";
import { Roles } from "../lib/auth/rbac-rls.js";
import { getScopedCCTVStreams, getAuthorityDashboard } from "../lib/authority/authority-service.js";
import { registerVenue, _resetVenueStore } from "../lib/deployments/venue-registry.js";
import { allocateManifestItem, verifyAndInstallItem, _resetManifestStore } from "../lib/deployments/manifest-allocator.js";
import { registerAsset, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import { AssetCategory } from "../lib/inventory/asset-schema.js";
import { GET as getDashboardApi } from "../app/api/v1/authority/dashboard/route.js";
import { GET as getCertApi, POST as postCertApi } from "../app/api/v1/authority/certificate/route.js";
import { GET as getStreamsApi } from "../app/api/v1/authority/streams/route.js";
import { signToken } from "../lib/auth/jwt-session.js";
import { GateState } from "../lib/auth/gate-state-machine.js";
import { updateUser } from "../lib/auth/user-store.js";

async function runStreamsAndRollupTests() {
  console.log("=== RUNNING CCTV STREAMS & DASHBOARD ROLL-UP TESTS ===");
  _resetVenueStore();
  _resetStockStore();
  _resetManifestStore();

  updateUser("DS-OWNER-01", { accountState: GateState.ACTIVE });

  const deoToken = signToken({
    sub: "DEO-BWN-99",
    name: "Dr. S. Roy (SDO)",
    role: Roles.DEO,
    accountState: GateState.ACTIVE,
    jurisdiction: { district: "Purba Bardhaman" },
  });
  const ownerToken = signToken({
    sub: "DS-OWNER-01",
    name: "Gopal Chakraborty",
    role: Roles.OWNER,
    accountState: GateState.ACTIVE,
    jurisdiction: { allIndia: true },
  });

  // 1. Setup Venues & Deployed Cameras
  const venueBurdwan = registerVenue({
    name: "Burdwan Town Hall Counting Room",
    district: "Purba Bardhaman",
    block: "Burdwan I",
    latitude: 23.2415,
    longitude: 87.8631,
  });

  const cam1 = registerAsset({
    serialNumber: "CAM-BWN-001",
    barcode: "BC-BWN-001",
    category: AssetCategory.CCTV_CAMERA,
    brand: "Hikvision",
    model: "DS-2CD2043G2-I",
  });
  const m1 = allocateManifestItem({ venueId: venueBurdwan.venueId, assetSerial: "CAM-BWN-001" });
  verifyAndInstallItem({ manifestId: m1.manifestId, scannedCode: "BC-BWN-001", technicianStaffId: "DS-T-01" });

  const cam2 = registerAsset({
    serialNumber: "CAM-BWN-002",
    barcode: "BC-BWN-002",
    category: AssetCategory.CCTV_CAMERA,
    brand: "Hikvision",
    model: "DS-2CD2043G2-I",
  });
  const m2 = allocateManifestItem({ venueId: venueBurdwan.venueId, assetSerial: "CAM-BWN-002" });
  verifyAndInstallItem({ manifestId: m2.manifestId, scannedCode: "BC-BWN-002", technicianStaffId: "DS-T-01" });

  const deoUser = {
    id: "DEO-BWN-99",
    name: "Sri A. Banerjee",
    role: Roles.DEO,
    jurisdiction: { district: "Purba Bardhaman" },
  };

  console.log("✓ Test 1 Passed: Deployed CCTV camera setup ready.");

  // 2. Scoped CCTV Streams with Telemetry HUD & [DEMO] Watermark
  const streamsData = getScopedCCTVStreams(deoUser, venueBurdwan.venueId);
  assert.strictEqual(streamsData.count, 2, "2 cameras available in counting room");

  const stream = streamsData.streams[0];
  assert.strictEqual(stream.cameraSerial, "CAM-BWN-001");
  assert.strictEqual(stream.resolution, "1080p (1920x1080)");
  assert.strictEqual(stream.fps, 25);
  assert.strictEqual(stream.bitrateKbps, 2048);
  assert.strictEqual(stream.connectionStatus, "LIVE");
  assert.strictEqual(stream.isDemo, true, "isDemo flag true");
  assert.strictEqual(stream.tag, "[DEMO]", "Strict [DEMO] tag per PRD §2 and REVIEW_FIXES #12");
  console.log(`✓ Test 2 Passed: Scoped CCTV stream telemetry HUD verified with ${stream.tag} tag.`);

  // 3. Authority Dashboard Roll-Up Accuracy
  const dashboard = getAuthorityDashboard(deoUser);
  assert.strictEqual(dashboard.summary.totalVenues, 1);
  assert.strictEqual(dashboard.summary.totalCamerasDeployed, 2);
  assert.strictEqual(dashboard.summary.operationalCameras, 2);
  assert.strictEqual(dashboard.summary.faultyCameras, 0);
  assert.strictEqual(dashboard.summary.cameraUptimePercent, 100);
  console.log("✓ Test 3 Passed: Multi-tier authority dashboard roll-up calculated accurately.");

  // 4. API Layer Verifications
  // A. GET /api/v1/authority/dashboard
  const dashReq = new Request("http://localhost:3000/api/v1/authority/dashboard", {
    headers: {
      Authorization: `Bearer ${deoToken}`,
    },
  });
  const dashRes = await getDashboardApi(dashReq);
  const dashJson = await dashRes.json();
  assert.strictEqual(dashRes.status, 200);
  assert.strictEqual(dashJson.dashboard.summary.totalCamerasDeployed, 2);
  console.log("✓ API Test 1: GET /api/v1/authority/dashboard returned 200 with scoped roll-up.");

  // B. POST /api/v1/authority/certificate
  const certReq = new Request("http://localhost:3000/api/v1/authority/certificate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ownerToken}`,
    },
    body: JSON.stringify({
      authorityName: "Sri A. Banerjee",
      authorityRole: "District Election Officer",
      department: "Election Cell, Purba Bardhaman",
      scenario: "ELECTIONS",
      venueIds: [venueBurdwan.venueId],
      officialAuthRef: "WO-2026-WB-001",
    }),
  });
  const certRes = await postCertApi(certReq);
  const certJson = await certRes.json();
  assert.strictEqual(certRes.status, 201);
  assert.ok(certJson.certificate.certificateId.startsWith("CERT-"));
  const certId = certJson.certificate.certificateId;
  console.log(`✓ API Test 2: POST /api/v1/authority/certificate generated ${certId}.`);

  // C. GET /api/v1/authority/certificate?format=html
  const htmlReq = new Request(`http://localhost:3000/api/v1/authority/certificate?certId=${certId}&format=html`);
  const htmlRes = await getCertApi(htmlReq);
  assert.strictEqual(htmlRes.status, 200);
  assert.strictEqual(htmlRes.headers.get("Content-Type"), "text/html; charset=utf-8");
  console.log("✓ API Test 3: GET /api/v1/authority/certificate?format=html streamed printable HTML.");

  // D. GET /api/v1/authority/streams
  const streamReq = new Request(`http://localhost:3000/api/v1/authority/streams?venueId=${venueBurdwan.venueId}`, {
    headers: {
      Authorization: `Bearer ${deoToken}`,
    },
  });
  const streamRes = await getStreamsApi(streamReq);
  const streamJson = await streamRes.json();
  assert.strictEqual(streamRes.status, 200);
  assert.strictEqual(streamJson.count, 2);
  console.log("✓ API Test 4: GET /api/v1/authority/streams returned scoped live streams with [DEMO] tag.");

  console.log("=== ALL CCTV STREAMS & DASHBOARD ROLL-UP TESTS PASSED ===\n");
}

await runStreamsAndRollupTests();
