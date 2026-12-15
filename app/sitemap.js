import { ALL_PAGES, POLICY_LINKS } from "../lib/data";
import { listCameras } from "../lib/catalog/camera-catalog";

export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dreamsolutions.in";
  const currentDate = new Date().toISOString();

  const staticRoutes = [...ALL_PAGES, ...POLICY_LINKS];
  const hasCamerasRoute = staticRoutes.some(([route]) => route === "/cameras");
  if (!hasCamerasRoute) {
    staticRoutes.push(["/cameras", "Cameras"]);
  }

  const publicRoutes = staticRoutes.map(([route]) => ({
    url: `${baseUrl}${route}`,
    lastModified: currentDate,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1.0 : route === "/packages" || route === "/contact" || route === "/cameras" ? 0.9 : 0.7,
  }));

  try {
    const cameras = listCameras();
    for (const cam of cameras) {
      publicRoutes.push({
        url: `${baseUrl}/cameras/${cam.slug}`,
        lastModified: cam.updatedAt || currentDate,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    // Ignore if store is unavailable during static generation
  }

  return publicRoutes;
}
