import type { MetadataRoute } from "next";

// /e/[token] is the most important disallow here — those pages show a real
// person's medical data (blood type, allergies, medications). A token is
// unguessable on its own, but if one is ever linked from somewhere public
// (a forum post, a lost-wallet listing, etc.) a crawler must never index it.
// /dashboard/*, /card/*, /api/* require login anyway, but are excluded too
// so crawlers don't waste time on pages that just redirect to /login.
export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/register", "/login"],
      disallow: ["/e/", "/dashboard/", "/card/", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
