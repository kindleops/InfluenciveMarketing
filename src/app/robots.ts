import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { hostedEnv } from "@/server/platform";

/**
 * Preview and development deployments disallow everything (they also send
 * X-Robots-Tag: noindex). Production keeps private surfaces out of crawls.
 * This is a courtesy to crawlers, not access control.
 */
// Decided per request, so a deployment's runtime environment (not the build machine's) applies.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  const env = hostedEnv();
  const production = env ? env === "production" : true;
  if (!production) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/portal", "/workspace", "/p/", "/account/", "/sign-in", "/preview"] },
    sitemap: `${brand.url.replace(/\/$/, "")}/sitemap.xml`,
  };
}
