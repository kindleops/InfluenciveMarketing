import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";

/**
 * Preview and development deployments disallow everything (they also send
 * X-Robots-Tag: noindex). Production keeps private surfaces out of crawls.
 * This is a courtesy to crawlers, not access control.
 */
export default function robots(): MetadataRoute.Robots {
  const production = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;
  if (!production) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/portal", "/workspace", "/p/", "/account/"] },
    sitemap: `${brand.url.replace(/\/$/, "")}/sitemap.xml`,
  };
}
