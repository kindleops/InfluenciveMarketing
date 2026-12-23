import { connection } from "next/server";
import { notFound } from "next/navigation";

/**
 * An unknown address under /workspace, /portal, /account or /p. The proxy
 * sends these a nonce-based policy, so their 404 is rendered per request:
 * Next.js stamps the nonce on its scripts and the page's menu works. The
 * catch-all pages in src/app/(missing) all export this; every real route is
 * matched before them.
 */
export async function PrivateMissing(): Promise<never> {
  await connection();
  notFound();
}
