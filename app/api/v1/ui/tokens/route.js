import { COLOR_TOKENS, TYPOGRAPHY, SPACING_GRID, RADIUS, ELEVATION, MOTION } from "../../../../../lib/ui/tokens.js";
import { runContrastAudit } from "../../../../../lib/ui/contrast-audit.js";

export async function GET() {
  try {
    const contrastReport = runContrastAudit();

    return Response.json({
      success: true,
      tokens: {
        colors: COLOR_TOKENS,
        typography: TYPOGRAPHY,
        spacing: SPACING_GRID,
        radius: RADIUS,
        elevation: ELEVATION,
        motion: MOTION,
      },
      accessibility: {
        contrastAuditPassed: contrastReport.passed,
        wcagComplianceLevel: "WCAG 2.1 AA",
        totalAuditedPairs: contrastReport.totalAudited,
        passedPairs: contrastReport.passedCount,
        a11yChecks: contrastReport.a11yChecks,
      },
      contrastReport,
    });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "UI_TOKENS_ERROR" }, { status: 500 });
  }
}
