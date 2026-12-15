/* Every exported require/assert guard, run for real against a signed-out
 * visitor, an unverified and a verified customer, a staff member and a client.
 * A customer satisfies none but the customer guards; staff and clients never
 * satisfy the customer guards. A guard added anywhere without being added
 * here fails the test. Both databases. */
const assert = require("assert/strict");
const { readFileSync, readdirSync } = require("fs");
const { join, relative } = require("path");
const { load, request, Redirect, root } = require("./_next-loader.cjs");

/** Exported guards that do not take a person (a database handle, a URL). */
const NOT_ACTOR_GUARDS = new Set(["server/db/index.ts:requireDb", "server/audit.ts:assertPublicUrl"]);

function discover() {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const f = join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (/\.tsx?$/.test(e.name)) for (const m of readFileSync(f, "utf8").matchAll(/export\s+(?:async\s+)?function\s+((?:require|assert)[A-Z]\w*)/g)) out.push(`${relative(join(root, "src"), f)}:${m[1]}`);
    }
  };
  for (const d of ["src/server", "src/portal", "src/app"]) walk(join(root, d));
  return out.filter((g) => !NOT_ACTOR_GUARDS.has(g)).sort();
}

module.exports = async function customerGuards(url) {
  process.env.DATABASE_URL = url;
  const prevPortal = process.env.PORTAL_DATA;
  process.env.PORTAL_DATA = "off";
  globalThis.__asxDb = undefined;
  const { getDb, now } = load("server/db/index");
  const db = await getDb();
  const users = load("server/auth/users");
  const auth = load("server/next/auth");
  const crm = load("server/crm");
  const decisions = load("server/commercial/decisions");
  const customers = load("server/customers");
  const portal = load("portal/server");

  // People.
  const t = now();
  const founderId = await users.createUser(db, { email: "founder@guards-test.invalid", name: "Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const clientId = await users.createUser(db, { email: "client@guards-test.invalid", name: "Client", kind: "client", password: "correct horse battery" });
  await db.run("INSERT INTO companies (id, name, status, created_at, updated_at) VALUES ('co_guard','Guard Client (fictional)','client',?,?)", [t, t]);
  await db.run("INSERT INTO memberships (user_id, company_id, role, created_at) VALUES (?, 'co_guard', 'owner', ?)", [clientId, t]);
  const ok = await customers.signUp(db, { email: "buyer@guards-test.invalid", name: "Buyer", password: "correct horse battery", ip: "203.0.113.5" });
  assert.equal(ok.internal, "created");
  const buyer = await users.findUserByEmail(db, "buyer@guards-test.invalid");
  const ok2 = await customers.signUp(db, { email: "verified@guards-test.invalid", name: "Verified", password: "correct horse battery", ip: "203.0.113.5" });
  assert.equal(ok2.internal, "created");
  const verified = await users.findUserByEmail(db, "verified@guards-test.invalid");
  await db.run("UPDATE users SET email_verified_at = ? WHERE id = ?", [t, verified.id]);

  const sessions = {
    signedOut: null,
    customer: await users.createSession(db, buyer.id),
    verifiedCustomer: await users.createSession(db, verified.id),
    staff: await users.createSession(db, founderId),
    client: await users.createSession(db, clientId),
  };
  const actorFor = async (who) => (sessions[who] ? users.actorFromSession(db, sessions[who]) : null);
  assert.equal((await actorFor("customer")).kind, "customer");
  assert.equal((await actorFor("customer")).verified, false);
  assert.equal((await actorFor("verifiedCustomer")).verified, true);
  assert.equal((await actorFor("staff")).kind, "staff");
  assert.equal((await actorFor("client")).kind, "client");

  /** Each guard: how to call it for a person, and who may pass. */
  const asActor = (fn) => async (who) => {
    const a = await actorFor(who);
    if (!a) throw new Error("no actor");
    return fn(a);
  };
  const GUARDS = {
    "server/next/auth.ts:requireStaff": { run: () => auth.requireStaff(), pass: ["staff"] },
    "server/next/auth.ts:requireClient": { run: () => auth.requireClient(), pass: ["client"] },
    "server/next/auth.ts:requireCustomer": { run: () => auth.requireCustomer(), pass: ["customer", "verifiedCustomer"], customerGuard: true },
    "portal/server.ts:requirePortal": { run: () => portal.requirePortal(), pass: ["client"] },
    "server/crm.ts:assertStaff": { run: asActor((a) => crm.assertStaff(a, "crm.read")), pass: ["staff"] },
    "server/commercial/decisions.ts:assertCanRead": { run: asActor((a) => decisions.assertCanRead(a)), pass: ["staff"] },
    "server/customers.ts:assertCustomer": { run: asActor((a) => customers.assertCustomer(a)), pass: ["customer", "verifiedCustomer"], customerGuard: true },
    "server/customers.ts:assertVerified": { run: asActor((a) => customers.assertVerified(a)), pass: ["verifiedCustomer"], customerGuard: true },
  };
  // Variants the walk also covers.
  const VARIANTS = {
    "requireStaff(capability)": { run: () => auth.requireStaff("crm.read"), pass: ["staff"] },
    "requireCustomer({ verified })": { run: () => auth.requireCustomer({ verified: true }), pass: ["verifiedCustomer"], customerGuard: true },
  };

  assert.deepEqual(discover(), Object.keys(GUARDS).sort(), "every exported require*/assert* guard is in this walk");

  for (const [name, g] of [...Object.entries(GUARDS), ...Object.entries(VARIANTS)]) {
    for (const who of Object.keys(sessions)) {
      request.cookies.clear();
      if (sessions[who]) request.cookies.set("asx_session", sessions[who]);
      let passed = false;
      let refusal = null;
      try {
        const r = await g.run(who);
        passed = true;
        if (r && typeof r === "object" && "kind" in r && who !== "signedOut") assert.notEqual(r.kind, "system");
      } catch (e) {
        refusal = e;
      }
      const want = g.pass.includes(who);
      assert.equal(passed, want, `${name} for ${who}: ${want ? "should pass" : "should refuse"}${refusal ? ` (${refusal.message})` : ""}`);
      if (!passed && name.includes("require")) assert.ok(refusal instanceof Redirect || refusal?.name === "Forbidden" || /Forbidden/.test(refusal?.constructor?.name ?? ""), `${name} refuses ${who} by redirect or Forbidden, not by crashing: ${refusal?.stack}`);
    }
  }
  // Where the customer guards send people.
  request.cookies.clear();
  request.cookies.set("asx_session", sessions.staff);
  await assert.rejects(auth.requireCustomer(), (e) => e instanceof Redirect && e.to === "/account/sign-in");
  request.cookies.set("asx_session", sessions.customer);
  await assert.rejects(auth.requireCustomer({ verified: true }), (e) => e instanceof Redirect && e.to === "/account?verify=required");
  await assert.rejects(auth.requireStaff(), (e) => e instanceof Redirect && e.to === "/workspace/login");
  await assert.rejects(auth.requireClient(), (e) => e instanceof Redirect && e.to === "/portal/access");

  // A customer is never resolved as a client, even if its organisation were marked as a client.
  await db.run("UPDATE companies SET status = 'client' WHERE id = (SELECT company_id FROM memberships WHERE user_id = ?)", [buyer.id]);
  assert.equal((await actorFor("customer")).kind, "customer");
  request.cookies.set("asx_session", sessions.customer);
  await assert.rejects(auth.requireClient(), Redirect);
  await assert.rejects(portal.requirePortal(), Redirect);
  // Without its self-serve organisation a customer session grants nothing.
  await db.run("DELETE FROM memberships WHERE user_id = ?", [buyer.id]);
  assert.equal(await actorFor("customer"), null);

  if (prevPortal === undefined) delete process.env.PORTAL_DATA;
  else process.env.PORTAL_DATA = prevPortal;
  request.cookies.clear();
};
