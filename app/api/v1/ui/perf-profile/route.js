import { profileRenderPerformance, DeviceTier } from "../../../../../lib/ui/device-tier.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const tier = searchParams.get("tier")?.toUpperCase() || DeviceTier.LOW;
    const sampleFrames = parseInt(searchParams.get("samples") || "60", 10);

    const profile = profileRenderPerformance({ tier, sampleFrames });
    return Response.json({ success: true, ...profile });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "PERF_PROFILE_ERROR" }, { status: 500 });
  }
}
