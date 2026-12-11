import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { BOOT_SCRIPT } from "@/lib/boot-script";

/**
 * Strict, nonce-based Content Security Policy for the private surfaces
 * (workspace, client portal, shared proposals, account recovery). These pages
 * render per request, so each response gets a fresh nonce; Next.js reads it
 * from the request's CSP header and applies it to its own scripts. Inline
 * scripts without the nonce — the usual shape of an XSS payload — do not run.
 *
 *   script-src  'nonce-…' 'strict-dynamic' plus the hash of the root layout's
 *               boot script. No 'unsafe-inline' ('self' stays as a fallback for
 *               browsers without strict-dynamic). 'unsafe-eval' in development only.
 *   style-src   keeps 'unsafe-inline': components set inline style attributes,
 *               which a nonce cannot cover, and styles cannot execute code.
 *
 * Public marketing pages are prerendered (no per-request nonce is possible),
 * so they keep the static policy from next.config.ts.
 */
const dev = process.env.NODE_ENV !== "production";
const bootHash = `'sha256-${createHash("sha256").update(BOOT_SCRIPT).digest("base64")}'`;

function strictCsp(nonce: string) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${bootHash}${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "media-src 'self' blob:",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
  ].join("; ");
}

export function proxy(request: NextRequest) {
  const nonce = randomBytes(18).toString("base64");
  const policy = strictCsp(nonce);
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/(workspace|portal|account|p)/:path*",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
    {
      source: "/(workspace|portal|sign-in)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
