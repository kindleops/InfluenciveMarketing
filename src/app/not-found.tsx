import type { Metadata } from "next";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { NOT_FOUND_TITLE, NotFoundBody } from "@/components/layout/NotFoundBody";

/**
 * Unmatched URLs and notFound() outside the (site) group (e.g. /p/[token]):
 * the 404 brings its own site chrome.
 *
 * Prerendered, and it has to stay that way: Next.js renders this file into
 * every route, so one request-time call here (connection(), headers()) turns
 * the whole public site into pages built on demand. Under the private areas,
 * whose policy needs a nonce on each script, the 404 is rendered per request
 * by the catch-all pages in src/app/(missing) instead.
 *
 * Its own title (the layout's template adds the company name); without it
 * the 404 inherited the homepage's title. Next.js adds noindex to any 404.
 */
export const metadata: Metadata = { title: NOT_FOUND_TITLE };

export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundBody />
    </SiteChrome>
  );
}
