import { ALL_PAGES, POLICY_LINKS } from "../lib/data";

export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dreamsolutions.in";
  const currentDate = new Date().toISOString();

  const publicRoutes = [...ALL_PAGES, ...POLICY_LINKS].map(([route]) => ({
    url: `${baseUrl}${route}`,
    lastModified: currentDate,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1.0 : route === "/packages" || route === "/contact" ? 0.9 : 0.7,
  }));

  return publicRoutes;
}
