import fs from "fs";
import path from "path";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { validateFileContent, stripExif } from "../../../../../lib/storage.js";
import { scanBufferSafety } from "../../../../../lib/security/file-validator.js";
import {
  listCameras,
  getCameraBySlug,
  upsertCamera,
  deleteCamera,
  slugifyCamera,
} from "../../../../../lib/catalog/camera-catalog.js";

const json = (data, init) => Response.json(data, init);
const CAMERAS_PUBLIC_DIR = path.resolve(process.cwd(), "public/assets/cameras");

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const includeAll = searchParams.get("all") === "1";

    if (includeAll) {
      const auth = await requireAuth(req, {
        roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
      });
      if (!auth.ok) return auth.response;
      const cameras = listCameras({ includeHidden: true });
      return json({ success: true, count: cameras.length, cameras });
    }

    if (slug) {
      const cam = getCameraBySlug(slug, { includeHidden: false });
      if (!cam) return json({ error: "Camera not found." }, { status: 404 });
      return json({ success: true, camera: cam });
    }

    const cameras = listCameras({ includeHidden: false });
    return json({ success: true, count: cameras.length, cameras });
  } catch (err) {
    return json({ error: "Error loading camera catalogue." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const name = String(formData.get("name") || "").trim();
      if (!name) return json({ error: "Camera name is required." }, { status: 400 });

      const slug = slugifyCamera(String(formData.get("slug") || name));
      const rawFiles = [
        ...formData.getAll("photos"),
        ...(formData.get("photo") ? [formData.get("photo")] : []),
      ].filter((f) => f && typeof f !== "string" && f.size > 0);
      const uploadedPhotos = [];

      for (let i = 0; i < rawFiles.length; i++) {
        const photoFile = rawFiles[i];
        const buf = Buffer.from(await photoFile.arrayBuffer());
        if (buf.length > 5 * 1024 * 1024) {
          return json({ error: "Each photo must be 5 MB or smaller." }, { status: 400 });
        }
        const check = validateFileContent(buf);
        if (!check.valid || !["image/jpeg", "image/png", "image/webp"].includes(check.mime)) {
          return json({ error: "Only valid JPG, PNG, or WebP camera photos are allowed." }, { status: 400 });
        }
        const cleanBuf = stripExif(buf, check.mime);
        const safety = scanBufferSafety(cleanBuf);
        if (!safety.clean) {
          return json({ error: "Uploaded file failed safety validation." }, { status: 400 });
        }

        const targetDir = path.resolve(CAMERAS_PUBLIC_DIR, slug);
        if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
        const fileName = `photo-${Date.now()}-${i}.${check.ext}`;
        fs.writeFileSync(path.resolve(targetDir, fileName), cleanBuf);
        uploadedPhotos.push(`/assets/cameras/${slug}/${fileName}`);
      }

      let callouts = [];
      try {
        const rawCallouts = formData.get("datasheetCallouts");
        if (rawCallouts) callouts = JSON.parse(String(rawCallouts));
      } catch {}

      const rentPaiseRaw = formData.get("priceRentPaise");
      const buyPaiseRaw = formData.get("priceBuyPaise");
      const rentRupeesRaw = formData.get("dailyRentalRupees");
      const buyRupeesRaw = formData.get("purchaseRupees");

      const camera = upsertCamera(
        {
          slug,
          name,
          cameraType: formData.get("cameraType") || formData.get("type") || "DOME",
          type: formData.get("type") || formData.get("cameraType") || "Dome",
          brand: formData.get("brand") || "",
          resolution: formData.get("resolution") || "",
          nightVision: formData.get("nightVision") || "",
          weatherproof: formData.get("weatherproof") || "",
          description: formData.get("description") || "",
          glbPath: formData.get("glbPath") ? String(formData.get("glbPath")) : undefined,
          photos: uploadedPhotos,
          datasheetCallouts: callouts,
          dailyRentalPaise: rentPaiseRaw
            ? Math.round(Number(rentPaiseRaw))
            : rentRupeesRaw
            ? Math.round(Number(rentRupeesRaw) * 100)
            : null,
          purchasePaise: buyPaiseRaw
            ? Math.round(Number(buyPaiseRaw))
            : buyRupeesRaw
            ? Math.round(Number(buyRupeesRaw) * 100)
            : null,
          active: formData.get("active") === "false" ? false : true,
        },
        auth.user.id
      );

      return json({ success: true, camera }, { status: 201 });
    }

    const body = await req.json();
    const camera = upsertCamera(body, auth.user.id);
    return json({ success: true, camera }, { status: 201 });
  } catch (err) {
    return json({ error: err.message || "Error saving camera product." }, { status: 400 });
  }
}

export async function DELETE(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    if (!slug) return json({ error: "slug is required." }, { status: 400 });

    const ok = deleteCamera(slug, auth.user.id);
    if (!ok) return json({ error: "Camera not found." }, { status: 404 });
    return json({ success: true });
  } catch (err) {
    return json({ error: "Error deleting camera." }, { status: 500 });
  }
}
