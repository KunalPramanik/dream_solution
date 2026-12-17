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
      emailOtpVerified: Boolean(body?.emailOtpVerified),
      acceptTerms: Boolean(body?.acceptTerms),
      termsVersion: body?.termsVersion,
      clientIp: ip,
    });
    return Response.json({ success: true, ...result });
  } catch (err) {
    return Response.json({ error: err.message || "Onboarding step failed." }, { status: err.status || 500 });
  }
}
