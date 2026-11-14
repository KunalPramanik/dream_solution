import { appendAuditLog } from "../audit/hash-chain.js";

const brandsStore = new Map();

export const BrandCategory = {
  CCTV: "CCTV",
  IT_HARDWARE: "IT_HARDWARE",
  FIRE_SAFETY: "FIRE_SAFETY",
  NETWORKING: "NETWORKING",
  STORAGE: "STORAGE",
};

const defaultBrands = [
  { id: "BR-CP", name: "CP Plus", category: BrandCategory.CCTV, active: true },
  { id: "BR-HIK", name: "Hikvision", category: BrandCategory.CCTV, active: true },
  { id: "BR-DAH", name: "Dahua", category: BrandCategory.CCTV, active: true },
  { id: "BR-TV", name: "TrueView", category: BrandCategory.CCTV, active: true },
  { id: "BR-NV", name: "NexusView", category: BrandCategory.CCTV, active: true },
  { id: "BR-DELL", name: "Dell", category: BrandCategory.IT_HARDWARE, active: true },
  { id: "BR-HP", name: "HP", category: BrandCategory.IT_HARDWARE, active: true },
  { id: "BR-DLINK", name: "D-Link", category: BrandCategory.NETWORKING, active: true },
  { id: "BR-TPLINK", name: "TP-Link", category: BrandCategory.NETWORKING, active: true },
  { id: "BR-SEAGATE", name: "Seagate", category: BrandCategory.STORAGE, active: true },
  { id: "BR-WD", name: "Western Digital", category: BrandCategory.STORAGE, active: true },
];

function initBrands() {
  if (brandsStore.size > 0) return;
  for (const b of defaultBrands) {
    brandsStore.set(b.id, b);
  }
}

initBrands();

export function getBrands(filter = {}) {
  let list = Array.from(brandsStore.values());
  if (filter.category) {
    list = list.filter((b) => b.category === filter.category);
  }
  if (filter.active !== undefined) {
    list = list.filter((b) => b.active === Boolean(filter.active));
  }
  return list;
}

export function addBrand({ name, category, actorId = "DS-OWNER-01" }) {
  if (!name || !category) {
    throw new Error("name and category are required.");
  }
  const id = `BR-${Date.now()}`;
  const brand = {
    id,
    name: String(name).trim(),
    category,
    active: true,
    createdAt: new Date().toISOString(),
  };
  brandsStore.set(id, brand);

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "BRAND_ADDED",
    entityType: "brand",
    entityId: id,
    payload: { name: brand.name, category },
  });

  return brand;
}

export function toggleBrandActive(brandId, active, actorId = "DS-OWNER-01") {
  const brand = brandsStore.get(brandId);
  if (!brand) return null;
  brand.active = Boolean(active);
  brandsStore.set(brandId, brand);
  return brand;
}

export function _resetBrandStore() {
  brandsStore.clear();
  initBrands();
}
