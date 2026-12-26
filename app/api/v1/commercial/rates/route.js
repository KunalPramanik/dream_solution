import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import {
  getCurrentRates,
  getRateVersion,
  updateRates,
  publishRatesToWebsite,
  createRateQuote,
  ensureStockRateEntry,
} from "../../../../../lib/commercial/rate-matrix.js";
import { getAllAssets } from "../../../../../lib/inventory/stock-ledger.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const version = searchParams.get("version");

    const rateData = version ? getRateVersion(version) : getCurrentRates();
    if (!rateData) {
      return json({ error: "Rate version not found." }, { status: 404 });
    }

    return json({ success: true, data: rateData });
  } catch (err) {
    return json({ error: "Error retrieving rate matrix." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;
    const caller = auth.user;

    const body = await req.json();
    const { action = "update", newRates, newAuxFees, reason, quoteItems, bindVersion } = body;

    if (action === "publish") {
      const publishRes = publishRatesToWebsite(caller.id);
      return json({
        success: true,
        message: `Rate matrix v${publishRes.publishedVersion} successfully published to public website.`,
        data: publishRes,
      });
    }

    if (action === "quote") {
      const quote = createRateQuote(quoteItems || [], bindVersion);
      return json({ success: true, quote });
    }

    if (action === "sync_stock") {
      const assets = getAllAssets(caller.role);
      let syncedCount = 0;
      for (const a of assets) {
        const label = [a.brand, a.model].filter(Boolean).join(" ").trim() || a.category;
        const res = ensureStockRateEntry({
          name: label,
          category: a.category,
          dailyRentalPaise: a.dailyRentalPaise || 25000,
          purchasePaise: a.purchaseCostPaise || 350000,
          actorId: caller.id,
        });
        if (res?.added) syncedCount += 1;
      }
      return json({
        success: true,
        syncedCount,
        data: getCurrentRates(),
        message:
          syncedCount > 0
            ? `Synced ${syncedCount} stock item(s) into Rate Matrix.`
            : "All inventory items already exist in Rate Matrix.",
      });
    }

    // Default: update rates creating a new version
    const updatedVersion = updateRates({
      newRates,
      newAuxFees,
      actorId: caller.id,
      reason: reason || "Owner manual rate update",
    });

    return json({
      success: true,
      message: `New rate matrix version v${updatedVersion.version} created. Pending publication to website.`,
      version: updatedVersion,
    });
  } catch (err) {
    return json({ error: "Error modifying rate matrix." }, { status: 500 });
  }
}
