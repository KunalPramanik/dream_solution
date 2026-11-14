import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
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
    const { searchParams } = new URL(req.url);
    const staffId = searchParams.get("staffId");

    if (!staffId) {
      return json({ error: "staffId is required." }, { status: 400 });
    }

    const holdings = getStaffHoldings(staffId);
    return json({ success: true, holdings });
  } catch (err) {
    return json({ error: "Error fetching staff holdings." }, { status: 500 });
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
    const body = await req.json();
    const { action, serialNumber, staffId, venueId, district, returnCondition = AssetCondition.WORKING, notes } = body;

    if (!action || !serialNumber) {
      return json({ error: "action and serialNumber are required." }, { status: 400 });
    }

    if (action === "issue") {
      if (!staffId) {
        return json({ error: "staffId is required to issue asset." }, { status: 400 });
      }
      const issued = issueAssetToStaff(serialNumber, staffId, venueId, district, caller?.id || decoded.sub);
      return json({
        success: true,
        message: `Asset ${serialNumber} issued to staff ${staffId}.`,
        asset: issued,
      });
    }

    if (action === "return") {
      const returned = returnAssetToDepot(serialNumber, returnCondition, caller?.id || decoded.sub, notes);
      return json({
        success: true,
        message: `Asset ${serialNumber} returned to depot in condition: ${returnCondition}.`,
        asset: returned,
      });
    }

    return json({ error: "Invalid action. Supported: 'issue' | 'return'." }, { status: 400 });
  } catch (err) {
    return json({ error: err.message || "Error processing stock movement." }, { status: 500 });
  }
}
