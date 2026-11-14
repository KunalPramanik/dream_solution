import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { registerAsset, getAllAssets, getStockLedgerSummary } from "../../../../../lib/inventory/stock-ledger.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    const caller = decoded?.sub ? findUserById(decoded.sub) : null;
    const role = caller?.role || Roles.TECHNICIAN;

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
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    if (!caller || (caller.role !== Roles.OWNER && caller.role !== Roles.TECHNICAL_ADMIN && caller.role !== Roles.STOCK_MANAGER)) {
      return json({ error: "Permission denied to intake stock." }, { status: 403 });
    }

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

    return json({
      success: true,
      message: `Asset ${asset.serialNumber} registered in inventory depot.`,
      asset,
    });
  } catch (err) {
    return json({ error: err.message || "Error registering asset." }, { status: 500 });
  }
}
