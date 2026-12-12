import { connection } from "next/server";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { NotFoundBody } from "@/components/layout/NotFoundBody";

/**
 * Unmatched URLs and notFound() outside the (site) group (e.g. /p/[token]):
 * the 404 brings its own site chrome.
 *
 * Rendered per request: under /workspace, /portal, /account and /p the proxy
 * sends a nonce-based CSP, and a prerendered 404 carries no nonce, so every
 * script on it was blocked (no menu, no hydration). Dynamic rendering lets
 * Next.js stamp the request's nonce on its scripts.
 */
export default async function NotFound() {
  await connection();
  return (
    <SiteChrome>
      <NotFoundBody />
    </SiteChrome>
  );
}
