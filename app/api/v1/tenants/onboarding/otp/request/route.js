import { requestTenantOnboardingOtp } from "../../../../../../../lib/tenants/tenant-service.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const body = await req.json();
    const result = await requestTenantOnboardingOtp({ accountId: body?.accountId });
    return Response.json({ success: true, ...result });
  } catch (err) {
    const status = Number.isInteger(err?.status) ? err.status : 500;
    const safeMessage = status >= 400 && status < 500 ? err.message : "Unable to send verification code.";
    if (status >= 500) console.error("Tenant onboarding OTP request error:", err);
    return Response.json({ error: safeMessage }, { status });
  }
}
