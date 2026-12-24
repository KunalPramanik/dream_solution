import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import {
  issueAssetToStaff,
  returnAssetToDepot,
  getStaffHoldings,
  AssetCondition,
} from "../../../../../lib/inventory/stock-ledger.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER, Roles.TECHNICIAN],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const staffId = searchParams.get("staffId");

    if (!staffId) {
      return json({ error: "staffId is required." }, { status: 400 });
    }

    // Technicians may only inspect their own issued holdings.
    if (auth.user.role === Roles.TECHNICIAN && staffId !== auth.user.id) {
      return json({ error: "Forbidden: technicians may only view their own holdings." }, { status: 403 });
    }

    const holdings = getStaffHoldings(staffId);
    return json({ success: true, holdings });
  } catch (err) {
    console.error("Inventory movement GET error:", err);
    return json({ error: "Error fetching staff holdings." }, { status: 500 });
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
    const { action, serialNumber, staffId, venueId, district, returnCondition = AssetCondition.WORKING, notes } = body;

    if (!action || !serialNumber) {
      return json({ error: "action and serialNumber are required." }, { status: 400 });
    }

    if (action === "issue") {
      if (!staffId) {
        return json({ error: "staffId is required to issue asset." }, { status: 400 });
      }
      const issued = issueAssetToStaff(serialNumber, staffId, venueId, district, caller.id);
      return json({
        success: true,
        message: `Asset ${serialNumber} issued to staff ${staffId}.`,
        asset: issued,
      });
    }

    if (action === "return") {
      const returned = returnAssetToDepot(serialNumber, returnCondition, caller.id, notes);
      return json({
        success: true,
        message: `Asset ${serialNumber} returned to depot in condition: ${returnCondition}.`,
        asset: returned,
      });
    }

    return json({ error: "Invalid action. Supported: 'issue' | 'return'." }, { status: 400 });
  } catch (err) {
    console.error("Inventory movement POST error:", err);
    return json({ error: "Error processing stock movement." }, { status: 500 });
  }
}
