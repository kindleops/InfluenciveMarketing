import { hostedEnv } from "./platform";

/**
 * Test-only switches can never take effect in a production deployment.
 *
 * A misconfigured production environment must not be able to weaken
 * security or route real work to fixtures: in a production deployment
 * (VERCEL_ENV=production, DEPLOY_ENV=production, or a Cloudflare Worker with
 * no DEPLOY_ENV) these switches read as unset, whatever their value. Preview
 * deployments (test infrastructure) may use them.
 */
export const isProductionDeployment = () => hostedEnv() === "production";
export { hostedEnv as deployEnv };

/** A test-only variable: undefined in a production deployment. */
export function testOnly(name: string): string | undefined {
  if (isProductionDeployment()) return undefined;
  const v = process.env[name]?.trim();
  return v ? v : undefined;
}

/** Session cookies over plain http (local end-to-end tests only). */
export const insecureCookies = () => testOnly("INSECURE_COOKIES") === "1";

/**
 * Stage 3 creative prototypes under /preview (founder review only). They are
 * unreachable in a production deployment whatever the variable says.
 */
export const stage3Preview = () => testOnly("STAGE3_PREVIEW") === "on";

/** Values that would weaken a production deployment, and are therefore ignored there. */
export function ignoredInProduction(): string[] {
  if (!isProductionDeployment()) return [];
  const out: string[] = [];
  for (const n of ["ALLOW_DEV_SEED", "AUDIT_TEST_MODE", "AUDIT_ALLOW_PRIVATE_HOSTS", "AGREEMENT_TEST_ADAPTER", "INSECURE_COOKIES", "STAGE3_PREVIEW"]) if (process.env[n]?.trim()) out.push(n);
  if (process.env.WORKFORCE_ADAPTER?.trim() === "test") out.push("WORKFORCE_ADAPTER=test");
  if (process.env.AI_PROVIDER?.trim() === "test") out.push("AI_PROVIDER=test");
  if (process.env.MFA_ENFORCEMENT?.trim() === "off") out.push("MFA_ENFORCEMENT=off");
  return out;
}
