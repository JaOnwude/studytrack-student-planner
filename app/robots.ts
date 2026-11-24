import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/metadata";

// Search engines may crawl every page except the JSON API. Signed-in pages are safe to
// crawl: without a session they redirect to /login, so no student data is ever exposed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
