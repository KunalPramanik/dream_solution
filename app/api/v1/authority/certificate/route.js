import {
  generateComplianceCertificate,
  getCertificateById,
  verifyCertificate,
  listCertificates,
  generatePrintableHTML,
} from "../../../../../lib/authority/compliance-certificate.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const certId = searchParams.get("certId");
    const format = searchParams.get("format");
    const scenario = searchParams.get("scenario");
    const district = searchParams.get("district");

    if (certId) {
      const certificate = getCertificateById(certId);
      if (!certificate) {
        return Response.json({ error: "Certificate not found.", code: "NOT_FOUND" }, { status: 404 });
      }

      if (format === "html") {
        const html = generatePrintableHTML(certificate);
        return new Response(html, {
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }

      return Response.json({ success: true, certificate });
    }

    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.DEO, Roles.BLOCK_OFFICER],
    });
    if (!auth.ok) return auth.response;

    const certificates = listCertificates({ scenario, district });
    return Response.json({ success: true, count: certificates.length, certificates });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "CERTIFICATE_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (body.action === "verify") {
      const verification = verifyCertificate(body.certificateId);
      return Response.json({ success: true, ...verification });
    }

    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.DEO],
    });
    if (!auth.ok) return auth.response;

    const actorId = auth.user.id;

    // Default: generate certificate
    const certificate = generateComplianceCertificate({
      authorityName: body.authorityName,
      authorityRole: body.authorityRole,
      department: body.department,
      scenario: body.scenario,
      venueIds: body.venueIds,
      officialAuthRef: body.officialAuthRef,
      issuedBy: actorId,
    });

    return Response.json({ success: true, certificate }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "CERTIFICATE_GEN_ERROR" }, { status: 500 });
  }
}
