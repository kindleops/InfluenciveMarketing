/* Test-only switches cannot weaken a production deployment (src/server/env-guard.ts). */
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

module.exports = async function envGuard() {
  const keys = ["VERCEL_ENV", "MFA_ENFORCEMENT", "INSECURE_COOKIES", "AI_PROVIDER", "WORKFORCE_ADAPTER", "AGREEMENT_TEST_ADAPTER", "AUDIT_TEST_MODE", "AUDIT_ALLOW_PRIVATE_HOSTS", "ALLOW_DEV_SEED", "NODE_ENV", "ANTHROPIC_API_KEY"];
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  try {
    const guard = S("env-guard");
    const mfa = S("auth/mfa");
    const ai = S("ai/config");
    const wf = S("workforce");
    const agr = S("agreements");
    const net = S("net/safeFetch");
    Object.assign(process.env, { MFA_ENFORCEMENT: "off", INSECURE_COOKIES: "1", AI_PROVIDER: "test", WORKFORCE_ADAPTER: "test", AGREEMENT_TEST_ADAPTER: "1", AUDIT_TEST_MODE: "1", AUDIT_ALLOW_PRIVATE_HOSTS: "127.0.0.1:3199", ALLOW_DEV_SEED: "1", NODE_ENV: "production" });
    delete process.env.ANTHROPIC_API_KEY;

    // Preview / tests: the switches work.
    process.env.VERCEL_ENV = "preview";
    assert.equal(mfa.mfaRequiredFor("founder"), false);
    assert.equal(guard.insecureCookies(), true);
    assert.equal(ai.aiConfig().provider, "test");
    assert.equal(wf.adapterInUse().id, "test");
    assert.equal(agr.providerStatus("test").ok, true);
    assert.deepEqual(net.allowedPrivateHosts(), ["127.0.0.1:3199"]);
    assert.deepEqual(guard.ignoredInProduction(), []);

    // Production deployment: every one of them is ignored, and reported.
    process.env.VERCEL_ENV = "production";
    assert.equal(mfa.mfaRequiredFor("founder"), true, "MFA cannot be switched off in production");
    assert.equal(mfa.mfaRequiredFor("executive"), true);
    assert.equal(mfa.mfaRequiredFor("sales"), false);
    assert.equal(guard.insecureCookies(), false, "cookies are always Secure in production");
    assert.equal(ai.aiConfig().provider, "none", "test fixtures never reach production visitors");
    assert.equal(wf.adapterInUse().id, "none", "test workforce adapter never runs in production");
    assert.equal(agr.providerStatus("test").ok, false, "test signature adapter disabled in production");
    assert.deepEqual(net.allowedPrivateHosts(), [], "no private-host exceptions in production");
    const ignored = guard.ignoredInProduction();
    for (const k of ["ALLOW_DEV_SEED", "AGREEMENT_TEST_ADAPTER", "INSECURE_COOKIES", "AI_PROVIDER=test", "WORKFORCE_ADAPTER=test", "MFA_ENFORCEMENT=off"]) assert.ok(ignored.includes(k), `reported: ${k}`);
  } finally {
    for (const k of keys) saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]);
  }
};
