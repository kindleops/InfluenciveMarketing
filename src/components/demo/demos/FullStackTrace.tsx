"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { CodeView, type Lang } from "../code";
import { useSimulation, type Step } from "../sim";
import { DemoFrame, Segmented, Status, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./fullstack.module.css";

/*
 * Full-stack development: one click, followed through every layer.
 *
 * A small CRM runs on the left. Creating a customer starts a request trace
 * on the right: the browser validates and paints an optimistic row, the
 * request reaches a Worker at the edge, the session is verified, the body
 * is parsed, the service applies its rules, Postgres commits the customer,
 * an audit entry and an outbox event in one transaction, the response
 * reconciles the screen, and only then (off the request path) the event is
 * published and a signed webhook reaches the billing system.
 *
 * The visitor's own values flow into every payload (sanitised, rendered as
 * text). Whether the run succeeds is decided by the state of the example
 * system, not by chance: an email that already exists hits the unique
 * index and rolls back (409); an expired session stops at the edge (401).
 * Every timing below is fixed per path and the round trip is their sum.
 */

type Plan = "starter" | "growth" | "scale";
type Outcome = "success" | "duplicate" | "expired";
type Values = { name: string; email: string; plan: Plan };
type Tier = "browser" | "network" | "edge" | "data" | "async";
type Customer = Values & { id: string };
type Run = Values & { n: number; outcome: Outcome; id: string; tmp: string; trace: string; ts: number; at: string };

const STEPS: Step[] = [
  { id: "submit", label: "Submit the form", ms: 1700 },
  { id: "optimistic", label: "Optimistic update", ms: 1700 },
  { id: "request", label: "POST /api/customers", ms: 2000 },
  { id: "auth", label: "Verify the session", ms: 1900 },
  { id: "validate", label: "Validate the input", ms: 1700 },
  { id: "service", label: "Apply business rules", ms: 1700 },
  { id: "transaction", label: "Database transaction", ms: 2700 },
  { id: "response", label: "Send the response", ms: 1900 },
  { id: "reconcile", label: "Reconcile the interface", ms: 2100 },
  { id: "event", label: "Publish customer.created", ms: 1900 },
  { id: "webhook", label: "Webhook to billing", ms: 2500 },
];

const HOPS: { tier: Tier; where: string }[] = [
  { tier: "browser", where: "Browser · form" },
  { tier: "browser", where: "Browser · client state" },
  { tier: "network", where: "Browser → edge" },
  { tier: "edge", where: "Worker · session" },
  { tier: "edge", where: "Worker · schema" },
  { tier: "edge", where: "Worker · service" },
  { tier: "data", where: "Postgres · Hyperdrive" },
  { tier: "network", where: "Edge → browser" },
  { tier: "browser", where: "Browser · client state" },
  { tier: "async", where: "Outbox → Queue" },
  { tier: "async", where: "Consumer → billing" },
];

/** [start ms, duration ms] per hop, or null when the hop is never reached. */
const TIMING: Record<Outcome, ([number, number] | null)[]> = {
  success: [[0, 2], [2, 2], [4, 21], [25, 3], [28, 1], [29, 2], [31, 24], [55, 19], [74, 3], [55, 6], [64, 125]],
  duplicate: [[0, 2], [2, 2], [4, 21], [25, 3], [28, 1], [29, 2], [31, 9], [40, 19], [59, 2], null, null],
  expired: [[0, 2], [2, 2], [4, 21], [25, 2], null, null, null, [27, 19], [46, 2], null, null],
};
const AXIS = 200;
const SYNC = 9; // hops 0–8 are the round trip; 9–10 run after commit

const durs = (o: Outcome) => TIMING[o].slice(0, SYNC).filter((t): t is [number, number] => !!t).map((t) => t[1]);
const roundTrip = (o: Outcome) => durs(o).reduce((a, b) => a + b, 0);
const serverMs = (o: Outcome) => TIMING[o].slice(3, 7).reduce((a, t) => a + (t ? t[1] : 0), 0);

const LAYERS: { label: string; tier: Tier; steps: number[] }[] = [
  { label: "Interface", tier: "browser", steps: [0, 8] },
  { label: "App state", tier: "browser", steps: [1, 8] },
  { label: "API", tier: "edge", steps: [2, 7] },
  { label: "Auth", tier: "edge", steps: [3] },
  { label: "App logic", tier: "edge", steps: [4, 5] },
  { label: "Database", tier: "data", steps: [6] },
  { label: "Events", tier: "async", steps: [9] },
  { label: "Integrations", tier: "async", steps: [10] },
];
const FAILS_AT: Record<Outcome, number> = { success: -1, duplicate: 6, expired: 3 };

const SCENARIOS: { id: Outcome; label: string }[] = [
  { id: "success", label: "New customer" },
  { id: "duplicate", label: "Duplicate email" },
  { id: "expired", label: "Session expired" },
];
const PLANS: { id: Plan; label: string }[] = [
  { id: "starter", label: "Starter" },
  { id: "growth", label: "Growth" },
  { id: "scale", label: "Scale" },
];

const SEED: Customer[] = [
  { id: "cus_01JF7Y3B2K", name: "Kestrel Yard Services", email: "finance@kestrelyard.example.com", plan: "scale" },
  { id: "cus_01JF6T9W4N", name: "Lumen Dental Group", email: "admin@lumendental.example.com", plan: "starter" },
  { id: "cus_01JF5R1C8D", name: "Brightwater Co-op", email: "hello@brightwater.example.com", plan: "growth" },
];
const EXAMPLES: Values[] = [
  { name: "Harbor Test Logistics", email: "accounts@harbortest.example.com", plan: "growth" },
  { name: "Cinder Lane Bakery", email: "orders@cinderlane.example.com", plan: "starter" },
  { name: "Fieldstone Clinics", email: "it@fieldstone.example.com", plan: "scale" },
  { name: "Quarry Hill Studio", email: "studio@quarryhill.example.com", plan: "growth" },
];
const EMPTY: Values = { name: "", email: "", plan: "growth" };
const T0 = 1796982067; // 2026-12-11T09:41:07Z, the example clock
const ORG = "org_4KD7Q2";
const USER = "usr_7Q2M1C";

/* ---- Deterministic ids and sanitising ------------------------------------ */

function fnv(str: string, seed = 0x811c9dc5) {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
const B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const b32 = (n: number, len: number) => Array.from({ length: len }, (_, i) => B32[(n >>> (i * 5)) & 31]).join("");
const hex = (n: number) => n.toString(16).padStart(8, "0");

const clean = (v: string) => v.replace(/[\u0000-\u001f\u007f]/g, "");
function sanitise(v: Values): Values {
  return {
    name: clean(v.name).replace(/\s+/g, " ").trim().slice(0, 60),
    email: clean(v.email).replace(/\s+/g, "").toLowerCase().slice(0, 80),
    plan: PLANS.some((p) => p.id === v.plan) ? v.plan : "growth",
  };
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function check(v: Values) {
  const e: Partial<Record<"name" | "email", string>> = {};
  if (v.name.length < 2) e.name = "Enter a company name (2 to 60 characters).";
  if (!EMAIL_RE.test(v.email)) e.email = "Enter a valid email address.";
  return e;
}

function makeRun(n: number, v: Values, outcome: Outcome): Run {
  const key = `${n}|${v.name}|${v.email}|${v.plan}`;
  const ts = T0 + n * 97;
  return {
    ...v,
    n,
    outcome,
    id: `cus_01JF${b32(fnv(key), 6)}`,
    tmp: `tmp_${n + 1}`,
    trace: hex(fnv(key, 7)) + hex(fnv(key, 11)) + hex(fnv(key, 13)) + hex(fnv(key, 17)),
    ts,
    at: new Date(ts * 1000 + 52).toISOString(),
  };
}
const EXAMPLE_RUN = makeRun(0, { name: "Northgate Facilities", email: "ops@northgate.example.com", plan: "growth" }, "success");

/* ---- What each hop carries, built from the run ---------------------------- */

const J = (o: unknown) => JSON.stringify(o);
const J2 = (o: unknown) => JSON.stringify(o, null, 2);
const sq = (v: string) => `'${v.replace(/'/g, "''")}'`;

type HopView = { lang: Lang; code: string; note: string; tone: Tone; status: string };
const SKIP = (why: string): HopView => ({ lang: "ts", code: `// not reached\n// ${why}`, note: `Not reached: ${why}`, tone: "idle", status: "Skipped" });

function hopView(i: number, r: Run): HopView {
  const o = r.outcome;
  const body = { name: r.name, email: r.email, plan: r.plan };
  const ms = TIMING[o][i]?.[1] ?? 0;
  const created = { id: r.id, ...body, createdAt: r.at };
  switch (i) {
    case 0:
      return {
        lang: "ts",
        code: `// CustomerForm.tsx · onSubmit\nconst input = CustomerInput.parse({\n  name: ${J(r.name)},\n  email: ${J(r.email)},\n  plan: ${J(r.plan)},\n}); // the same schema the API uses\ncreateCustomer.mutate(input);`,
        note: "The form is checked in the browser with the schema the server also uses, so an obvious mistake never leaves the page.",
        tone: "ok",
        status: `${ms} ms`,
      };
    case 1:
      return {
        lang: "ts",
        code: `// useCustomers.ts · onMutate\nconst tmp = { id: "${r.tmp}", ...input, status: "saving" };\nqueryClient.setQueryData(["customers"], (rows) => [tmp, ...rows]);\nreturn { tmp }; // kept to reconcile or roll back`,
        note: "The row appears in the list at once, marked as saving. Nothing is confirmed yet; the client keeps the temporary id to undo it if the server says no.",
        tone: "ok",
        status: `${ms} ms`,
      };
    case 2:
      return {
        lang: "http",
        code: `POST /api/customers HTTP/2\nhost: crm.example.com\ncontent-type: application/json\ncookie: __session=eyJhbGciOiJFZERTQSJ9… (redacted)\nidempotency-key: ${hex(fnv(r.id, 3))}\ntraceparent: 00-${r.trace}-${hex(fnv(r.trace, 5))}${hex(fnv(r.trace, 9))}-01\n\n${J2(body)}`,
        note: "One HTTPS request to the nearest edge location. The idempotency key makes a double click safe; the trace header ties every hop in this list together.",
        tone: "ok",
        status: `${ms} ms`,
      };
    case 3:
      return o === "expired"
        ? {
            lang: "ts",
            code: `// worker/middleware/session.ts\nconst claims = await verifyJwt(cookie, env.SESSION_PUBLIC_KEY);\n// signature ok · exp ${r.ts - 600} < now ${r.ts}\nthrow new HttpError(401, "Session expired");`,
            note: "The token is genuine but expired. The Worker stops here: no validation, no database connection, no event.",
            tone: "err",
            status: "401",
          }
        : {
            lang: "ts",
            code: `// worker/middleware/session.ts\nconst claims = await verifyJwt(cookie, env.SESSION_PUBLIC_KEY);\n// { sub: "${USER}", org: "${ORG}", role: "sales",\n//   exp: ${r.ts + 1800} }  signature ok · 30 min left\nctx.session = claims;`,
            note: "The session cookie is a signed token verified at the edge with a public key: no round trip to a session store.",
            tone: "ok",
            status: `${ms} ms`,
          };
    case 4:
      if (o === "expired") return SKIP("the request was rejected at authentication (401).");
      return {
        lang: "ts",
        code: `const CustomerInput = z.object({\n  name: z.string().trim().min(2).max(60),\n  email: z.string().trim().toLowerCase().email().max(80),\n  plan: z.enum(["starter", "growth", "scale"]),\n});\nconst input = CustomerInput.parse(await req.json());\n// ok → ${J(body)}`,
        note: "The server never trusts the browser's check. It parses the body again against the same schema before anything else runs.",
        tone: "ok",
        status: `${ms} ms`,
      };
    case 5:
      if (o === "expired") return SKIP("the request was rejected at authentication (401).");
      return {
        lang: "ts",
        code: `// services/customers.ts\nconst customer = {\n  id: newId("cus"),       // "${r.id}"\n  orgId: session.org,     // "${ORG}", from the token\n  ownerId: session.sub,   // "${USER}"\n  ...input,\n};\nreturn repo.create(customer, { actor: session.sub });`,
        note: "Business rules live in one service layer. The tenant and owner come from the verified session, never from the request body.",
        tone: "ok",
        status: `${ms} ms`,
      };
    case 6:
      if (o === "expired") return SKIP("no database connection is opened for an unauthenticated request.");
      if (o === "duplicate")
        return {
          lang: "sql",
          code: `BEGIN;\nINSERT INTO customers (id, org_id, owner_id, name, email, plan)\n  VALUES ($1, $2, $3, $4, $5, $6);\n-- ERROR 23505 unique_violation: customers_org_email_key\n-- Key (org_id, email)=(${ORG}, ${r.email}) already exists.\nROLLBACK; -- ${ms} ms · no audit row, no outbox row`,
          note: "The unique index on (org_id, email) rejects the row and the transaction rolls back, so no audit entry or event exists for a customer that was never created.",
          tone: "err",
          status: "Rolled back",
        };
      return {
        lang: "sql",
        code: `BEGIN;\nINSERT INTO customers (id, org_id, owner_id, name, email, plan)\n  VALUES ($1, $2, $3, $4, $5, $6);\nINSERT INTO audit_log (actor_id, action, entity_id)\n  VALUES ($3, 'customer.create', $1);\nINSERT INTO outbox (topic, payload)\n  VALUES ('customer.created', $7);\nCOMMIT; -- ${ms} ms\n-- $1 = '${r.id}'  $4 = ${sq(r.name)}\n-- $5 = ${sq(r.email)}  $6 = '${r.plan}'`,
        note: "Three writes in one transaction: the customer, the audit entry and the outbox event commit together or not at all. Values travel as parameters, never as SQL text.",
        tone: "ok",
        status: "Committed",
      };
    case 7: {
      const st = `server-timing: ${TIMING[o].slice(3, 7).map((t, k) => (t ? `${["auth", "validate", "service", "db"][k]};dur=${t[1]}` : "")).filter(Boolean).join(", ")}`;
      if (o === "success")
        return {
          lang: "http",
          code: `HTTP/2 201 Created\ncontent-type: application/json\nlocation: /api/customers/${r.id}\n${st}\n\n${J2(created)}`,
          note: `The Worker answers ${serverMs(o)} ms after the request arrived. The server-timing header carries the breakdown back to the browser.`,
          tone: "ok",
          status: "201",
        };
      if (o === "duplicate")
        return {
          lang: "http",
          code: `HTTP/2 409 Conflict\ncontent-type: application/problem+json\n${st}\n\n${J2({ type: "https://crm.example.com/problems/duplicate-email", title: "Email already in use", status: 409, errors: { email: ["A customer with this email already exists."] } })}`,
          note: "A machine-readable problem response names the field, so the interface can put the message exactly where it belongs.",
          tone: "warn",
          status: "409",
        };
      return {
        lang: "http",
        code: `HTTP/2 401 Unauthorized\ncontent-type: application/problem+json\n${st}\n\n${J2({ title: "Session expired", status: 401 })}`,
        note: "A 401 with nothing else: the server did no work for a request it could not attribute to a person.",
        tone: "err",
        status: "401",
      };
    }
    case 8:
      if (o === "success")
        return {
          lang: "ts",
          code: `// useCustomers.ts · onSuccess\nqueryClient.setQueryData(["customers"], (rows) =>\n  rows.map((r) => (r.id === "${r.tmp}" ? created : r)),\n); // ${r.tmp} → ${r.id}\nform.reset();`,
          note: `The temporary row is replaced by the server's record. The screen changed after 4 ms and was confirmed after ${roundTrip(o)} ms.`,
          tone: "ok",
          status: "Synced",
        };
      return {
        lang: "ts",
        code: `// useCustomers.ts · onError (${o === "duplicate" ? 409 : 401})\nqueryClient.setQueryData(["customers"], (rows) =>\n  rows.filter((r) => r.id !== "${r.tmp}"),\n);\n${o === "duplicate" ? `form.setError("email", { message: problem.errors.email[0] });` : `auth.promptSignIn({ keepDraft: true }); // entries stay in the form`}`,
        note: o === "duplicate" ? "The optimistic row is removed and the form explains why, next to the email field, with the entries kept." : "The optimistic row is removed and the person is asked to sign in again. Nothing they typed is lost.",
        tone: "warn",
        status: o === "duplicate" ? "Field error" : "Sign-in prompt",
      };
    case 9:
      if (o !== "success") return SKIP("nothing was committed, so there is no event to publish.");
      return {
        lang: "ts",
        code: `// after COMMIT, off the request path\nctx.waitUntil(relayOutbox());\nawait env.EVENTS.send({\n  id: "evt_${b32(fnv(r.id, 21), 10)}",\n  type: "customer.created",\n  occurredAt: "${r.at}",\n  data: { id: "${r.id}", orgId: "${ORG}", plan: "${r.plan}" },\n});\nawait db.outbox.markPublished(${4200 + r.n});`,
        note: "The outbox row is published to a queue after the commit, in parallel with the response. If the Worker stopped here, the next relay run would publish it.",
        tone: "ok",
        status: `${ms} ms`,
      };
    default:
      if (o !== "success") return SKIP("no event was published, so no webhook is sent.");
      return {
        lang: "http",
        code: `POST /hooks/crm HTTP/2\nhost: billing.example.com\ncontent-type: application/json\nx-signature: t=${r.ts},v1=${hex(fnv(r.id, 31))}${hex(fnv(r.id, 37))}\n\n${J({ type: "customer.created", data: { id: r.id, email: r.email, plan: r.plan } })}\n\nHTTP/2 200 OK · ${ms} ms · attempt 1 of 5`,
        note: "The billing system receives a signed copy and opens a subscription. It completes after the screen has already updated, so a slow receiver never slows the person using the app.",
        tone: "ok",
        status: "200",
      };
  }
}

/* ---- Component ------------------------------------------------------------ */

export default function FullStackTrace() {
  const sim = useSimulation(STEPS);
  const [run, setRun] = useState<Run>(EXAMPLE_RUN);
  const [history, setHistory] = useState<Customer[]>([]);
  const [draft, setDraft] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<"name" | "email", string>>>({});
  const [expired, setExpired] = useState(false);

  const i = sim.index;
  const p = sim.progress;
  const o = run.outcome;
  const timing = TIMING[o];
  const reached = (k: number) => k < i || (k === i && (p > 0 || !sim.playing));
  const inflight = i <= 7;
  const failsAt = FAILS_AT[o];

  const known = [...(o === "success" ? [run] : []), ...history, ...SEED];
  const collides = (email: string) => known.some((c) => c.email === email);
  const nextExample = () => EXAMPLES.find((e) => !collides(e.email)) ?? { ...EXAMPLES[0], email: `team${run.n + 1}@harbortest.example.com` };

  function start(v: Values, outcome: Outcome) {
    if (o === "success") setHistory((h) => [{ id: run.id, name: run.name, email: run.email, plan: run.plan }, ...h]);
    setRun(makeRun(run.n + 1, v, outcome));
    setDraft(v);
    setErrors({});
    sim.replay();
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const v = sanitise(formValues);
    const errs = check(v);
    setDraft(v);
    if (errs.name || errs.email) return setErrors(errs);
    start(v, expired ? "expired" : collides(v.email) ? "duplicate" : "success");
  }

  function pick(sc: Outcome) {
    const v = sanitise(formValues);
    const ok = !check(v).name && !check(v).email;
    if (sc === "duplicate") {
      setExpired(false);
      const taken = known[0];
      return start({ name: v.name.length >= 2 ? v.name : taken.name, email: taken.email, plan: v.plan }, "duplicate");
    }
    if (sc === "expired") {
      setExpired(true);
      return start(ok ? v : nextExample(), "expired");
    }
    setExpired(false);
    start(ok && !collides(v.email) ? v : nextExample(), "success");
  }

  // The app's state at this point in the trace.
  // After a confirmed create the form resets; until the visitor types again it shows empty.
  const reset = o === "success" && run.n > 0 && !inflight && draft.name === run.name && draft.email === run.email;
  const formValues = reset ? { ...EMPTY, plan: run.plan } : draft;
  const busy = inflight && sim.playing && run.n > 0;
  const emailError = !inflight && o === "duplicate" && draft.email === run.email ? "A customer with this email already exists." : errors.email;
  const signIn = !inflight && o === "expired" && expired;
  const rowState = i < 1 ? null : i < 8 ? "saving" : o === "success" ? "synced" : i === 8 ? "rollback" : null;
  const rows: (Customer & { state?: string })[] = [...(rowState ? [{ id: rowState === "synced" ? run.id : run.tmp, name: run.name, email: run.email, plan: run.plan, state: rowState }] : []), ...history, ...SEED];
  const total = roundTrip(o);
  const rtShown = reached(8);

  const outcomeStatus: Record<Outcome, [string, Tone]> = {
    success: [`201 Created · ${total} ms round trip`, "ok"],
    duplicate: [`409 Conflict · rolled back · ${total} ms`, "warn"],
    expired: [`401 · sign-in required · ${total} ms`, "err"],
  };
  const status = sim.playing ? `Hop ${i + 1} of ${STEPS.length} · ${STEPS[i].label}` : sim.done ? outcomeStatus[o][0] : `Paused · hop ${i + 1}`;
  const tone: Tone = sim.playing ? "run" : sim.done ? outcomeStatus[o][1] : "idle";
  const view = hopView(i, run);

  const layerState = (L: (typeof LAYERS)[number]) => {
    if (L.steps.includes(i)) return timing[i] ? (i === failsAt ? "err" : "now") : "skip";
    const hit = L.steps.filter((k) => k < i);
    if (hit.some((k) => k === failsAt)) return "err";
    if (hit.some((k) => timing[k])) return "done";
    return hit.length ? "skip" : "idle";
  };

  return (
    <DemoFrame
      label="Full-stack development demonstration: one action traced through every layer of an application"
      title="crm-app"
      path={["customers", "new"]}
      status={status}
      tone={tone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Scenario</span>
          <Segmented label="Run a scenario" options={SCENARIOS} value={o} onChange={pick} />
          <span className={s.trace}>
            trace <code>{run.trace.slice(0, 8)}</code> · POST /api/customers
          </span>
        </>
      }
    >
      <div className={s.grid}>
        {/* ---- The sample application ---- */}
        <div className={s.appCol}>
          <div className={d.device} data-kind="desktop" role="group" aria-label="Sample CRM application">
            <div className={d.screen}>
              <div className={s.app}>
                <header className={s.appBar}>
                  <span className={s.logo} aria-hidden="true" />
                  <b>CRM</b>
                  <span className={s.appNav}>Customers</span>
                  <span className={s.session} data-off={signIn ? "" : undefined}>
                    {signIn ? "Signed out" : "Dana Reyes · Sales"}
                  </span>
                </header>

                <div className={s.notice} aria-live="polite">
                  {!inflight && o === "success" && run.n > 0 && i >= 8 && (
                    <p data-tone="ok">
                      <span>
                        Customer created · <code>{run.id}</code>
                      </span>
                    </p>
                  )}
                  {!inflight && o === "success" && run.n === 0 && (
                    <p data-tone="ok">
                      <span>Example run complete. Now add your own.</span>
                    </p>
                  )}
                  {!inflight && o === "duplicate" && (
                    <p data-tone="warn">
                      <span>Not saved: nothing was written.</span>
                    </p>
                  )}
                  {signIn && (
                    <p data-tone="err">
                      <span>Session expired.</span>
                      <button type="button" onClick={() => setExpired(false)}>
                        Sign in again
                      </button>
                    </p>
                  )}
                  {!inflight && o === "expired" && !expired && (
                    <p data-tone="ok">
                      <span>Signed in again. Create the customer to retry.</span>
                    </p>
                  )}
                  {inflight && (
                    <p data-tone="run">
                      <span>
                        Saving <b>{run.name}</b>…
                      </span>
                    </p>
                  )}
                </div>

                <form className={s.form} onSubmit={submit} aria-label="New customer" noValidate>
                  <div className={s.formHead}>
                    <h3>New customer</h3>
                    <button
                      type="button"
                      className={s.linkBtn}
                      onClick={() => {
                        setDraft(nextExample());
                        setErrors({});
                      }}
                    >
                      Fill example
                    </button>
                  </div>
                  <label className={s.field}>
                    <span>Company name</span>
                    <input
                      value={formValues.name}
                      maxLength={60}
                      placeholder="e.g. Harbor Test Logistics"
                      aria-invalid={errors.name ? true : undefined}
                      onChange={(e) => {
                        setDraft({ ...formValues, name: e.target.value });
                        setErrors({ ...errors, name: undefined });
                      }}
                    />
                    <small>{errors.name}</small>
                  </label>
                  <label className={s.field}>
                    <span>Email</span>
                    <input
                      type="email"
                      value={formValues.email}
                      maxLength={80}
                      placeholder="e.g. accounts@harbortest.example.com"
                      aria-invalid={emailError ? true : undefined}
                      onChange={(e) => {
                        setDraft({ ...formValues, email: e.target.value });
                        setErrors({ ...errors, email: undefined });
                      }}
                    />
                    <small>{emailError}</small>
                  </label>
                  <div className={s.formRow}>
                    <label className={s.field}>
                      <span>Plan</span>
                      <select value={formValues.plan} onChange={(e) => setDraft({ ...formValues, plan: e.target.value as Plan })}>
                        {PLANS.map((pl) => (
                          <option key={pl.id} value={pl.id}>
                            {pl.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button type="submit" className={s.cta} disabled={busy}>
                      {busy ? "Saving…" : "Create customer"}
                    </button>
                  </div>
                </form>

                <section className={s.list} aria-label="Customers">
                  <h4>
                    Customers <span>{rows.filter((r) => r.state !== "rollback").length}</span>
                  </h4>
                  <ul tabIndex={0} aria-label="Customer list (scrollable)">
                    {/* The new customer's slot is held from the start, so the optimistic
                        row fills it instead of pushing the list down. */}
                    {!rowState && (
                      <li data-state="slot" aria-hidden="true">
                        <span className={s.avatar} />
                        <span className={s.who}>
                          <b>New customer</b>
                          <small>appears here</small>
                        </span>
                      </li>
                    )}
                    {rows.map((c) => (
                      <li key={c.id} data-state={c.state}>
                        <span className={s.avatar} aria-hidden="true">
                          {c.name.slice(0, 1).toUpperCase()}
                        </span>
                        <span className={s.who}>
                          <b>{c.name}</b>
                          <small>{c.email}</small>
                        </span>
                        <span className={s.plan}>{PLANS.find((pl) => pl.id === c.plan)?.label}</span>
                        <span className={s.rowState}>{c.state === "saving" ? "Saving…" : c.state === "rollback" ? "Removed" : c.id.slice(0, 10) + "…"}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          </div>
        </div>

        {/* ---- The stack, live ---- */}
        <div className={s.stackCol}>
          <div className={s.layers} aria-label="Layers touched by this request">
            <ol>
              {LAYERS.map((L) => (
                <li key={L.label} data-tier={L.tier} data-state={layerState(L)}>
                  <i aria-hidden="true" />
                  {L.label}
                </li>
              ))}
            </ol>
            <div className={s.bands} aria-hidden="true">
              <span style={{ gridColumn: "1 / 3" }}>Browser</span>
              <span style={{ gridColumn: "3 / 6" }}>Cloudflare Worker · edge</span>
              <span style={{ gridColumn: "6 / 7" }}>Postgres</span>
              <span style={{ gridColumn: "7 / 9" }}>Queues · webhooks</span>
            </div>
          </div>

          <div className={s.split}>
            <div className={s.wfWrap}>
              <ol className={s.wf} aria-label="Request trace, one row per hop" style={{ "--rt": total / AXIS } as CSSProperties} data-rt={rtShown ? "" : undefined}>
                <li className={s.axis} aria-hidden="true">
                  <span>hop</span>
                  <span className={s.ticks}>
                    {[0, 50, 100, 150, 200].map((t) => (
                      <em key={t} style={{ left: `${(t / AXIS) * 100}%` }}>
                        {t}
                      </em>
                    ))}
                  </span>
                  <span>ms</span>
                </li>
                {STEPS.flatMap((st, k) => {
                  const t = timing[k];
                  const state = k === i ? "now" : k < i ? "done" : "next";
                  const fail = k === failsAt || (o !== "success" && (k === 7 || k === 8));
                  const fill = k < i ? 1 : k === i ? p : 0;
                  return [
                    ...(k === SYNC
                      ? [
                          <li key="sep" className={s.sep} aria-hidden="true">
                            After commit · off the request path
                          </li>,
                        ]
                      : []),
                    <li key={st.id} data-state={state} data-tier={HOPS[k].tier} data-skip={t ? undefined : ""} data-fail={fail && t ? "" : undefined}>
                      <button type="button" onClick={() => sim.go(k)} aria-current={k === i ? "step" : undefined} aria-label={`${st.label}: ${t ? `${t[1]} ms at ${t[0]} ms` : "not reached"}`}>
                        <span className={s.wfN}>{String(k + 1).padStart(2, "0")}</span>
                        <span className={s.wfName}>
                          <span>{st.label}</span>
                          <small>{HOPS[k].where}</small>
                        </span>
                        <span className={s.track}>
                          {t ? (
                            <i className={s.bar} data-on={fill > 0 ? "" : undefined} style={{ "--l": t[0] / AXIS, "--w": t[1] / AXIS, "--p": fill } as CSSProperties} />
                          ) : (
                            <em className={s.skipped} data-on={k <= i ? "" : undefined}>
                              not reached
                            </em>
                          )}
                        </span>
                        <span className={s.ms} data-on={t && k <= i ? "" : undefined}>
                          {t ? `${t[1]}` : "—"}
                        </span>
                      </button>
                    </li>,
                  ];
                })}
              </ol>
              <p className={s.sum} data-on={rtShown ? "" : undefined}>
                <span>
                  Round trip <b>{total} ms</b> = {durs(o).join(" + ")}
                </span>
                <span>
                  server {serverMs(o)} ms
                  {o !== "success" ? " · no event, no webhook" : i >= 10 ? ` · webhook done at ${timing[10]![0] + timing[10]![1]} ms` : " · event and webhook follow"}
                </span>
              </p>
            </div>

            <div className={s.hop} aria-label="Selected hop">
              <div className={s.hopHead}>
                <span className={s.hopN} data-tier={HOPS[i].tier}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={s.hopT}>
                  <b>{STEPS[i].label}</b>
                  <small>
                    {HOPS[i].where}
                    {timing[i] && ` · at ${timing[i]![0]} ms`}
                  </small>
                </span>
                <Status tone={view.tone}>{view.status}</Status>
              </div>
              <p className={s.hopNote}>{view.note}</p>
              <div className={s.code}>
                <CodeView key={i} code={view.code} lang={view.lang} reveal={sim.playing ? Math.min(1, p * 1.5) : 1} wrap label={`${STEPS[i].label} payload`} />
              </div>
              <button type="button" className={d.btn} onClick={sim.replay}>
                Replay this request
              </button>
            </div>
          </div>
        </div>
      </div>
      <p className={d.sr}>Create a customer in the sample application to start a new trace; select any hop to read its payload.</p>
    </DemoFrame>
  );
}
