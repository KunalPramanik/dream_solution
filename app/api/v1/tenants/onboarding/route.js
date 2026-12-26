import { advanceTenantOnboarding } from "../../../../../lib/tenants/tenant-service.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json();
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const result = advanceTenantOnboarding({
      accountId: body?.accountId,
      temporaryPassword: body?.temporaryPassword,
      newPassword: body?.newPassword,
      newPin: body?.newPin,
      acceptTerms: body?.acceptTerms === true,
      termsVersion: body?.termsVersion,
      clientIp: ip,
    });
    return Response.json({ success: true, ...result });
  } catch (err) {
    const status = Number.isInteger(err?.status) ? err.status : 500;
    const safeMessage = status >= 400 && status < 500 ? err.message : "Onboarding step failed.";
    if (status >= 500) console.error("Tenant onboarding error:", err);
    return Response.json({ error: safeMessage }, { status });
  }
}
