import { dispatchAlert } from "../db/repositories/alert.repository.js";

/**
 * Compares depot/allocated inventory ledger against field manifest scans.
 * Flags mismatches, raises operational alerts, and blocks further issue when mismatches exist.
 */
export function reconcileStockVsScans({ depotAssets = [], manifestItems = [] }) {
  const assetBySerial = new Map(depotAssets.map((a) => [a.serialNumber, a]));
  const mismatches = [];

  for (const item of manifestItems) {
    const asset = assetBySerial.get(item.assetSerial);
    if (!asset) {
      mismatches.push({
        type: "UNREGISTERED_SCAN",
        serialNumber: item.assetSerial,
        venueId: item.venueId,
        detail: `Scanned serial ${item.assetSerial} does not exist in depot stock ledger.`,
      });
      continue;
    }

    if (item.status === "INSTALLED" && asset.deploymentStatus === "IN_DEPOT") {
      mismatches.push({
        type: "STATUS_DESYNC",
        serialNumber: item.assetSerial,
        venueId: item.venueId,
        detail: `Asset ${item.assetSerial} is marked INSTALLED at ${item.venueId} but ledger shows IN_DEPOT.`,
      });
    }
  }

  if (mismatches.length > 0) {
    dispatchAlert({
      type: "STOCK_MISMATCH",
      severity: "CRITICAL",
      title: "Stock Reconciliation Mismatch Detected",
      message: `${mismatches.length} hardware serial mismatch(es) found between ledger and field scans. Issue blocked until resolved.`,
      metadata: { mismatches },
    });
  }

  return {
    reconciled: mismatches.length === 0,
    issueBlocked: mismatches.length > 0,
    mismatchCount: mismatches.length,
    mismatches,
  };
}

export default { reconcileStockVsScans };
