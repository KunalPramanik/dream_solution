import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { getBrands, addBrand } from "../../../../../lib/commercial/brand-manager.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;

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
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;
    const caller = auth.user;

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
