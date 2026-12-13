import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { registerAsset, getAllAssets, getStockLedgerSummary } from "../../../../../lib/inventory/stock-ledger.js";
import { ensureStockRateEntry } from "../../../../../lib/commercial/rate-matrix.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.response;

    const caller = auth.user;
    const role = caller.role;

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const condition = searchParams.get("condition");
    const deploymentStatus = searchParams.get("deploymentStatus");
    const district = searchParams.get("district");

    let assets = getAllAssets(role);

    if (category) assets = assets.filter((a) => a.category === category);
    if (condition) assets = assets.filter((a) => a.condition === condition);
    if (deploymentStatus) assets = assets.filter((a) => a.deploymentStatus === deploymentStatus);
    if (district) assets = assets.filter((a) => a.district === district);

    const summary = getStockLedgerSummary();

    return json({
      success: true,
      count: assets.length,
      summary,
      assets,
    });
  } catch (err) {
    return json({ error: "Error retrieving inventory assets." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;

    const caller = auth.user;

    const body = await req.json();
    const {
      serialNumber,
      barcode,
      category,
      brand,
      model,
      specs,
      purchaseCostPaise,
      dailyRentalPaise,
      warrantyExpiry,
      initialCondition,
    } = body;

    const asset = registerAsset({
      serialNumber,
      barcode,
      category,
      brand,
      model,
      specs,
      purchaseCostPaise,
      dailyRentalPaise,
      warrantyExpiry,
      initialCondition,
      actorId: caller.id,
    });

    const rateLabel = [brand, model].filter(Boolean).join(" ").trim() || `${category || "Equipment"} ${serialNumber}`;
    const rateSync = ensureStockRateEntry({
      name: rateLabel,
      category: category || "CCTV_CAMERA",
      dailyRentalPaise: dailyRentalPaise || 25000,
      purchasePaise: purchaseCostPaise || 350000,
      actorId: caller.id,
    });

    return json({
      success: true,
      message: `Asset ${asset.serialNumber} registered in inventory depot${rateSync?.added ? ` & added to Rate Matrix (v${rateSync.version})` : ""}.`,
      asset,
      rateSync,
    });
  } catch (err) {
    return json({ error: err.message || "Error registering asset." }, { status: 500 });
  }
}
