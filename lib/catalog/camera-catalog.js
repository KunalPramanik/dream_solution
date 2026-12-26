import fs from "fs";
import path from "path";
import { appendAuditLog } from "../audit/hash-chain.js";

const STORE_PATH = path.resolve(process.cwd(), "data/cameras-store.json");
const CAMERAS_PUBLIC_DIR = path.resolve(process.cwd(), "public/assets/cameras");

function readStore() {
  const parse = (raw) => {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };
  try {
    if (fs.existsSync(STORE_PATH)) return parse(fs.readFileSync(STORE_PATH, "utf8"));
    const seedPath = path.resolve(process.cwd(), "lib/catalog/camera-seed.json");
    if (fs.existsSync(seedPath)) return parse(fs.readFileSync(seedPath, "utf8"));
    return [];
  } catch {
    return [];
  }
}

function writeStore(list) {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(list, null, 2), "utf8");
}

export function slugifyCamera(name) {
  return String(name || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

/**
 * Verifies a photo path is under /assets/cameras/ and exists on disk.
 */
export function isValidRealCameraPhoto(photoPath) {
  if (!photoPath || typeof photoPath !== "string") return false;
  if (!photoPath.startsWith("/assets/cameras/")) return false;
  const rel = photoPath.replace(/^\/assets\/cameras\//, "");
  if (rel.includes("..")) return false;
  const full = path.resolve(CAMERAS_PUBLIC_DIR, rel);
  if (!full.startsWith(CAMERAS_PUBLIC_DIR)) return false;
  return fs.existsSync(full);
}

export function isValidGlbModel(glbPath) {
  if (!glbPath || typeof glbPath !== "string") return false;
  if (!glbPath.startsWith("/assets/cameras/") || !glbPath.endsWith(".glb")) return false;
  const rel = glbPath.replace(/^\/assets\/cameras\//, "");
  if (rel.includes("..")) return false;
  const full = path.resolve(CAMERAS_PUBLIC_DIR, rel);
  if (!full.startsWith(CAMERAS_PUBLIC_DIR)) return false;
  return fs.existsSync(full);
}

export function listCameras({ includeHidden = false } = {}) {
  const all = readStore();
  const normalized = all.map((cam) => {
    const validPhotos = (Array.isArray(cam.photos) ? cam.photos : []).filter(isValidRealCameraPhoto);
    const validGlb = isValidGlbModel(cam.glbPath) ? cam.glbPath : null;
    return {
      ...cam,
      photos: validPhotos,
      glbPath: validGlb,
      hasRealPhoto: validPhotos.length > 0,
    };
  });

  if (includeHidden) return normalized;
  return normalized.filter((c) => c.active !== false && c.hasRealPhoto);
}

export function getCameraBySlug(slug, { includeHidden = false } = {}) {
  const clean = slugifyCamera(slug);
  const all = listCameras({ includeHidden });
  return all.find((c) => c.slug === clean) || null;
}

export function upsertCamera(payload, actorId = "DS-OWNER-01") {
  const cleanName = String(payload?.name || "").trim();
  if (!cleanName) throw new Error("Camera model name is required.");

  const slug = slugifyCamera(payload.slug || cleanName);
  const list = readStore();
  const idx = list.findIndex((c) => c.slug === slug);
  const now = new Date().toISOString();

  const photos = (Array.isArray(payload.photos) ? payload.photos : []).filter(
    (p) => typeof p === "string" && p.startsWith("/assets/cameras/") && !p.includes("..")
  );

  const callouts = (Array.isArray(payload.datasheetCallouts) ? payload.datasheetCallouts : [])
    .filter((c) => c && c.label && c.spec)
    .map((c) => ({
      label: String(c.label).trim().slice(0, 60),
      spec: String(c.spec).trim().slice(0, 120),
      x: Math.max(5, Math.min(95, Number(c.x) || 50)),
      y: Math.max(5, Math.min(95, Number(c.y) || 50)),
    }));

  const record = {
    id: idx >= 0 ? list[idx].id : `CAM-${Date.now().toString(36).toUpperCase()}`,
    slug,
    name: cleanName,
    cameraType: String(payload.cameraType || payload.type || (idx >= 0 ? list[idx].cameraType : "DOME")).toUpperCase(),
    type: String(payload.type || payload.cameraType || (idx >= 0 ? list[idx].type : "Dome")),
    brand: String(payload.brand ?? (idx >= 0 ? list[idx].brand : "")).trim(),
    resolution: String(payload.resolution ?? (idx >= 0 ? list[idx].resolution : "")).trim(),
    nightVision: String(payload.nightVision ?? (idx >= 0 ? list[idx].nightVision : "")).trim(),
    weatherproof: String(payload.weatherproof ?? (idx >= 0 ? list[idx].weatherproof : "")).trim(),
    description: String(payload.description ?? (idx >= 0 ? list[idx].description : "")).trim(),
    photos: photos.length > 0 ? photos : idx >= 0 ? list[idx].photos || [] : [],
    glbPath: payload.glbPath !== undefined ? payload.glbPath : idx >= 0 ? list[idx].glbPath || null : null,
    datasheetCallouts: callouts.length > 0 ? callouts : idx >= 0 ? list[idx].datasheetCallouts || [] : [],
    dailyRentalPaise:
      payload.dailyRentalPaise != null
        ? Math.max(0, Math.round(Number(payload.dailyRentalPaise)))
        : idx >= 0
          ? (list[idx].dailyRentalPaise ?? null)
          : null,
    purchasePaise:
      payload.purchasePaise != null
        ? Math.max(0, Math.round(Number(payload.purchasePaise)))
        : idx >= 0
          ? (list[idx].purchasePaise ?? null)
          : null,
    active: payload.active !== undefined ? Boolean(payload.active) : idx >= 0 ? list[idx].active !== false : true,
    createdAt: idx >= 0 ? list[idx].createdAt : now,
    updatedAt: now,
  };

  if (idx >= 0) list[idx] = record;
  else list.push(record);
  writeStore(list);

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "CAMERA_CATALOG_UPSERTED",
    entityType: "camera",
    entityId: record.slug,
    payload: { name: record.name, photoCount: record.photos.length },
  });

  return record;
}

export function deleteCamera(slug, actorId = "DS-OWNER-01") {
  const clean = slugifyCamera(slug);
  const list = readStore();
  const next = list.filter((c) => c.slug !== clean);
  if (next.length === list.length) return false;
  writeStore(next);

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "CAMERA_CATALOG_DELETED",
    entityType: "camera",
    entityId: clean,
    payload: {},
  });
  return true;
}
