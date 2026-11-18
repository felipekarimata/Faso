import type { MetadataRoute } from "next";
import { BRAND } from "@/content/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/pt/design-system", "/en/design-system"] }],
    sitemap: `${BRAND.site}/sitemap.xml`,
  };
}
