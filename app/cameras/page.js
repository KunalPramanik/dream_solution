import React from "react";
import { Head } from "../../components/UI";
import CameraCatalogClient from "../../components/catalog/CameraCatalogClient";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";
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
      <Reveal>
        <div style={{ marginBottom: 24 }}>
          <Route3DBanner
            variant="services"
            kicker="OPTICAL HARDWARE STUDIO"
            caption="Interactive 3D dome, bullet & turret inspection"
            height={180}
          />
        </div>
      </Reveal>
      <CameraCatalogClient cameras={cameras} />
    </section>
  );
}
