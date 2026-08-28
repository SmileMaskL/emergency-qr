import type { MetadataRoute } from "next";

// Only public, non-sensitive pages belong here. /dashboard/*, /e/[token],
// /card/*, /api/* are intentionally excluded — see robots.ts and
// CUSTOMIZATION_GUIDE.md "검색엔진 등록(SEO)".
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/register`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/login`, changeFrequency: "monthly", priority: 0.3 },
  ];
}
