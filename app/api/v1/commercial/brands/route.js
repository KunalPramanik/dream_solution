import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { getBrands, addBrand, toggleBrandActive } from "../../../../../lib/commercial/brand-manager.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const active = searchParams.get("active");

    const brands = getBrands({
      category,
      active: active !== null ? active === "true" : undefined,
    });

    return json({ success: true, count: brands.length, brands });
  } catch (err) {
    return json({ error: "Error retrieving brands." }, { status: 500 });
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
      return json({ error: "Only Owner or Technical Admin can add brands." }, { status: 403 });
    }

    const body = await req.json();
    const { name, category } = body;

    const brand = addBrand({ name, category, actorId: caller.id });

    return json({
      success: true,
      message: `Brand ${brand.name} added under ${brand.category}.`,
      brand,
    });
  } catch (err) {
    return json({ error: err.message || "Error adding brand." }, { status: 500 });
  }
}
