import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import {
  getCurrentRates,
  getRateVersion,
  updateRates,
  publishRatesToWebsite,
  createRateQuote,
} from "../../../../../lib/commercial/rate-matrix.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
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
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    if (!caller || (caller.role !== Roles.OWNER && caller.role !== Roles.TECHNICAL_ADMIN)) {
      return json({ error: "Only Owner or Technical Admin can modify commercial rates." }, { status: 403 });
    }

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
    return json({ error: err.message || "Error modifying rate matrix." }, { status: 500 });
  }
}
