export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dreamsolutions.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/*", "/verify/*"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
