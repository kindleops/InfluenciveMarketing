import type { Metadata } from "next";
import { brand } from "@/config/brand";

export const SITE = brand.url.replace(/\/$/, "");
/** The picture a shared link shows. A page that sets its own openGraph replaces the layout's whole object, image included, so it is named here. */
export const SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${brand.name} — ${brand.positioning}` };
export const abs = (path: string) => `${SITE}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Metadata for an indexable page: canonical, Open Graph and Twitter set
 * from one place so every page is consistent.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  published,
  updated,
  noindex,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  published?: string;
  updated?: string;
  noindex?: boolean;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type,
      title,
      description,
      url: path,
      siteName: brand.name,
      images: [SHARE_IMAGE],
      ...(type === "article" ? { publishedTime: published, modifiedTime: updated } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
  };
}
