import type { MetadataRoute } from "next";
import { guides } from "@/content/guides";

// Only public, non-sensitive pages belong here. /dashboard/*, /e/[token],
// /card/*, /api/* are intentionally excluded — see robots.ts and
// CUSTOMIZATION_GUIDE.md "검색엔진 등록(SEO)".
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/guide`, changeFrequency: "weekly", priority: 0.9 },
    ...guides.map((g) => ({
      url: `${siteUrl}/guide/${g.slug}`,
      lastModified: g.updated ?? g.date,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${siteUrl}/about`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/register`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/login`, changeFrequency: "monthly", priority: 0.3 },
  ];
}
