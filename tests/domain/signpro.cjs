/* SignPro adapter (Phase X), against a local fake SignPro server on 127.0.0.1 that
   implements the slice of SignPro's public API the adapter uses: Bearer key auth,
   idempotency on create/party/send, readiness blockers, return-once signer access,
   signing runs, and SignPro-Signature webhooks. No live SignPro deployment is called.
   Fictional companies only. */
const http = require("http");
const crypto = require("crypto");
const assert = require("assert/strict");
const S = (m) => require(`${process.env.DOMAIN_BUILD}/server/${m}`);

const ENV_KEYS = ["SIGNPRO_API_URL", "SIGNPRO_API_KEY", "SIGNPRO_WEBHOOK_SECRET"];

function fakeSignPro() {
  const state = { requests: [], agreements: new Map(), idem: new Map(), notReadyOnce: true, seq: 0, key: null };
  const nid = (p) => `${p}_${++state.seq}`;
  const send = (res, status, body) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  const err = (res, status, code, message) => send(res, status, { error: { code, message, request_id: nid("req") } });
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks);
      const path = req.url;
      state.requests.push({ method: req.method, path, headers: req.headers, raw });
      if (req.headers.authorization !== `Bearer ${state.key}`) return err(res, 401, "invalid_credential", "Unknown key.");
      const idem = req.headers["idempotency-key"];
      const replay = (k, make) => {
        if (k && state.idem.has(k)) return state.idem.get(k);
        const out = make();
        if (k && out.status < 300) state.idem.set(k, out);
        return out;
      };
      let m;
      if (req.method === "POST" && path === "/api/v1/agreements") {
        const out = replay(`create:${idem}`, () => {
          const text = raw.toString("latin1");
          if (!/Content-Disposition: form-data; name="file"; filename="[^"]+\.pdf"/.test(text) || !text.includes("%PDF-1.4")) return { status: 422, body: { error: { code: "invalid_document", message: "PDF required" } } };
          const title = text.match(/name="title"\r\n\r\n([^\r]*)/)?.[1];
          const metadata = JSON.parse(text.match(/name="metadata"\r\n\r\n([^\r]*)/)?.[1] ?? "{}");
          const a = { object: "agreement", id: nid("spagr"), status: "draft", title, executed_at: null, metadata, parties: [], run: null };
          state.agreements.set(a.id, a);
          return { status: 201, body: { object: "agreement", id: a.id, status: a.status, executed_at: null, metadata } };
        });
        return send(res, out.status, out.body);
      }
      if ((m = path.match(/^\/api\/v1\/agreements\/([^/]+)\/parties$/))) {
        const a = state.agreements.get(m[1]);
        if (!a) return err(res, 404, "not_found", "No agreement.");
        if (req.method === "GET") return send(res, 200, { object: "list", data: a.parties, has_more: false, next_cursor: null });
        const out = replay(`party:${idem}`, () => {
          const b = JSON.parse(raw.toString());
          if (a.parties.some((p) => p.email === b.email)) return { status: 409, body: { error: { code: "party_exists", message: "Already on the agreement." } } };
          const p = { object: "party", id: nid("sppty"), name: b.name, email: b.email, role: b.role ?? "signer", status: "pending" };
          a.parties.push(p);
          return { status: 201, body: p };
        });
        return send(res, out.status, out.body);
      }
      if ((m = path.match(/^\/api\/v1\/agreements\/([^/]+)\/readiness$/))) {
        const a = state.agreements.get(m[1]);
        if (state.notReadyOnce) {
          state.notReadyOnce = false;
          return send(res, 200, { object: "readiness", ready: false, blockers: [{ code: "analysis_incomplete", message: "Processing is still running." }] });
        }
        return send(res, 200, { object: "readiness", ready: a.parties.length > 0, blockers: a.parties.length ? [] : [{ code: "no_signer", message: "Add at least one signer." }] });
      }
      if ((m = path.match(/^\/api\/v1\/agreements\/([^/]+)\/send$/))) {
        const a = state.agreements.get(m[1]);
        const out = replay(`send:${idem}`, () => {
          const b = JSON.parse(raw.toString());
          a.status = "awaiting_signatures";
          a.run = { object: "signing_run", id: nid("sprun"), status: "active", mode: b.mode, completed_at: null, steps: [{ participants: a.parties.map((p) => ({ object: "signing_participant", party_id: p.id, name: p.name, email: p.email, action: "sign", status: "ready", acted_at: null })) }], executed_document: null };
          return { status: 201, body: a.run };
        });
        return send(res, out.status, out.body);
      }
      if ((m = path.match(/^\/api\/v1\/agreements\/([^/]+)\/parties\/([^/]+)\/access$/))) {
        const a = state.agreements.get(m[1]);
        if (idem) return err(res, 400, "unexpected_idempotency", "Access issuance takes no Idempotency-Key.");
        if (req.method === "DELETE") {
          a.revoked = (a.revoked ?? 0) + 1;
          return send(res, 200, { object: "signer_access_revoked", agreement_id: a.id, party_id: m[2] });
        }
        a.links = (a.links ?? 0) + 1;
        return send(res, 201, { object: "signer_access", party_id: m[2], url: `https://signpro.test/execute/${crypto.randomBytes(16).toString("hex")}`, expires_at: new Date(Date.now() + 14 * 864e5).toISOString(), delivery: { object: "delivery", attempted: false, channel_available: false } });
      }
      if ((m = path.match(/^\/api\/v1\/agreements\/([^/]+)\/signing-run$/))) {
        const a = state.agreements.get(m[1]);
        return a?.run ? send(res, 200, a.run) : err(res, 404, "no_run", "Not sent.");
      }
      return err(res, 404, "not_found", `No route ${req.method} ${path}`);
    });
  });
  /** Simulate the person signing on SignPro's page. */
  state.sign = (spId) => {
    const a = state.agreements.get(spId);
    for (const p of a.run.steps[0].participants) Object.assign(p, { status: "completed", acted_at: "2027-03-04T10:00:00.000Z" });
    a.run.status = "completed";
    a.run.completed_at = "2027-03-04T10:00:05.000Z";
    a.run.executed_document = { object: "executed_document", status: "ready", checksum: "ab".repeat(32) };
    a.status = "executed";
  };
  return { server, state };
}

module.exports = async function run(url) {
  const saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
  const { server, state } = fakeSignPro();
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    for (const k of ENV_KEYS) delete process.env[k];
    await body(url, server.address().port, state);
  } finally {
    await new Promise((r) => server.close(r));
    for (const k of ENV_KEYS) saved[k] === undefined ? delete process.env[k] : (process.env[k] = saved[k]);
  }
};

async function body(url, port, fake) {
  process.env.DATABASE_URL = url;
  globalThis.__asxDb = undefined;
  const { getDb } = S("db/index");
  const db = await getDb();
  const users = S("auth/users");
  const crm = S("crm");
  const agreements = S("agreements");
  const sp = S("signatures/signpro");
  const wh = S("webhooks");
  const { drainAll } = S("handlers");
  const tag = Math.random().toString(36).slice(2, 7);

  const founderId = await users.createUser(db, { email: `founder-${tag}@test.invalid`, name: "Sign Founder", kind: "staff", staffRole: "founder", password: "correct horse battery" });
  const founder = { kind: "staff", id: founderId, name: "Sign Founder", email: "", role: "founder" };
  const sales = { kind: "staff", id: founderId, name: "Sign Sales", email: "", role: "sales" };

  const opp = async (name, isTest) => {
    const r = await crm.ingestInquiry(db, { building: `Fictional ${name}`, needs: ["website"], size: "1-10", scope: "10-25", timeline: "1-3", name: "Pat Test", email: `pat-${tag}-${name}@signpro-test.invalid`, company: `Fictional ${name} ${tag}`, role: "Owner", website: "", details: { stack: [], stackOther: "", challenges: "", outcomes: "", notes: "" }, context: null, attribution: {} }, { isTest: true });
    if (!isTest) {
      const o = await db.get("SELECT company_id FROM opportunities WHERE id = ?", [r.opportunityId]);
      await db.run("UPDATE companies SET is_test = 0 WHERE id = ?", [o.company_id]);
      await db.run("UPDATE opportunities SET is_test = 0 WHERE id = ?", [r.opportunityId]);
    }
    return r.opportunityId;
  };

  /* ---- The document ---- */
  const pdf = sp.renderAgreementPdf("NDA — Fictional (test)", "1. Line one “quoted”.\n" + "x".repeat(300) + "\n(parentheses) and \\ backslash");
  const text = Buffer.from(pdf).toString("latin1");
  assert.ok(text.startsWith("%PDF-1.4"), "a PDF");
  const xref = Number(text.match(/startxref\n(\d+)\n%%EOF/)[1]);
  assert.equal(text.slice(xref, xref + 4), "xref", "startxref points at the xref table");
  const offsets = [...text.matchAll(/(\d{10}) 00000 n /g)].map((m) => Number(m[1]));
  assert.ok(offsets.length >= 5, "catalog, pages, font, a page and its content");
  offsets.forEach((off, i) => assert.equal(text.slice(off, off + `${i + 1} 0 obj`.length), `${i + 1} 0 obj`, `object ${i + 1} offset`));
  assert.ok(!/[^\x00-\xff]/.test(text) && !text.includes("“"), "WinAnsi only");
  assert.deepEqual(Buffer.from(sp.renderAgreementPdf("A", "B")), Buffer.from(sp.renderAgreementPdf("A", "B")), "deterministic: same text, same bytes");

  /* ---- Disabled unless configured ---- */
  const realOpp = await opp("Real", false);
  const agrReal = await agreements.prepareAgreement(db, sales, realOpp, "nda");
  assert.equal(agreements.providerStatus("signpro").ok, false);
  assert.match(agreements.providerStatus("signpro").reason, /SIGNPRO_API_URL/);
  await assert.rejects(agreements.sendForSignature(db, sales, agrReal, "signpro", { name: "Pat Test", email: "pat@signpro-test.invalid" }), /not configured/);
  assert.equal(fake.requests.length, 0, "nothing leaves this system without configuration");

  process.env.SIGNPRO_API_URL = `http://127.0.0.1:${port}`;
  process.env.SIGNPRO_API_KEY = `sk_test_${tag}fakekey00`;
  fake.key = process.env.SIGNPRO_API_KEY;
  assert.equal(sp.signproConfig().mode, "test");
  assert.match(agreements.providerStatus("signpro").reason, /SIGNPRO_WEBHOOK_SECRET/, "no webhook secret: refused, signatures could not be verified");
  const secret = `whsec_${tag}_signpro`;
  process.env.SIGNPRO_WEBHOOK_SECRET = secret;
  assert.equal(agreements.providerStatus("signpro").ok, true);
  assert.match(agreements.providerStatus("signpro").reason, /sandbox/);
  process.env.SIGNPRO_API_URL = "http://signpro.example.invalid";
  assert.equal(sp.signproConfig().ok, false, "plain http refused except loopback");
  process.env.SIGNPRO_API_URL = `http://127.0.0.1:${port}/`;
  process.env.SIGNPRO_API_KEY = "not-a-key";
  assert.equal(sp.signproConfig().ok, false, "key shape checked");
  process.env.SIGNPRO_API_KEY = fake.key;

  /* ---- Send: create → party → readiness → send → access, resumable ---- */
  const testOpp = await opp("Sandbox", true);
  const agrTest = await agreements.prepareAgreement(db, sales, testOpp, "nda");
  const signer = { name: "Pat Test", email: `pat-${tag}@signpro-test.invalid` };
  await assert.rejects(agreements.sendForSignature(db, sales, agrTest, "signpro", signer), /not ready to send yet \(Processing is still running\.\)/);
  let row = await db.get("SELECT * FROM agreements WHERE id = ?", [agrTest]);
  assert.equal(row.status, "draft", "not out for signature until SignPro opened the run");
  assert.ok(row.provider_ref, "SignPro's id kept so a retry resumes");
  const sent = await agreements.sendForSignature(db, sales, agrTest, "signpro", signer);
  assert.match(sent.signingUrl, /^https:\/\/signpro\.test\/execute\//, "the signer's link, returned once");
  assert.equal(fake.agreements.size, 1, "the retry created no second agreement");
  assert.equal([...fake.agreements.values()][0].parties.length, 1, "nor a second party");
  const posts = fake.requests.filter((r) => r.method === "POST");
  const create = posts.filter((r) => r.path === "/api/v1/agreements");
  assert.equal(create.length, 1, "created once; the stored id was used on retry");
  assert.equal(create[0].headers["idempotency-key"], `${agrTest}:create`);
  assert.match(create[0].headers["content-type"], /^multipart\/form-data; boundary=/);
  assert.equal(posts.find((r) => r.path.endsWith("/parties")).headers["idempotency-key"], `${agrTest}:party:${signer.email}`);
  assert.equal(posts.find((r) => r.path.endsWith("/send")).headers["idempotency-key"], `${agrTest}:send`);
  assert.deepEqual(JSON.parse(posts.find((r) => r.path.endsWith("/send")).raw.toString()), { mode: "parallel", placement: "record_page" });
  assert.equal(posts.find((r) => r.path.endsWith("/access")).headers["idempotency-key"], undefined, "access issuance carries no idempotency key");
  assert.ok(fake.requests.every((r) => r.headers.authorization === `Bearer ${fake.key}`));
  assert.ok(!fake.requests.some((r) => /signature|approve|sign$/.test(r.path)), "no request ever asks SignPro to sign");
  row = await db.get("SELECT * FROM agreements WHERE id = ?", [agrTest]);
  assert.equal(row.status, "out_for_signature");
  assert.equal(row.provider, "signpro");
  assert.ok(JSON.parse(row.signers)[0].partyId);
  const leaked = await db.get("SELECT COUNT(*) AS n FROM activities WHERE summary LIKE ? OR detail LIKE ?", ["%signpro.test/execute%", "%signpro.test/execute%"]);
  assert.equal(Number(leaked.n), 0, "the signing link is never stored");
  assert.equal((await db.get("SELECT COUNT(*) AS n FROM agreements WHERE signers LIKE ? OR evidence LIKE ?", ["%execute/%", "%execute/%"])).n == 0, true);

  const again = await agreements.reissueSignProLink(db, founder, agrTest);
  assert.notEqual(again.signingUrl, sent.signingUrl, "re-issue mints a new link");

  /* ---- Execution needs SignPro's verified evidence ---- */
  await assert.rejects(agreements.recordExecution(db, founder, agrTest, { signedBy: "Typed", signedAt: new Date().toISOString(), method: "manual", reference: "x" }), /not reported this agreement as signed/, "typed evidence is not accepted for a SignPro agreement");

  /* ---- Webhooks ---- */
  const spId = row.provider_ref;
  const evt = (type, extra = {}) => ({ object: "event", id: `evt_${type}_${tag}_${Math.random().toString(36).slice(2, 6)}`, type, schema_version: "2026-09-01", livemode: false, object_type: "agreement", object_id: spId, agreement_id: spId, actor: { type: "party", id: null, label: "Pat Test" }, data: { agreement: { id: spId, status: "executed" } }, request_id: null, created_at: "2027-03-04T10:00:06.000Z", ...extra });
  const deliver = async (e, sig) => {
    const raw = JSON.stringify(e);
    return agreements.receiveSignProWebhook(db, raw, sig === undefined ? wh.signStripe(raw, secret) : sig);
  };
  assert.equal((await deliver(evt("agreement.executed"), "t=1,v1=" + "0".repeat(64))).status, 400, "bad signature refused");
  assert.equal((await agreements.receiveSignProWebhook(db, "{}", "t=1,v1=" + "0".repeat(64), { secret: "" })).status, 503, "no secret: refused");
  const staleRaw = JSON.stringify(evt("agreement.executed"));
  assert.equal((await agreements.receiveSignProWebhook(db, staleRaw, wh.signStripe(staleRaw, secret, Math.floor(Date.now() / 1000) - 3600))).status, 400, "stale delivery refused");
  // SignPro's own signature scheme (sp signPayload equivalent) verifies here.
  const own = JSON.stringify(evt("signer.signed"));
  const t = Math.floor(Date.now() / 1000);
  const header = `t=${t},v1=${crypto.createHmac("sha256", secret).update(`${t}.${own}`).digest("hex")}`;
  assert.equal((await agreements.receiveSignProWebhook(db, own, header)).body.status, "processed");

  // Execution reported before the run completed: 500 so SignPro retries; nothing recorded.
  const early = evt("agreement.executed");
  const r0 = await deliver(early);
  assert.equal(r0.status, 500);
  assert.equal((await db.get("SELECT evidence FROM agreements WHERE id = ?", [agrTest])).evidence, null);
  fake.sign(spId);
  const r1 = await deliver(early);
  assert.equal(r1.status, 200, "the retried delivery is processed");
  assert.equal(r1.body.status, "processed");
  assert.equal((await deliver(early)).body.duplicate, true, "same event id: processed once");
  row = await db.get("SELECT * FROM agreements WHERE id = ?", [agrTest]);
  const ev = JSON.parse(row.evidence);
  assert.equal(ev.method, "signpro");
  assert.equal(ev.livemode, false);
  assert.match(ev.signedBy, /Pat Test/);
  assert.equal(ev.signedAt, "2027-03-04T10:00:00.000Z", "signed at: when the person signed, from SignPro's run");
  assert.match(ev.reference, new RegExp(`SignPro agreement ${spId}, signing run sprun_\\d+, document sha256 (ab){32}`));
  assert.equal(row.status, "out_for_signature", "the webhook records evidence; it does not execute");
  const after = await drainAll(db);
  assert.ok(after.some((r) => r.type === "signature.completed" && r.status === "done"));
  assert.ok(await db.get("SELECT id FROM notifications WHERE title LIKE ?", ["%signed in SignPro%"]), "leadership asked to record execution");

  // Unknown agreement, unhandled type and a live event while the key is sandbox: ignored.
  assert.equal((await deliver(evt("agreement.executed", { agreement_id: "spagr_unknown" }))).body.status, "ignored");
  assert.equal((await deliver(evt("party.added"))).body.status, "ignored");
  assert.match((await deliver(evt("signer.declined", { livemode: true }))).body.detail, /live event while the configured key is test/);

  // Sandbox evidence executes a test agreement (by an authorized person only).
  await assert.rejects(agreements.recordExecution(db, sales, agrTest), /permission/i);
  await agreements.recordExecution(db, founder, agrTest);
  assert.equal((await db.get("SELECT status FROM agreements WHERE id = ?", [agrTest])).status, "executed");

  // …but never a real one.
  const realSigner = { name: "Pat Real", email: `pat-real-${tag}@signpro-test.invalid` };
  fake.notReadyOnce = false;
  await agreements.sendForSignature(db, sales, agrReal, "signpro", realSigner);
  const realRef = (await db.get("SELECT provider_ref FROM agreements WHERE id = ?", [agrReal])).provider_ref;
  fake.sign(realRef);
  await deliver(evt("agreement.executed", { agreement_id: realRef, object_id: realRef }));
  await assert.rejects(agreements.recordExecution(db, founder, agrReal), /sandbox signature cannot execute a real agreement/);

  // Live key + live event: a real agreement can be executed from SignPro's evidence.
  process.env.SIGNPRO_API_KEY = `sk_live_${tag}fakekey00`;
  fake.key = process.env.SIGNPRO_API_KEY;
  await db.run("UPDATE agreements SET evidence = NULL WHERE id = ?", [agrReal]);
  assert.match((await deliver(evt("agreement.executed", { agreement_id: realRef, livemode: false }))).body.detail, /sandbox event while the configured key is live/);
  await deliver(evt("agreement.executed", { agreement_id: realRef, object_id: realRef, livemode: true }));
  await agreements.recordExecution(db, founder, agrReal);
  assert.equal((await db.get("SELECT status FROM agreements WHERE id = ?", [agrReal])).status, "executed");

  // A non-SignPro agreement cannot borrow SignPro evidence.
  const manualOpp = await opp("Manual", false);
  const agrManual = await agreements.prepareAgreement(db, sales, manualOpp, "nda");
  await agreements.sendForSignature(db, sales, agrManual, "manual", realSigner);
  await assert.rejects(agreements.recordExecution(db, founder, agrManual, { signedBy: "x", signedAt: new Date().toISOString(), method: "signpro", reference: "y" }), /only from SignPro's verified webhook/);

  // Voiding a SignPro agreement out for signature revokes the signer's link.
  const voidOpp = await opp("Void", true);
  const agrVoid = await agreements.prepareAgreement(db, sales, voidOpp, "nda");
  await agreements.sendForSignature(db, sales, agrVoid, "signpro", { name: "Pat Void", email: `pat-void-${tag}@signpro-test.invalid` });
  const voidRef = (await db.get("SELECT provider_ref FROM agreements WHERE id = ?", [agrVoid])).provider_ref;
  await agreements.voidAgreement(db, founder, agrVoid, "Superseded (fictional)");
  assert.equal(fake.agreements.get(voidRef).revoked, 1, "link revoked at SignPro");
  assert.ok(await db.get("SELECT id FROM activities WHERE kind = 'agreement.void' AND summary LIKE ?", ["%SignPro signing link revoked%"]));

  // SignPro refusing a request is reported, not hidden.
  process.env.SIGNPRO_API_KEY = `sk_live_${tag}wrongkey00`;
  const badOpp = await opp("Refused", true);
  const agrBad = await agreements.prepareAgreement(db, sales, badOpp, "nda");
  await assert.rejects(agreements.sendForSignature(db, sales, agrBad, "signpro", signer), /SignPro did not accept .*Unknown key/);
  assert.ok(await db.get("SELECT id FROM activities WHERE kind = 'agreement.provider_error' AND entity_id = ?", [agrBad]));
}
