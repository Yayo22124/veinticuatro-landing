import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Galleries stay crawlable so bots can read their `noindex` tag;
    // the private dashboard is never crawled.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/contract"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
