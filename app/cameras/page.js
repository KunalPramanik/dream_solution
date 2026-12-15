import React from "react";
import { Head } from "../../components/UI";
import CameraCatalogClient from "../../components/catalog/CameraCatalogClient";
import { listCameras } from "../../lib/catalog/camera-catalog";

export const metadata = {
  title: "Cameras – Verified CCTV Hardware & Datasheets",
  description:
    "Browse real CCTV dome, bullet, PTZ, and Wi-Fi camera hardware supplied and installed by Dream Solutions across West Bengal and pan-India.",
};

export const dynamic = "force-dynamic";

export default function CamerasPage() {
  let cameras = [];
  try {
    cameras = listCameras();
  } catch {
    cameras = [];
  }

  return (
    <section>
      <Head
        k="CAMERAS"
        t="Verified surveillance hardware."
        p="Real camera models with supplier datasheet specifications for permanent installation and event rentals."
      />
      <CameraCatalogClient cameras={cameras} />
    </section>
  );
}
