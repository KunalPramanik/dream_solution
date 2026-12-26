import { verifyTenantOnboardingOtp } from "../../../../../../../lib/tenants/tenant-service.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json();
    const result = verifyTenantOnboardingOtp({
      accountId: body?.accountId,
      code: body?.code,
    });
    return Response.json({ success: true, ...result });
  } catch (err) {
    const status = Number.isInteger(err?.status) ? err.status : 500;
    const safeMessage = status >= 400 && status < 500 ? err.message : "Email verification failed.";
    if (status >= 500) console.error("Tenant onboarding OTP verify error:", err);
    return Response.json({ error: safeMessage }, { status });
  }
}
