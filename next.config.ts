import { execSync } from "node:child_process";
import type { NextConfig } from "next";

/**
 * Security headers.
 *
 * - CSP: same-origin by default; no plugins, no framing, no foreign form
 *   targets. Prerendered public pages need 'unsafe-inline' for Next's inline
 *   bootstrap (no per-request nonce exists for a static file); the private
 *   surfaces get a strict nonce policy from src/proxy.ts instead.
 *   'unsafe-eval' only in development.
 * - Private surfaces (workspace, portal, proposals, account, API) and every
 *   non-production deployment send X-Robots-Tag: noindex. Robots rules are a
 *   courtesy; authorization is enforced on the server regardless.
 */
const dev = process.env.NODE_ENV !== "production";
/**
 * Decided at build time (headers are compiled in). Vercel production is
 * always production; on Cloudflare Workers Builds (WORKERS_CI=1) a build is
 * production only when DEPLOY_ENV=production is set as a build variable, so a
 * forgotten variable fails toward noindex, never toward an indexed preview.
 */
const buildEnv =
  process.env.VERCEL_ENV === "production" ? "production" : process.env.DEPLOY_ENV?.trim() || process.env.VERCEL_ENV || (process.env.WORKERS_CI ? "preview" : undefined);
const productionDeployment = buildEnv ? buildEnv === "production" : true;

/** The commit this build came from, inlined so /api/health can report it on any host. */
const buildCommit = (() => {
  const fromCi = process.env.WORKERS_CI_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA;
  if (fromCi) return fromCi.trim();
  try {
    return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
})();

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
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const noindex = { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" };
const privateHeaders = [noindex, { key: "Referrer-Policy", value: "no-referrer" }];

/**
 * Ascervon Labs (src/app/preview/labs) names its route files page.labs.tsx,
 * layout.labs.tsx, route.labs.ts. They are routes only in `next dev`, or in a
 * build made with LABS_BUILD=on once the founder approves a release. Any other
 * build leaves them out entirely: no Labs pages, client chunks or files.
 */
const labsRoutes = dev || process.env.LABS_BUILD === "on";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  pageExtensions: labsRoutes ? ["labs.tsx", "labs.ts", "tsx", "ts", "jsx", "js"] : ["tsx", "ts", "jsx", "js"],
  // A build without Labs must not type-check the dev server's route types,
  // which include the Labs routes.
  typescript: { tsconfigPath: labsRoutes ? "tsconfig.json" : "tsconfig.build.json" },
  env: { BUILD_COMMIT: buildCommit },
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 82] },
  experimental: { optimizePackageImports: ["motion"] },
  async headers() {
    return [
      { source: "/:path*", headers: productionDeployment ? common : [...common, noindex] },
      // The static policy everywhere except the private surfaces, whose strict
      // per-request nonce policy comes from src/proxy.ts. (Excluded rather than
      // overridden: some hosts apply these headers after the proxy runs.)
      { source: "/((?!workspace$|workspace/|portal$|portal/|account/|p/|sign-in$).*)", headers: [{ key: "Content-Security-Policy", value: csp }] },
      { source: "/workspace/:path*", headers: privateHeaders },
      { source: "/workspace", headers: privateHeaders },
      { source: "/portal/:path*", headers: privateHeaders },
      { source: "/portal", headers: privateHeaders },
      { source: "/sign-in", headers: privateHeaders },
      { source: "/p/:path*", headers: privateHeaders },
      { source: "/account/:path*", headers: privateHeaders },
      { source: "/api/:path*", headers: [noindex, { key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
