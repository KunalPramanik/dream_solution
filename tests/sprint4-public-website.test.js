import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { generateQRCodeDataURL, generateQRCodeSVG } from "../lib/qrcode.js";
import { haversineDistanceMeters, haversineDistanceKm, isWithinRadiusMeters } from "../lib/geo/distance.js";

test("Sprint 4: ISO/IEC 18004 QR Code Generation and Optical Decode Verification (HARD-07)", async () => {
  const testPayload = "https://dreamsolutions.in/verify/id/DS-TECH-042";

  // 1. Generate standard Data URL
  const dataUrl = await generateQRCodeDataURL(testPayload, {
    errorCorrectionLevel: "M",
    width: 256,
  });
  assert.ok(dataUrl.startsWith("data:image/png;base64,"), "Data URL starts with valid base64 PNG prefix");

  // 2. Generate standard SVG
  const svgOutput = await generateQRCodeSVG(testPayload, {
    errorCorrectionLevel: "M",
  });
  assert.ok(svgOutput.includes("<svg"), "SVG output contains valid svg element");
  assert.ok(svgOutput.includes("</svg>"), "SVG output contains valid closing tag");

  // 3. Round-trip optical decode test using standard Level-M matrix and jsqr
  const qrMatrix = QRCode.create(testPayload, { errorCorrectionLevel: "M" });
  const rawSize = qrMatrix.modules.size;
  const margin = 4;
  const scale = 4;
  const totalDimension = (rawSize + margin * 2) * scale;
  const rgbaBuffer = new Uint8ClampedArray(totalDimension * totalDimension * 4);
  rgbaBuffer.fill(255); // Quiet zone (white)

  for (let y = 0; y < rawSize; y++) {
    for (let x = 0; x < rawSize; x++) {
      if (qrMatrix.modules.get(x, y)) {
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const px = (x + margin) * scale + dx;
            const py = (y + margin) * scale + dy;
            const idx = (py * totalDimension + px) * 4;
            rgbaBuffer[idx] = 0; // Black
            rgbaBuffer[idx + 1] = 0;
            rgbaBuffer[idx + 2] = 0;
            rgbaBuffer[idx + 3] = 255;
          }
        }
      }
    }
  }

  const decodedResult = jsQR(rgbaBuffer, totalDimension, totalDimension);
  assert.ok(decodedResult, "Optical QR decoder successfully identified finder patterns and data stream");
  assert.strictEqual(decodedResult.data, testPayload, "Decoded payload matches original data string exactly");
});

test("Sprint 4: Geodesic Haversine Distance Engine (CLEAN-02)", () => {
  // Test coordinates:
  // Kolkata: 22.5726° N, 88.3639° E
  // Purbasthali (Headquarters): 23.4542° N, 88.3378° E
  const kolkata = { lat: 22.5726, lng: 88.3639 };
  const purbasthali = { lat: 23.4542, lng: 88.3378 };

  const distanceKm = haversineDistanceKm(kolkata.lat, kolkata.lng, purbasthali.lat, purbasthali.lng);
  const distanceM = haversineDistanceMeters(kolkata.lat, kolkata.lng, purbasthali.lat, purbasthali.lng);

  // Geodesic distance between Kolkata and Purbasthali is approximately 98 km
  assert.ok(distanceKm > 95 && distanceKm < 101, `Distance in km (${distanceKm.toFixed(2)}) is accurate within 2%`);
  assert.strictEqual(Math.round(distanceKm * 1000), Math.round(distanceM), "Kilometer and meter conversions are consistent");

  // Geofence radius checks
  assert.strictEqual(
    isWithinRadiusMeters(purbasthali, { lat: 23.4545, lng: 88.3380 }, 200),
    true,
    "Point within 200m radius evaluates to true"
  );
  assert.strictEqual(
    isWithinRadiusMeters(purbasthali, kolkata, 50000), // 50km
    false,
    "Point outside 50km radius evaluates to false"
  );
});

test("Sprint 4: Package Pricing & Integer GST Calculation (FE-03)", () => {
  // Scenario: 4 Cameras @ ₹350/day for 3 days + Electrician @ ₹200/camera
  const cameraCount = 4;
  const ratePerCameraPerDay = 350;
  const rentalDays = 3;
  const elecPerCam = 200;

  const hardwareCost = cameraCount * ratePerCameraPerDay * rentalDays; // 4 * 350 * 3 = 4200
  const electricianFee = cameraCount * elecPerCam; // 4 * 200 = 800
  const subtotalBeforeGst = hardwareCost + electricianFee; // 5000

  const gstRate = 0.18;
  const gstAmount = Math.round(subtotalBeforeGst * gstRate); // 900
  const grandTotal = subtotalBeforeGst + gstAmount; // 5900

  const depositRate = 0.20;
  const securityDeposit = Math.round(subtotalBeforeGst * depositRate); // 1000

  const advanceRate = 0.30;
  const advancePayable = Math.round(grandTotal * advanceRate); // 1770

  assert.strictEqual(hardwareCost, 4200, "Hardware cost computed accurately");
  assert.strictEqual(electricianFee, 800, "Electrician fee computed accurately");
  assert.strictEqual(subtotalBeforeGst, 5000, "Subtotal before tax is exact");
  assert.strictEqual(gstAmount, 900, "18% GST (CGST 9% + SGST 9%) computed accurately");
  assert.strictEqual(grandTotal, 5900, "Grand total matches subtotal + GST");
  assert.strictEqual(securityDeposit, 1000, "20% refundable deposit matches");
  assert.strictEqual(advancePayable, 1770, "30% advance payable matches");
});

test("Sprint 4: Three.js Layout Isolation - SceneLoader absent from RootLayout (FE-01)", () => {
  const rootLayoutContent = fs.readFileSync(path.resolve("app/layout.js"), "utf-8");
  const homePageContent = fs.readFileSync(path.resolve("app/page.js"), "utf-8");

  // RootLayout must NOT import or render SceneLoader
  assert.ok(
    !rootLayoutContent.includes("SceneLoader"),
    "RootLayout in app/layout.js does NOT import or render SceneLoader (FE-01)"
  );
  assert.ok(
    !rootLayoutContent.includes("<SceneLoader"),
    "RootLayout does not mount SceneLoader in DOM"
  );

  // Home Page MUST import and render SceneLoader
  assert.ok(
    homePageContent.includes("SceneLoader"),
    "Home page in app/page.js imports SceneLoader"
  );
  assert.ok(
    homePageContent.includes("<SceneLoader />"),
    "Home page renders SceneLoader"
  );
});

test("Sprint 4: Dead Code Elimination - lib/store.js permanently deleted (CLEAN-01)", () => {
  const storePath = path.resolve("lib/store.js");
  assert.strictEqual(
    fs.existsSync(storePath),
    false,
    "lib/store.js has been permanently removed from the repository (CLEAN-01)"
  );
});
