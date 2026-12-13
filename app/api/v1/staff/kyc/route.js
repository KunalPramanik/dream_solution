import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { saveKycRecord, inspectKycRecord } from "../../../../../lib/staff/kyc-service.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;

    const caller = auth.user;
    const { searchParams } = new URL(req.url);
    const staffId = searchParams.get("staffId");
    const reason = searchParams.get("reason") || "Compliance Inspection";

    if (!staffId) {
      return json({ error: "staffId is required." }, { status: 400 });
    }

    // Official inspection with audit log
    const kycData = inspectKycRecord(staffId, caller.id, reason);
    if (!kycData) {
      return json({ error: "KYC records not found for this staff member." }, { status: 404 });
    }

    return json({ success: true, data: kycData });
  } catch (err) {
    return json({ error: "Error inspecting KYC record." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;

    const caller = auth.user;
    const body = await req.json();
    const { staffId, documentType, documentNumber, documentFileHash, selfieData } = body;

    if (!staffId || !documentType || !documentNumber) {
      return json({ error: "staffId, documentType, and documentNumber are required." }, { status: 400 });
    }

    const record = saveKycRecord(staffId, {
      documentType,
      documentNumber,
      documentFileHash,
      selfieData,
      verifiedBy: caller.id,
    });

    return json({
      success: true,
      message: `KYC ${documentType} uploaded with masked storage.`,
      document: record,
    });
  } catch (err) {
    return json({ error: err.message || "Error saving KYC document." }, { status: 500 });
  }
}
