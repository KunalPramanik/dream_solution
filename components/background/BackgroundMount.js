"use client";
import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { StaticBackdrop } from "./StaticBackdrop";

const SceneBackground = dynamic(() => import("./SceneBackground"), {
  ssr: false,
  loading: () => null,
});

export default function BackgroundMount() {
  const pathname = usePathname();
  const [enable3d, setEnable3d] = useState(false);

  // 06 §3.3-E & Rule R7: Portal routes NEVER mount 3D canvas
  const isPortal =
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/p-") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login");

  useEffect(() => {
    if (isPortal) return;

    // Respect Save-Data
    if (typeof navigator !== "undefined" && navigator.connection?.saveData === true) {
      return;
    }

    // Low-tier device check (CPU / RAM)
    if (typeof navigator !== "undefined") {
      const cores = navigator.hardwareConcurrency || 4;
      const memory = navigator.deviceMemory || 4;
      if (cores < 2 || memory < 2) return;
    }

    const start = () => setEnable3d(true);
    const id =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(start, { timeout: 1200 })
        : window.setTimeout(start, 400);

    return () => {
      if ("cancelIdleCallback" in window) {
        window.cancelIdleCallback(id);
      } else {
        clearTimeout(id);
      }
    };
  }, [isPortal]);

  if (isPortal) {
    return (
      <div aria-hidden="true" className="bg-layer">
        <StaticBackdrop />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="bg-layer">
      <StaticBackdrop />
      {enable3d && <SceneBackground />}
      <div className="bg-scrim" />
    </div>
  );
}
