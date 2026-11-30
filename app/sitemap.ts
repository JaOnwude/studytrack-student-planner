import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/metadata";

// Only the public pages are listed; everything else needs a signed-in student.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/register", "/login"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.5,
  }));
}
