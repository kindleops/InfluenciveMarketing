import type { NextConfig } from "next";

/**
 * Security headers.
 *
 * - CSP: same-origin by default; no plugins, no framing, no foreign form
 *   targets. Scripts need 'unsafe-inline' for Next's inline bootstrap (no
 *   nonce pipeline yet — recorded in the Phase IV tracker); 'unsafe-eval'
 *   only in development.
 * - Private surfaces (workspace, portal, proposals, account, API) and every
 *   non-production deployment send X-Robots-Tag: noindex. Robots rules are a
 *   courtesy; authorization is enforced on the server regardless.
 */
const dev = process.env.NODE_ENV !== "production";
const productionDeployment = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

const common = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const noindex = { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" };
const privateHeaders = [noindex, { key: "Referrer-Policy", value: "no-referrer" }];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82] },
  experimental: { optimizePackageImports: ["motion"] },
  async headers() {
    return [
      { source: "/:path*", headers: productionDeployment ? common : [...common, noindex] },
      { source: "/workspace/:path*", headers: privateHeaders },
      { source: "/workspace", headers: privateHeaders },
      { source: "/portal/:path*", headers: privateHeaders },
      { source: "/portal", headers: privateHeaders },
      { source: "/p/:path*", headers: privateHeaders },
      { source: "/account/:path*", headers: privateHeaders },
      { source: "/api/:path*", headers: [noindex, { key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
