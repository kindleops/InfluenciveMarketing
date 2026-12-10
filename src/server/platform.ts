/**
 * Where this process runs. Kept dependency-free so every module (and the
 * domain tests under Node) can import it.
 */

/** True on Cloudflare Workers (workerd). */
export function isWorkersRuntime() {
  return typeof navigator !== "undefined" && (navigator as { userAgent?: string }).userAgent === "Cloudflare-Workers";
}

type CfContext = { env?: Record<string, unknown>; ctx?: object };

/**
 * The per-request Cloudflare context the OpenNext adapter publishes
 * (`getCloudflareContext()` reads the same global). Undefined outside Workers.
 */
export function cloudflareContext(): CfContext | undefined {
  if (!isWorkersRuntime()) return undefined;
  return (globalThis as unknown as Record<symbol, CfContext | undefined>)[Symbol.for("__cloudflare-context__")];
}

/** A Hyperdrive binding's connection string, when the worker has one named HYPERDRIVE. */
export function hyperdriveUrl(): string | undefined {
  const hd = cloudflareContext()?.env?.HYPERDRIVE as { connectionString?: string } | undefined;
  return hd?.connectionString || undefined;
}

export type HostedEnv = "production" | "preview" | "development";

/**
 * The deployment environment, or null for a plain local process.
 *
 *   VERCEL_ENV=production   always production (platform-set; cannot be overridden)
 *   DEPLOY_ENV              set per deployment on Cloudflare (production | preview | development)
 *   VERCEL_ENV              Vercel's preview / development
 *   Workers, nothing set    production — the safe default: test switches stay off
 */
export function hostedEnv(): HostedEnv | null {
  const ok = (v: string | undefined): v is HostedEnv => v === "production" || v === "preview" || v === "development";
  const vercel = process.env.VERCEL_ENV?.trim();
  if (vercel === "production") return "production";
  const declared = process.env.DEPLOY_ENV?.trim();
  if (ok(declared)) return declared;
  if (ok(vercel)) return vercel;
  if (isWorkersRuntime()) return "production";
  return null;
}

/** "Cloudflare Workers", "Vercel", or null for a local process. */
export function hostName(): string | null {
  if (isWorkersRuntime()) return "Cloudflare Workers";
  if (process.env.VERCEL) return "Vercel";
  return null;
}
