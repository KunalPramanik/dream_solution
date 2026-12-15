import React from "react";
import { notFound } from "next/navigation";
import CameraDetailClient from "../../../components/catalog/CameraDetailClient";
import { getCameraBySlug } from "../../../lib/catalog/camera-catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const camera = getCameraBySlug(slug);
  if (!camera) {
    return {
      title: "Camera Not Found – Dream Solutions",
      description: "The requested camera model is not currently listed in the verified catalogue.",
    };
  }
  return {
    title: `${camera.brand || ""} ${camera.name} – Specs & Rental | Dream Solutions`.trim(),
    description:
      camera.description ||
      `${camera.brand || ""} ${camera.name} (${camera.resolution || "CCTV"}) supplier datasheet specifications and installation booking.`,
  };
}

export default async function CameraDetailPage({ params }) {
  const { slug } = await params;
  const camera = getCameraBySlug(slug);
  if (!camera) notFound();

  return (
    <section>
      <CameraDetailClient camera={camera} />
    </section>
  );
}
