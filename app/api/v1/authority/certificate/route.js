import {
  generateComplianceCertificate,
  getCertificateById,
  verifyCertificate,
  listCertificates,
  generatePrintableHTML,
} from "../../../../../lib/authority/compliance-certificate.js";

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

    const certificates = listCertificates({ scenario, district });
    return Response.json({ success: true, count: certificates.length, certificates });
  } catch (err) {
    return Response.json({ error: err.message, code: "CERTIFICATE_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const actorId = request.headers.get("x-user-id") || "DS-OWNER-01";

    if (body.action === "verify") {
      const verification = verifyCertificate(body.certificateId);
      return Response.json({ success: true, ...verification });
    }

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
    return Response.json({ error: err.message, code: "CERTIFICATE_GENERATION_FAILED" }, { status: 400 });
  }
}
