import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { getCommandHubKPIs } from "../../../../../lib/command/command-service.js";
import { getReceivablesAgeingReport } from "../../../../../lib/billing/invoice-service.js";

export async function GET(request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  try {
    const hub = getCommandHubKPIs();
    const kpis = hub?.kpis || {};
    const ageing = getReceivablesAgeingReport();

    const totalStock = Number(kpis.totalStockUnits || 0);
    const inWarehouse = Number(kpis.stockInWarehouse || 0);
    const deployed = Number(kpis.unitsDeployed || 0);
    const utilizationPct = totalStock > 0 ? Math.round((deployed / totalStock) * 100) : 0;

    const totalReceivablesPaise = Number(ageing?.totalOutstandingPaise || 0);
    const critical90PlusPaise = Number(ageing?.buckets?.days_90_plus_paise || 0);
    const unseenAlerts = Number(kpis.unseenAlerts || 0);

    let healthScore = 92;
    if (critical90PlusPaise > 0) healthScore -= 15;
    if (unseenAlerts > 5) healthScore -= 10;
    if (totalStock > 0 && inWarehouse / totalStock < 0.15) healthScore -= 8;
    healthScore = Math.max(40, Math.min(100, healthScore));

    const insights = [];
    if (totalStock > 0) {
      insights.push({
        severity: utilizationPct > 85 ? "warning" : "info",
        title: `Fleet Utilization at ${utilizationPct}%`,
        detail: `${deployed} of ${totalStock} units are currently deployed in the field (${inWarehouse} remaining in depot).`,
        targetSection: "stock",
      });
    } else {
      insights.push({
        severity: "info",
        title: "Warehouse Stock Onboarding Ready",
        detail: "Register cameras, NVRs, powerbanks, and adapters in Stock & Assets to track live utilization.",
        targetSection: "stock",
      });
    }

    if (critical90PlusPaise > 0) {
      insights.push({
        severity: "danger",
        title: `Critical 90+ Day Overdue Receivables: ₹${(critical90PlusPaise / 100).toFixed(2)}`,
        detail: `Total outstanding balance is ₹${(totalReceivablesPaise / 100).toFixed(2)}. Follow up and share GST invoice PDFs.`,
        targetSection: "billing",
      });
    } else {
      insights.push({
        severity: "success",
        title: "Receivables Ageing Healthy",
        detail: `No 90+ day overdue invoices. Current outstanding balance: ₹${(totalReceivablesPaise / 100).toFixed(2)}.`,
        targetSection: "billing",
      });
    }

    insights.push({
      severity: unseenAlerts > 0 ? "warning" : "success",
      title: unseenAlerts > 0 ? `${unseenAlerts} Unacknowledged System Alerts` : "Zero Unresolved Critical Alerts",
      detail: unseenAlerts > 0
        ? "Review geofence, fault, or security alerts in the Command Hub feed."
        : "All field telemetry and security checks are currently clear.",
      targetSection: "audit",
    });

    return Response.json({
      success: true,
      generatedAt: new Date().toISOString(),
      healthScore,
      metrics: {
        utilizationPct,
        totalStock,
        deployed,
        inWarehouse,
        totalReceivablesRupees: (totalReceivablesPaise / 100).toFixed(2),
        unseenAlerts,
      },
      insights,
    });
  } catch (err) {
    return Response.json({ error: err.message || "AI analysis failed." }, { status: 500 });
  }
}
