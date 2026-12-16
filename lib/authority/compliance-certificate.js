/**
 * Compliance Certificate Generator Engine
 * Implements PRD v2 §5.6 and REVIEW_FIXES.md #14
 * Strict neutral wording: "Installation and Monitoring Certificate issued by Dream Solutions"
 * Zero unauthorized government certification claims (no [ECI CERTIFIED] tag).
 * Configurable official authorization reference and cryptographic SHA-256 verification signature.
 */

import crypto from "crypto";
import { getVenueById } from "../deployments/venue-registry.js";
import { listManifestItems, ManifestStatus } from "../deployments/manifest-allocator.js";
import { appendAuditLog } from "../audit/hash-chain.js";
import { getCompanyProfile } from "../config/company-profile.js";

let certificateSequence = 0;
let certificates = new Map(); // certId -> certificate

function generateCertificateId() {
  certificateSequence++;
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const nnnn = String(certificateSequence).padStart(4, "0");
  return `CERT-${yy}${mm}-${nnnn}`;
}

/**
 * Generates an official technical compliance certificate.
 */
export function generateComplianceCertificate({
  authorityName,
  authorityRole = "District Election Officer",
  department = "Office of the District Magistrate & District Election Officer",
  scenario = "ELECTIONS",
  venueIds = [],
  officialAuthRef = null, // Optional documented reference per PRD §5.6
  issuedBy = "DS-OWNER-01",
}) {
  if (!authorityName || !venueIds || venueIds.length === 0) {
    throw new Error("Authority name and at least one venue ID are required.");
  }

  // Gather venue and deployed hardware data
  const venueRoster = [];
  let totalCamerasCount = 0;

  for (const vId of venueIds) {
    const venue = getVenueById(vId);
    if (!venue) continue;

    const manifestItems = listManifestItems({ venueId: vId, status: ManifestStatus.INSTALLED_VERIFIED });
    totalCamerasCount += manifestItems.length;

    venueRoster.push({
      venueId: venue.venueId,
      name: venue.name,
      district: venue.district,
      block: venue.block,
      boothNo: venue.boothNo || "N/A",
      latitude: venue.latitude,
      longitude: venue.longitude,
      installedCameras: manifestItems.map((item) => ({
        serialNumber: item.assetSerial,
        barcode: item.barcode,
        brand: item.brand,
        model: item.model,
        installedAt: item.installedAt,
      })),
    });
  }

  if (venueRoster.length === 0) {
    throw new Error("No valid venues found for the provided venue IDs.");
  }

  const certificateId = generateCertificateId();
  const issuedDate = new Date().toISOString();

  // Cryptographic signature computed over certificate content
  const signaturePayload = `${certificateId}|${authorityName}|${scenario}|${totalCamerasCount}|${officialAuthRef || "NONE"}|${issuedDate}`;
  const verificationHash = crypto.createHash("sha256").update(signaturePayload).digest("hex");

  // Neutral compliance wording per PRD §5.6 & REVIEW_FIXES #14
  const certificateTitle = "Installation and Monitoring Certificate issued by Dream Solutions";
  const declarationText =
    "This is to certify that M/S Dream Solutions has installed, tested, and commissioned the CCTV surveillance and IT infrastructure at the listed venues. All hardware specified below was verified as operational and monitored in accordance with the technical specifications.";

    const companyProfile = getCompanyProfile();
    const certificate = {
    certificateId,
    signatureHash: verificationHash,
    venueCount: venueRoster.length,
    title: certificateTitle,
    proprietor: {
      firmName: companyProfile.businessName,
      proprietorName: companyProfile.proprietorName,
      headquarters: companyProfile.registeredAddress,
      contactEmail: companyProfile.email,
    },
    authorityDetails: {
      authorityName: String(authorityName).trim(),
      authorityRole: String(authorityRole).trim(),
      department: String(department).trim(),
      scenario,
      officialAuthRef: officialAuthRef ? String(officialAuthRef).trim() : null,
    },
    declaration: declarationText,
    summary: {
      venuesCovered: venueRoster.length,
      totalUnitsCommissioned: totalCamerasCount,
    },
    venues: venueRoster,
    verification: {
      issuedAt: issuedDate,
      issuedBy,
      hashSignature: verificationHash,
      verificationUrl: `https://portal.dreamsolutions.in/verify/cert/${certificateId}`,
      hasOfficialAuthReference: Boolean(officialAuthRef),
      // Explicitly neutral: do NOT claim government certification without documentation
      isGovernmentCertified: Boolean(officialAuthRef),
    },
  };

  certificates.set(certificateId, certificate);

  appendAuditLog({
    actorId: issuedBy,
    actorRole: "admin",
    action: "COMPLIANCE_CERTIFICATE_ISSUED",
    entityType: "CERTIFICATE",
    entityId: certificateId,
    payload: {
      authorityName,
      scenario,
      venuesCount: venueRoster.length,
      camerasCount: totalCamerasCount,
      officialAuthRef,
    },
  });

  return certificate;
}

export function getCertificateById(certificateId) {
  return certificates.get(certificateId) || null;
}

/**
 * Validates cryptographic signature of an issued certificate.
 */
export function verifyCertificate(certificateId) {
  const cert = getCertificateById(certificateId);
  if (!cert) {
    return { valid: false, reason: "Certificate not found." };
  }

  const signaturePayload = `${cert.certificateId}|${cert.authorityDetails.authorityName}|${cert.authorityDetails.scenario}|${cert.summary.totalUnitsCommissioned}|${cert.authorityDetails.officialAuthRef || "NONE"}|${cert.verification.issuedAt}`;
  const expectedHash = crypto.createHash("sha256").update(signaturePayload).digest("hex");

  if (cert.verification.hashSignature !== expectedHash) {
    return { valid: false, reason: "Cryptographic hash mismatch. Certificate content was altered." };
  }

  return { valid: true, certificate: cert };
}

export function listCertificates({ scenario = null, district = null } = {}) {
  let list = Array.from(certificates.values());
  if (scenario) {
    list = list.filter((c) => c.authorityDetails.scenario === scenario);
  }
  if (district && district !== "Pan-India") {
    list = list.filter((c) => c.venues.some((v) => v.district.toLowerCase() === district.toLowerCase()));
  }
  return list.reverse();
}

/**
 * Generates clean, printable HTML string for a certificate.
 */
export function generatePrintableHTML(certificate) {
  const authRefHtml = certificate.authorityDetails.officialAuthRef
    ? `<div style="margin-top: 8px; font-size: 13px; color: #475569;"><strong>Authorisation Reference:</strong> ${certificate.authorityDetails.officialAuthRef}</div>`
    : "";

  const venueRows = certificate.venues
    .map(
      (v) => `<tr>
      <td style="padding: 8px; border: 1px solid #cbd5e1;">${v.name} (${v.district})</td>
      <td style="padding: 8px; border: 1px solid #cbd5e1;">${v.boothNo}</td>
      <td style="padding: 8px; border: 1px solid #cbd5e1;">${v.installedCameras.length} Unit(s)</td>
      <td style="padding: 8px; border: 1px solid #cbd5e1; font-family: monospace; font-size: 12px;">${v.installedCameras.map((c) => c.serialNumber).join(", ") || "None"}</td>
    </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${certificate.certificateId} - Installation Certificate</title>
  <style>
    body { font-family: "Source Sans 3", system-ui, sans-serif; margin: 0; padding: 32px; background: #EEF2F5; color: #101C2C; line-height: 1.55; }
    .sheet { max-width: 820px; margin: 0 auto; background: #FFFFFF; border: 1px solid #D3DCE6; border-radius: 14px; padding: 32px; }
    .header { text-align: center; border-bottom: 2px solid #1F5EFF; padding-bottom: 16px; margin-bottom: 24px; }
    .badge { display: inline-block; padding: 4px 12px; background: #EEF2F5; color: #1F5EFF; border: 1px solid #D3DCE6; border-radius: 999px; font-weight: 700; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    .footer { margin-top: 40px; display: flex; justify-content: space-between; font-size: 13px; color: #51657A; }
  </style>
</head>
<body>
  <div class="sheet">
  <div class="header">
    <h1 style="margin: 0; font-size: 24px; font-family: Archivo, system-ui, sans-serif;">M/S DREAM SOLUTIONS</h1>
    <p style="margin: 4px 0; color: #51657A;">CCTV &amp; IT Surveillance Infrastructure Services</p>
    <div class="badge" style="margin-top: 8px;">${certificate.title}</div>
  </div>

  <div style="display: flex; justify-content: space-between; margin-bottom: 24px;">
    <div>
      <strong>Certificate ID:</strong> ${certificate.certificateId}<br>
      <strong>Issued To:</strong> ${certificate.authorityDetails.authorityName}<br>
      <strong>Designation:</strong> ${certificate.authorityDetails.authorityRole}<br>
      <strong>Department:</strong> ${certificate.authorityDetails.department}
      ${authRefHtml}
    </div>
    <div style="text-align: right;">
      <strong>Date of Issue:</strong> ${certificate.verification.issuedAt.split("T")[0]}<br>
      <strong>Proprietor:</strong> Subrata Ghosh<br>
      <strong>Firm:</strong> M/S Dream Solutions
    </div>
  </div>

  <div style="background: #f8fafc; border-left: 4px solid #3b82f6; padding: 12px 16px; margin-bottom: 24px;">
    <p style="margin: 0; font-style: italic;">"${certificate.declaration}"</p>
  </div>

  <h3 style="margin-bottom: 8px;">Commissioned Venue Roster</h3>
  <table>
    <thead>
      <tr style="background: #f1f5f9;">
        <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: left;">Venue</th>
        <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: left;">Booth / Room</th>
        <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: left;">Cameras</th>
        <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: left;">Serials</th>
      </tr>
    </thead>
    <tbody>
      ${venueRows}
    </tbody>
  </table>

  <div class="footer">
    <div>
      <strong>Cryptographic Hash:</strong><br>
      <span style="font-family: monospace; font-size: 11px;">${certificate.verification.hashSignature}</span>
    </div>
    <div style="text-align: right;">
      <br>
      <strong>Authorized Signatory</strong><br>
      For M/S Dream Solutions
    </div>
  </div>
  </div>
</body>
</html>`;
}

export function _resetCertificateStore() {
  certificateSequence = 0;
  certificates.clear();
}
