"use client";
import React, { useEffect, useState } from "react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Field } from "../ui/Field";
import { Badge } from "../ui/Badge";
import { CameraImage } from "../catalog/CameraImage";
import { portalFetch } from "../../lib/api/portal-client.js";

const CAMERA_TYPES = ["Dome", "Bullet", "PTZ", "Wi-Fi", "IP", "NVR / DVR"];

export default function CameraCatalogManager() {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Form fields
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("CP Plus");
  const [type, setType] = useState("Dome");
  const [resolution, setResolution] = useState("4MP");
  const [nightVision, setNightVision] = useState("30m Smart IR");
  const [weatherproof, setWeatherproof] = useState("IP67");
  const [rentRupees, setRentRupees] = useState("");
  const [buyRupees, setBuyRupees] = useState("");
  const [description, setDescription] = useState("");
  const [glbPath, setGlbPath] = useState("");
  const [calloutLabel, setCalloutLabel] = useState("Lens & Sensor");
  const [calloutSpec, setCalloutSpec] = useState("");
  const [photoFiles, setPhotoFiles] = useState([]);
  const [editingSlug, setEditingSlug] = useState("");
  const [published, setPublished] = useState(true);

  const loadCameras = async () => {
    setLoading(true);
    try {
      const res = await portalFetch("/api/v1/commercial/cameras?all=1");
      setCameras(Array.isArray(res?.cameras) ? res.cameras : []);
    } catch (e) {
      setError(e?.message || "Failed to load camera catalogue.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCameras();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!name.trim()) {
      setError("Camera model name is required.");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("brand", brand.trim());
      formData.append("type", type);
      formData.append("resolution", resolution.trim());
      formData.append("nightVision", nightVision.trim());
      formData.append("weatherproof", weatherproof.trim());
      if (rentRupees) formData.append("priceRentPaise", String(Math.round(Number(rentRupees) * 100)));
      if (buyRupees) formData.append("priceBuyPaise", String(Math.round(Number(buyRupees) * 100)));
      formData.append("description", description.trim());
      if (glbPath.trim()) formData.append("glbPath", glbPath.trim());
      if (calloutLabel.trim() && calloutSpec.trim()) {
        formData.append(
          "datasheetCallouts",
          JSON.stringify([{ label: calloutLabel.trim(), spec: calloutSpec.trim(), x: 50, y: 45 }])
        );
      }
      if (photoFiles.length > 0) {
        photoFiles.forEach((f) => formData.append("photos", f));
      }
      if (editingSlug) {
        formData.append("slug", editingSlug);
      }
      formData.append("active", String(published));

      const data = await portalFetch("/api/v1/commercial/cameras", {
        method: "POST",
        body: formData,
      });
      if (data?.error) {
        throw new Error(data.error || "Failed to save camera.");
      }

      setMessage(`Saved camera "${data.camera?.name || name}" to catalogue.`);
      setName("");
      setEditingSlug("");
      setDescription("");
      setCalloutSpec("");
      setPhotoFiles([]);
      await loadCameras();
    } catch (err) {
      setError(err.message || "Error saving camera.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cam) => {
    setError("");
    setMessage("");
    setEditingSlug(cam.slug || "");
    setName(cam.name || "");
    setBrand(cam.brand || "CP Plus");
    setType(cam.type || cam.cameraType || "Dome");
    setResolution(cam.resolution || "4MP");
    setNightVision(cam.nightVision || "30m Smart IR");
    setWeatherproof(cam.weatherproof || "IP67");
    setRentRupees(cam.dailyRentalPaise != null ? String(cam.dailyRentalPaise / 100) : "");
    setBuyRupees(cam.purchasePaise != null ? String(cam.purchasePaise / 100) : "");
    setDescription(cam.description || "");
    setGlbPath(cam.glbPath || "");
    setPublished(cam.active !== false);
  };

  const handleToggleActive = async (cam) => {
    setError("");
    setMessage("");
    try {
      await portalFetch("/api/v1/commercial/cameras", {
        method: "POST",
        body: JSON.stringify({
          slug: cam.slug,
          name: cam.name,
          active: cam.active === false,
        }),
      });
      setMessage(`${cam.name} is now ${cam.active === false ? "Published" : "Draft (Hidden)"}.`);
      await loadCameras();
    } catch (err) {
      setError(err.message || "Failed to update visibility.");
    }
  };

  const handleDelete = async (slug) => {
    setError("");
    setMessage("");
    try {
      await portalFetch(`/api/v1/commercial/cameras?slug=${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      setMessage(`Removed camera "${slug}".`);
      await loadCameras();
    } catch (err) {
      setError(err.message || "Failed to delete camera.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Card
        title="Camera Catalogue & Real Photo Upload"
        subtitle="Only cameras with verified product photos appear on /cameras and /cameras/[slug]."
      >
        {error && (
          <div
            role="alert"
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              background: "var(--color-danger-bg)",
              border: "1px solid var(--color-danger)",
              color: "var(--color-danger)",
              marginBottom: 14,
              fontSize: 14,
            }}
          >
            {error}
          </div>
        )}
        {message && (
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              background: "var(--color-success-bg)",
              border: "1px solid var(--color-success)",
              color: "var(--color-success)",
              marginBottom: 14,
              fontSize: 14,
            }}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
            <Field label="Model Name" required>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. CP-UNC-DA41PL3"
                required
              />
            </Field>
            <Field label="Brand" required>
              <Input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="CP Plus / Hikvision / TrueView"
                required
              />
            </Field>
            <Field label="Camera Type">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                style={{
                  minHeight: 44,
                  width: "100%",
                  padding: "0 12px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--color-border)",
                  background: "var(--color-surface)",
                  color: "var(--color-text)",
                  fontSize: 15,
                }}
              >
                {CAMERA_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Resolution">
              <Input value={resolution} onChange={(e) => setResolution(e.target.value)} placeholder="e.g. 4MP" />
            </Field>
            <Field label="Night Vision">
              <Input value={nightVision} onChange={(e) => setNightVision(e.target.value)} placeholder="e.g. 30m IR" />
            </Field>
            <Field label="Weatherproof Rating">
              <Input value={weatherproof} onChange={(e) => setWeatherproof(e.target.value)} placeholder="e.g. IP67" />
            </Field>
            <Field label="Daily Rent Rate (INR)">
              <Input
                type="number"
                min="0"
                value={rentRupees}
                onChange={(e) => setRentRupees(e.target.value)}
                placeholder="Optional"
              />
            </Field>
            <Field label="Install / Purchase Price (INR)">
              <Input
                type="number"
                min="0"
                value={buyRupees}
                onChange={(e) => setBuyRupees(e.target.value)}
                placeholder="Optional"
              />
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
            <Field label="Primary Datasheet Callout Label">
              <Input
                value={calloutLabel}
                onChange={(e) => setCalloutLabel(e.target.value)}
                placeholder="e.g. 3.6mm Fixed Lens"
              />
            </Field>
            <Field label="Primary Callout Specification">
              <Input
                value={calloutSpec}
                onChange={(e) => setCalloutSpec(e.target.value)}
                placeholder="e.g. 104° horizontal FOV, F2.0 aperture"
              />
            </Field>
            <Field label="Optional 3D .glb Asset Path">
              <Input
                value={glbPath}
                onChange={(e) => setGlbPath(e.target.value)}
                placeholder="/assets/cameras/model/camera.glb"
              />
            </Field>
            <Field label="Real Product Photos (WebP/PNG/JPG, Multi-Upload)">
              <input
                type="file"
                multiple
                accept="image/webp,image/png,image/jpeg"
                onChange={(e) => setPhotoFiles(Array.from(e.target.files || []))}
                style={{ minHeight: 44, paddingTop: 8, fontSize: 14, color: "var(--color-text)" }}
              />
            </Field>
          </div>

          <Field label="Datasheet Summary">
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short factual summary from supplier datasheet"
            />
          </Field>

          <div>
            <Button type="submit" variant="primary" size="md" loading={saving}>
              Save Camera to Catalogue
            </Button>
          </div>
        </form>
      </Card>

      <Card
        title={`Catalogue Records (${cameras.length})`}
        subtitle="Hidden items have no verified product photo on disk yet."
      >
        {loading ? (
          <div style={{ padding: 20, color: "var(--color-text-muted)" }}>Loading camera catalogue...</div>
        ) : cameras.length === 0 ? (
          <div style={{ padding: 20, color: "var(--color-text-muted)" }}>
            No cameras saved yet. Add a camera model and upload its real product photo above.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
            {cameras.map((cam) => (
              <div
                key={cam.slug}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: "1px solid var(--color-border-subtle)",
                  background: "var(--color-bg)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                {cam.hasRealPhoto && (
                  <CameraImage
                    src={cam.photos?.[0]}
                    alt={`${cam.brand} ${cam.name}`}
                    style={{ height: 140, width: "100%", objectFit: "contain" }}
                  />
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong style={{ fontSize: 15, color: "var(--color-text)" }}>
                    {cam.brand} {cam.name}
                  </strong>
                  <Badge
                    status={cam.hasRealPhoto && cam.active !== false ? "success" : "warning"}
                    label={!cam.hasRealPhoto ? "NEEDS PHOTO" : cam.active === false ? "DRAFT" : "PUBLISHED"}
                  />
                </div>
                <div style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                  {[cam.type || cam.cameraType, cam.resolution, cam.nightVision, cam.weatherproof]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
                <div
                  style={{ marginTop: "auto", display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" }}
                >
                  <Button type="button" variant="secondary" size="sm" onClick={() => handleEdit(cam)}>
                    Edit
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => handleToggleActive(cam)}>
                    {cam.active === false ? "Publish" : "Unpublish"}
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => handleDelete(cam.slug)}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
