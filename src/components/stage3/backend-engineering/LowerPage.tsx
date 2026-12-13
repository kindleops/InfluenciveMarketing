import Link from "next/link";
import { brand } from "@/config/brand";
import { ALERT, DIFF, DIFF_REPORT, MIGRATION, OPENAPI, RUNBOOK, SCHEMA, type Table } from "./artefacts";
import { Code, hl } from "./highlight";
import { iso, add, pts, type Pt } from "./iso";
import { TriggerScenario } from "./TriggerScenario";
import s from "./artefacts.module.css";

/*
 * Below the instrument the page keeps the same direction: the documents a
 * team would run this service from, drawn and set as the real things.
 */

/* ---- What we build: a key plan of the drawing above ---------------------- */

const D = 60;
const O: Pt = [230, 92];
const KEY: { id: string; at: Pt }[] = [
  { id: "client", at: add(O, iso(0, 4 * D)) },
  { id: "edge", at: add(O, iso(0, 3 * D)) },
  { id: "auth", at: add(O, iso(0, 2 * D)) },
  { id: "handler", at: add(O, iso(0, D)) },
  { id: "db", at: O },
  { id: "relay", at: add(O, iso(D, 0)) },
  { id: "queue", at: add(O, iso(2 * D, 0)) },
  { id: "worker", at: add(O, iso(3 * D, 0)) },
  { id: "receiver", at: add(O, iso(4 * D, 0)) },
];

const PARTS: { mark: string; nodes: string[]; title: string; detail: string; on: string }[] = [
  {
    mark: "A",
    nodes: ["edge", "handler"],
    title: "API design and build",
    detail: "REST or GraphQL designed contract first, with OpenAPI or a typed schema, consistent errors, pagination and versioning, and documentation generated from the same source as the code.",
    on: "Edge and handler",
  },
  {
    mark: "B",
    nodes: ["auth"],
    title: "Authentication and authorization",
    detail: "Sessions, single sign-on or a managed identity provider, with role and tenant permissions enforced on the server and, where useful, in the database itself.",
    on: "Auth",
  },
  {
    mark: "C",
    nodes: ["db"],
    title: "Data modelling and Postgres",
    detail: "Schemas with real constraints and indexes, migrations under version control, queries reviewed against real access patterns, and backups tested by restoring them.",
    on: "Postgres",
  },
  {
    mark: "D",
    nodes: ["relay", "queue", "worker"],
    title: "Background jobs and queues",
    detail: "Email, exports, imports and slow third-party calls moved out of the request path into queues with retries, backoff, idempotency keys and a dead-letter table.",
    on: "Relay, queue and worker",
  },
  {
    mark: "E",
    nodes: ["receiver"],
    title: "Integrations and webhooks",
    detail: "Payment, CRM, ERP and logistics connections with signature verification on incoming webhooks, rate-limit handling and reconciliation jobs that catch anything missed.",
    on: "Partner endpoint",
  },
  {
    mark: "F",
    nodes: ["client"],
    title: "Internal tools",
    detail: "Admin panels and back-office tools on the same API and the same permissions, with an audit log of who changed what, so staff stop working from exports.",
    on: "A second caller",
  },
];

function KeyPlan() {
  const at = Object.fromEntries(KEY.map((k) => [k.id, k.at])) as Record<string, Pt>;
  const line = KEY.map((k) => k.at);
  return (
    <svg className={s.keyplan} viewBox="0 0 460 362" role="img" aria-label="Key plan of the service drawing, with the six capabilities marked A to F">
      <polyline points={pts(line)} className={s.kpLine} />
      {KEY.map((k) => {
        const g = k.at;
        const r = 13;
        const top: Pt[] = [add(g, iso(-r, -r, 14)), add(g, iso(r, -r, 14)), add(g, iso(r, r, 14)), add(g, iso(-r, r, 14))];
        const right: Pt[] = [add(g, iso(r, -r)), add(g, iso(r, r)), add(g, iso(r, r, 14)), add(g, iso(r, -r, 14))];
        const left: Pt[] = [add(g, iso(-r, r)), add(g, iso(r, r)), add(g, iso(r, r, 14)), add(g, iso(-r, r, 14))];
        return (
          <g key={k.id} className={k.id === "receiver" ? s.kpExt : undefined}>
            <polygon points={pts(left)} className={s.kpL} />
            <polygon points={pts(right)} className={s.kpR} />
            <polygon points={pts(top)} className={s.kpT} />
          </g>
        );
      })}
      {PARTS.map((p) => {
        const nodes = p.nodes.map((n) => at[n]);
        const cx = nodes.reduce((m, q) => m + q[0], 0) / nodes.length;
        const cy = nodes.reduce((m, q) => m + q[1], 0) / nodes.length;
        return (
          <g key={p.mark} className={s.kpMark}>
            <line x1={cx} y1={cy - 14} x2={cx} y2={cy - 44} />
            <circle cx={cx} cy={cy - 56} r={12} />
            <text x={cx} y={cy - 51.5} textAnchor="middle">
              {p.mark}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---- Plate 1: the schema --------------------------------------------------- */

const HEAD = 32;
const ROW = 23;
const rowY = (t: Table, i: number) => t.y + HEAD + i * ROW + ROW / 2;

function Schema() {
  const T = Object.fromEntries(SCHEMA.map((t) => [t.id, t])) as Record<string, Table>;
  const sr = T.service_requests;
  const fk = (from: Table, fi: number, to: Table, ti: number) => {
    const x1 = from.x;
    const y1 = rowY(from, fi);
    const x2 = to.x + to.w;
    const y2 = rowY(to, ti);
    const mx = x2 + (x1 - x2) / 2;
    return { d: `M${x1} ${y1} H${mx} V${y2} H${x2}`, x1, y1, x2, y2 };
  };
  const links = [fk(sr, 2, T.accounts, 0), fk(sr, 7, T.users, 0)];
  const ob = T.outbox;
  const logical = { d: `M${sr.x + sr.w} ${rowY(sr, 0)} H${sr.x + sr.w + 64} V${rowY(ob, 2)} H${ob.x}` };
  return (
    <svg className={s.schema} viewBox="0 0 1100 560" role="img" aria-label="Entity relationship drawing of five tables: accounts, users, service_requests, outbox and idempotency_keys, with their columns, keys and indexes">
      <defs>
        <pattern id="be-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(222,236,226,0.07)" strokeWidth="2" />
        </pattern>
      </defs>
      {links.map((l, i) => (
        <g key={i} className={s.fk}>
          <path d={l.d} />
          {/* many (crow's foot) at the referencing side */}
          <path d={`M${l.x1} ${l.y1 - 7} L${l.x1 - 12} ${l.y1} L${l.x1} ${l.y1 + 7}`} />
          {/* exactly one at the referenced side */}
          <path d={`M${l.x2 + 8} ${l.y2 - 7} V${l.y2 + 7} M${l.x2 + 13} ${l.y2 - 7} V${l.y2 + 7}`} />
        </g>
      ))}
      <path d={logical.d} className={s.logical} />
      <text x={sr.x + sr.w + 12} y={rowY(ob, 2) + 28} className={s.annot}>
        payload.id,
      </text>
      <text x={sr.x + sr.w + 12} y={rowY(ob, 2) + 44} className={s.annot}>
        same commit
      </text>
      {SCHEMA.map((t) => {
        const h = HEAD + t.cols.length * ROW;
        return (
          <g key={t.id} className={s.tbl}>
            <rect x={t.x} y={t.y} width={t.w} height={h} className={s.tBox} />
            <rect x={t.x} y={t.y} width={t.w} height={HEAD} className={s.tHead} />
            <text x={t.x + 14} y={t.y + 21} className={s.tTitle}>
              {t.id}
            </text>
            {t.cols.map((c, i) => {
              const y = t.y + HEAD + i * ROW;
              return (
                <g key={c.name}>
                  {i > 0 && <line x1={t.x} x2={t.x + t.w} y1={y} y2={y} className={s.tRule} />}
                  <text x={t.x + 14} y={y + 16} className={c.key ? s.tKeyCol : s.tCol}>
                    {c.name}
                  </text>
                  <text x={t.x + 132} y={y + 16} className={s.tType}>
                    {c.type}
                  </text>
                  {c.key && (
                    <text x={t.x + t.w - 12} y={y + 16} textAnchor="end" className={s.tKey}>
                      {c.key.toUpperCase()}
                    </text>
                  )}
                  {c.note && !c.key && (
                    <text x={t.x + t.w - 12} y={y + 16} textAnchor="end" className={s.tNote}>
                      {c.note}
                    </text>
                  )}
                </g>
              );
            })}
            {t.index?.map((ix, i) => (
              <text key={ix} x={t.x} y={t.y + h + 20 + i * 17} className={s.tIndex}>
                index {ix}
              </text>
            ))}
          </g>
        );
      })}
      <text x={24} y={540} className={s.annot}>
        Every tenant-owned table carries tenant_id; row-level security policies filter on it, so a guessed id returns nothing.
      </text>
    </svg>
  );
}

/** Phone composition of the schema: the same tables, set as text. */
function SchemaList() {
  return (
    <div className={s.schemaList}>
      {SCHEMA.map((t) => (
        <div key={t.id} className={s.slTable}>
          <p className={s.slName}>{t.id}</p>
          <dl>
            {t.cols.map((c) => (
              <div key={c.name}>
                <dt className={c.key ? s.good : undefined}>
                  {c.name}
                  {c.key ? ` ${c.key.toUpperCase()}` : ""}
                </dt>
                <dd>
                  {c.type}
                  {c.note ? ` · ${c.note}` : ""}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

/* ---- Plate 3: migration plan ------------------------------------------------ */

function Migration() {
  const cols = 9;
  return (
    <div className={s.mig}>
      <div className={s.migHead} aria-hidden="true">
        <span>Step</span>
        <span>Change</span>
        <span className={s.migReleases}>
          <span style={{ left: "0%", width: `${(2 / cols) * 100}%` }}>R1</span>
          <span style={{ left: `${(2 / cols) * 100}%`, width: `${(4 / cols) * 100}%` }}>R2</span>
          <span style={{ left: `${(6 / cols) * 100}%`, width: `${(3 / cols) * 100}%` }}>R3</span>
        </span>
        <span>Lock taken (releases R1 to R3)</span>
        <span>Way back</span>
      </div>
      <ol className={s.migRows}>
        {MIGRATION.map((m) => (
          <li key={m.name} className={s.migRow}>
            <span className={s.migN}>{m.n}</span>
            <div className={s.migWhat}>
              <p className={s.migName}>{m.name}</p>
              <pre className={s.migSql}>
                {m.sql.split("\n").map((l, i) => (
                  <span key={i} className={s.line}>
                    {hl(l, "sql")}
                  </span>
                ))}
              </pre>
            </div>
            <span className={s.migTrack} role="img" aria-label={`Release ${m.release}`}>
              <span className={s.migBar} style={{ left: `${(m.span[0] / cols) * 100}%`, width: `${((m.span[1] - m.span[0]) / cols) * 100}%` }} />
            </span>
            <span className={s.migLock}>
              <span className={s.phoneLabel}>Lock taken </span>
              {m.lock}
            </span>
            <span className={s.migBack}>
              <span className={s.phoneLabel}>Way back </span>
              {m.rollback}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---- the page below the instrument ---------------------------------------------- */

const PHASES: { name: string; detail: string; makes: string; href?: string }[] = [
  { name: "Assess", detail: "Architecture, data, integrations, security and incidents reviewed; or, for a new system, requirements and expected load. Risks listed in order of likely damage.", makes: "a risk register" },
  { name: "Design contracts and data", detail: "The API contract and the data model, reviewed with front end and product first, because they are the hardest things to change later.", makes: "plates 1 and 2", href: "#be-plate-schema" },
  { name: "Build with tests", detail: "Endpoints, jobs and integrations with unit and integration tests against a real database in CI, and dependency and vulnerability checks.", makes: "the contract suite", href: "#be-run" },
  { name: "Instrument and release", detail: "Structured logs, traces and metrics; alerts on errors, latency and queue depth; staged releases with a way back at every step.", makes: "plate 3", href: "#be-plate-migration" },
  { name: "Document and hand over", detail: "API documentation, data diagrams, runbooks and on-call guidance, then working alongside your team until they own it.", makes: "plate 4", href: "#be-plate-runbook" },
];

const FAQ: { q: string; a: string }[] = [
  { q: "REST or GraphQL?", a: "REST is simpler to cache, monitor and secure, and suits most APIs, especially public ones. GraphQL helps when many clients need different shapes of the same data. We choose per case, and either way we write the contract first." },
  { q: "Which languages and databases do you use?", a: "Most often TypeScript on Node.js with Postgres, because it shares types with a React front end and is widely understood. Python where data or AI work makes it the better fit. We add caching, search or queues when the workload calls for them." },
  { q: "How do you handle security?", a: "As part of the build: validated inputs, parameterised queries, authorization on every request, secrets in a managed store, scanned dependencies and a review of common web vulnerabilities. For regulated data we work with your security and compliance team." },
  { q: "Can you build internal tools on our existing database?", a: "Yes. We add an API layer with permissions and audit logs rather than giving tools raw database access, so every change is controlled and traceable." },
  { q: "What is an idempotency key?", a: "A unique value sent with a request so that if the same request arrives twice, the server acts once. It is how payment and order APIs avoid duplicates when a client retries after a timeout. Send a valid request above, then send it again with the same key." },
];

export function LowerPage() {
  return (
    <div className={s.lower}>
      {/* ---- capabilities ---- */}
      <section className={s.parts} aria-labelledby="be-parts">
        <div className={s.partsPlan}>
          <h2 id="be-parts" className={s.h2}>
            Every part you just watched is a piece of work we do
          </h2>
          <KeyPlan />
        </div>
        <ol className={s.partList}>
          {PARTS.map((p) => (
            <li key={p.mark} className={s.part}>
              <span className={s.partMark} aria-hidden="true">
                {p.mark}
              </span>
              <h3 className={s.partTitle}>{p.title}</h3>
              <p className={s.partDetail}>{p.detail}</p>
              <p className={s.partOn}>{p.on}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- artefacts ---- */}
      <section className={s.docs} aria-labelledby="be-docs">
        <header className={s.docsHead}>
          <h2 id="be-docs" className={s.h2}>
            What you receive is what we run it from
          </h2>
          <p className={s.docsLead}>
            Four of the documents behind the service above, as they would be handed over. The service is fictional; the practices are the ones we ship with.
          </p>
        </header>

        <article id="be-plate-schema" className={`${s.plate} ${s.plateWide}`} aria-labelledby="be-p1">
          <header className={s.plateHead}>
            <p className={s.plateNo}>Plate 1</p>
            <h3 id="be-p1" className={s.plateTitle}>
              Data model
            </h3>
            <p className={s.plateMeta}>
              <span className={s.mono}>migrations/0007_service_requests.sql</span>
              <span>Design contracts and data</span>
            </p>
          </header>
          <p className={s.plateLead}>Constraints live in the database, not only in the code: a subject outside 3 to 140 characters, an unknown priority or a request for another tenant&apos;s account is refused by Postgres even if a bug lets it past the API.</p>
          <div className={s.schemaWrap}>
            <Schema />
          </div>
          <SchemaList />
        </article>

        <article className={`${s.plate} ${s.plateSplit}`} aria-labelledby="be-p2">
          <header className={s.plateHead}>
            <p className={s.plateNo}>Plate 2</p>
            <h3 id="be-p2" className={s.plateTitle}>
              The contract, and the check that guards it
            </h3>
            <p className={s.plateMeta}>
              <span className={s.mono}>openapi.yaml</span>
              <span>Design contracts and data</span>
            </p>
          </header>
          <div className={s.oaGrid}>
            <div className={s.oaSpec}>
              <Code code={OPENAPI} lang="yaml" className={s.oaCode} />
            </div>
            <div className={s.oaCheck}>
              <p className={s.subHead}>A proposed change, as the pull request shows it</p>
              <pre className={s.diff} tabIndex={0}>
                {DIFF.map((d, i) => (
                  <span key={i} className={d.sign === "+" ? s.add : d.sign === "-" ? s.del : s.ctx}>
                    <span className={s.sign}>{d.sign}</span>
                    {d.text}
                  </span>
                ))}
              </pre>
              <p className={s.subHead}>Contract check</p>
              <ul className={s.report}>
                {DIFF_REPORT.map((r) => (
                  <li key={r.text} className={r.level === "breaking" ? s.breaking : s.safe}>
                    <span className={s.level}>{r.level === "breaking" ? "Breaking" : "Safe"}</span>
                    {r.text}
                  </li>
                ))}
              </ul>
              <p className={s.verdict}>
                <span className={s.verdictMark} aria-hidden="true" />
                <span>
                  Merge blocked. Rename by adding <code className={s.mono}>title</code> beside <code className={s.mono}>subject</code>, deprecate it, and remove it in <code className={s.mono}>/v2</code>. Existing callers keep working.
                </span>
              </p>
            </div>
          </div>
        </article>

        <article id="be-plate-migration" className={`${s.plate} ${s.plateWide}`} aria-labelledby="be-p3">
          <header className={s.plateHead}>
            <p className={s.plateNo}>Plate 3</p>
            <h3 id="be-p3" className={s.plateTitle}>
              Migration plan: a column changed with the service running
            </h3>
            <p className={s.plateMeta}>
              <span className={s.mono}>plans/site-reference.md</span>
              <span>Instrument and release</span>
            </p>
          </header>
          <p className={s.plateLead}>Free-text sites become a reference to a sites table. Expand, migrate, contract: no step takes a lock that stops writes, every step but the last can be undone, and the old column stays authoritative until reads have moved.</p>
          <Migration />
        </article>

        <article id="be-plate-runbook" className={`${s.plate} ${s.plateSplit}`} aria-labelledby="be-p4">
          <header className={s.plateHead}>
            <p className={s.plateNo}>Plate 4</p>
            <h3 id="be-p4" className={s.plateTitle}>
              Runbook: webhook deliveries failing
            </h3>
            <p className={s.plateMeta}>
              <span className={s.mono}>runbooks/webhook-deliveries.md</span>
              <span>Document and hand over</span>
            </p>
          </header>
          <div className={s.rbGrid}>
            <div className={s.rbSide}>
              <p className={s.subHead}>The alert that opens it</p>
              <Code code={ALERT} lang="yaml" className={s.alert} />
              <p className={s.rbNote}>It pages when the oldest undelivered event is more than ten minutes old, not on single failures: one 503 is the retry policy working.</p>
              <TriggerScenario className={s.trigger} />
            </div>
            <ol className={s.rbSteps}>
              {RUNBOOK.map((r, i) => (
                <li key={r.title} className={s.rbStep}>
                  <span className={s.rbN}>{i + 1}</span>
                  <div>
                    <h4 className={s.rbTitle}>{r.title}</h4>
                    <p className={s.rbBody}>{r.body}</p>
                    {r.code && <Code code={r.code} lang={r.lang ?? "text"} className={s.rbCode} />}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </article>
      </section>

      {/* ---- engagement ---- */}
      <section className={s.engage} aria-labelledby="be-engage">
        <h2 id="be-engage" className={s.h2}>
          How the work runs
        </h2>
        <ol className={s.phases}>
          {PHASES.map((p) => (
            <li key={p.name} className={s.phase}>
              <h3 className={s.phaseName}>{p.name}</h3>
              <p className={s.phaseDetail}>{p.detail}</p>
              <p className={s.phaseMakes}>
                Produces{" "}
                {p.href ? (
                  <a href={p.href} className={s.inline}>
                    {p.makes}
                  </a>
                ) : (
                  p.makes
                )}
              </p>
            </li>
          ))}
        </ol>
        <dl className={s.terms}>
          <div>
            <dt>Shape</dt>
            <dd>An assessment or design phase, then fixed-scope builds or an embedded back-end team.</dd>
          </div>
          <div>
            <dt>Length</dt>
            <dd>Assessments take a few weeks; builds are sized to scope, from a single integration to a full service.</dd>
          </div>
          <div>
            <dt>Team</dt>
            <dd>A back-end lead and back-end engineers, with DevOps and security review as needed.</dd>
          </div>
        </dl>
      </section>

      {/* ---- fit ---- */}
      <section className={s.fit} aria-labelledby="be-fit">
        <h2 id="be-fit" className={s.h2}>
          Where this is the right work, and where it is not
        </h2>
        <div className={s.fitGrid}>
          <div>
            <p className={s.fitHead}>Right for</p>
            <ul className={s.fitList}>
              <li>Products whose back end has become the bottleneck for every new feature</li>
              <li>Companies connecting several third-party systems that must stay in sync</li>
              <li>Teams that need a reliable public or partner API</li>
              <li>Operations run from spreadsheets that should be an internal tool</li>
            </ul>
          </div>
          <div>
            <p className={`${s.fitHead} ${s.fitNo}`}>Not right for</p>
            <ul className={`${s.fitList} ${s.fitListNo}`}>
              <li>Work a no-code automation platform would handle more cheaply</li>
              <li>Features wanted with no time for tests or monitoring</li>
              <li>Systems with no one on your side to own them after handover</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ---- questions ---- */}
      <section className={s.faq} aria-labelledby="be-faq">
        <h2 id="be-faq" className={s.h2}>
          Questions engineers ask first
        </h2>
        <dl className={s.faqList}>
          {FAQ.map((f) => (
            <div key={f.q} className={s.faqItem}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---- close ---- */}
      <section className={s.close} aria-labelledby="be-close">
        <h2 id="be-close" className={s.closeTitle}>
          Tell us what your back end has to do.
        </h2>
        <div className={s.closeSide}>
          <p className={s.closeLead}>Start with an assessment of the system you have, or the contract for the one you need. You will get the same documents you have just read, for your own service.</p>
          <Link href="/start" className={s.closeCta}>
            Start a project
          </Link>
        </div>
        <p className={s.sheetEnd}>
          <span>{brand.name} · Back-end and API engineering</span>
          <span>Service, data and documents shown are examples</span>
        </p>
      </section>
    </div>
  );
}
