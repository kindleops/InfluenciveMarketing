import { execSync } from "node:child_process";
import type { FullConfig } from "@playwright/test";

/**
 * Refuse to run against a server we can't identify. The web server Playwright
 * started must echo this run's nonce, use the database driver this run asked
 * for, and have been built from the commit that is checked out.
 */
export default async function globalSetup(config: FullConfig) {
  const base = config.projects[0]?.use?.baseURL ?? "http://localhost:3100";
  const headers = accessHeaders();
  const res = await fetch(`${base}/api/health`, { cache: "no-store", headers });
  const h = (await res.json()) as { commit: string | null; environment: string; database: { driver: string; reachable: boolean; migrations: number | null; latest: string | null }; testRun: string | null };
  const wantDriver = (process.env.E2E_DATABASE_URL ?? "file:").startsWith("postgres") ? "postgres" : "sqlite";
  const head = execSync("git rev-parse HEAD").toString().trim();
  const problems: string[] = [];
  if (process.env.E2E_DEPLOYED) {
    // A deployment has no per-run nonce; it must identify as a preview instead.
    if (h.environment !== "preview") problems.push(`deployment reports environment ${h.environment}, not preview`);
  } else if (h.testRun !== process.env.E2E_RUN_ID) problems.push(`server run id ${h.testRun} ≠ ${process.env.E2E_RUN_ID} (a stale or foreign server is answering)`);
  if (h.database.driver !== wantDriver) problems.push(`database driver ${h.database.driver} ≠ ${wantDriver}`);
  if (!h.database.reachable) problems.push("database unreachable");
  if (!h.commit || !head.startsWith(h.commit)) problems.push(`build commit ${h.commit} ≠ checked-out ${head.slice(0, 12)} (run npm run build)`);
  if (problems.length) throw new Error(`Refusing to run the suite:\n- ${problems.join("\n- ")}`);
  console.log(`[e2e] server ok: run ${h.testRun}, commit ${h.commit}, ${h.database.driver} (${h.database.migrations} migrations, latest ${h.database.latest}), env ${h.environment}`);
}

/** Headers that let the suite through a protected preview (Cloudflare Access service token, or a Vercel bypass). */
export function accessHeaders(): Record<string, string> {
  const h: Record<string, string> = {};
  if (process.env.CF_ACCESS_CLIENT_ID && process.env.CF_ACCESS_CLIENT_SECRET) {
    h["CF-Access-Client-Id"] = process.env.CF_ACCESS_CLIENT_ID;
    h["CF-Access-Client-Secret"] = process.env.CF_ACCESS_CLIENT_SECRET;
  }
  if (process.env.E2E_BYPASS) h["x-vercel-protection-bypass"] = process.env.E2E_BYPASS;
  return h;
}
