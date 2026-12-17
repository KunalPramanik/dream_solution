import { ALL_PAGES, POLICY_LINKS } from "../lib/data";
import { listCameras } from "../lib/catalog/camera-catalog";

export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dreamsolutions.in";
  const currentDate = new Date().toISOString();

  const staticRoutes = [...ALL_PAGES, ...POLICY_LINKS];
  for (const extra of [
    ["/cameras", "Cameras"],
    ["/faq", "FAQ"],
    ["/service-areas", "Service Areas"],
    ["/home-security", "Home Security"],
    ["/business-security", "Business Security"],
    ["/election-cctv", "Election & Event CCTV"],
    ["/it-rental", "IT Equipment Rental"],
  ]) {
    if (!staticRoutes.some(([route]) => route === extra[0])) {
      staticRoutes.push(extra);
    }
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
