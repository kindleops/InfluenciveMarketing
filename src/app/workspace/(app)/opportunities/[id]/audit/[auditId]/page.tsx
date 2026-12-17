import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { getAudit } from "@/server/audit";
import type { Area, Finding, Severity } from "@/server/audit";
import { Empty, PageHead, Status } from "@/components/portal/ui";
import { Card, KV, Notice, Pill, Table } from "@/components/workspace/ui";
import { stamp } from "@/components/workspace/format";
import { AUDIT_TONE, SEVERITY_TONE, words } from "@/components/workspace/crm/tones";
import { PrintButton } from "@/components/workspace/crm/PrintButton";
import { staffCan } from "@/server/auth/roles";
import { trackRecent } from "@/server/recent";
import { CATEGORY_LABEL } from "@/server/audit-findings";
import type { AuditFinding, FindingCategory } from "@/server/audit-findings";
import { Badge } from "@/components/workspace/ui";
import { ActionForm, Select } from "@/components/workspace/forms";
import { sendFindingsAction } from "@/components/workspace/intelligence/actions";
import s from "@/components/workspace/crm/crm.module.css";
import f2 from "@/components/workspace/intelligence/intelligence.module.css";

export const metadata: Metadata = { title: "Website audit" };

const METHOD = "Public, read-only: robots.txt, homepage, sitemap. No login, no probing.";
const SEVERITIES: Severity[] = ["high", "medium", "low", "info"];
const AREA_LABEL: Record<Area, string> = {
  experience: "Experience",
  search: "Search",
  technology: "Technology",
  growth: "Growth and conversion",
  accessibility: "Accessibility",
  performance: "Performance",
  operations: "Operations",
};

/* Hide the workspace chrome when printing this report. Scoped to print media only. */
const PRINT_CSS = `aside[aria-label="Workspace"]{display:none!important}main#main{grid-column:1/-1!important;padding:0!important}html,body{background:#fff!important}`;

export default async function AuditReport({ params }: { params: Promise<{ id: string; auditId: string }> }) {
  const staff = await requireStaff("crm.read");
  const { id, auditId } = await params;
  const db = await requireDb();
  const a = await getAudit(db, staff, auditId);
  if (!a || a.opportunity_id !== id) notFound();
  const opp = await db.get<{ ref: string; title: string; company: string }>("SELECT o.ref, o.title, c.name AS company FROM opportunities o JOIN companies c ON c.id = o.company_id WHERE o.id = ?", [id]);
  if (!opp) notFound();
  await trackRecent(db, staff, { kind: "audit", id: auditId, label: `${opp.ref} · audit of ${a.url}`, href: `/workspace/opportunities/${id}/audit/${auditId}` });
  const r = a.result;

  const breadcrumb = (
    <span className={s.headMeta}>
      <Link href="/workspace/opportunities" className={s.clear}>
        Opportunities
      </Link>
      <span aria-hidden="true">/</span>
      <Link href={`/workspace/opportunities/${id}`} className={s.clear}>
        {opp.ref}
      </Link>
      <span aria-hidden="true">/</span>
      <span>Audit</span>
    </span>
  );

  if (!r) {
    return (
      <div className={s.report}>
        <PageHead eyebrow={breadcrumb} title="Public website audit" lead={a.url} actions={<Status tone={AUDIT_TONE[a.status] ?? "quiet"} label={words(a.status)} />} />
        {a.error ? (
          <Notice tone="warn" title="The audit could not complete">
            {a.error}
          </Notice>
        ) : (
          <Empty icon="clock" title="No result yet" body="The audit is queued or running. Reload in a few seconds." />
        )}
        <p className={s.resultMeta}>{METHOD}</p>
      </div>
    );
  }

  const bySeverity = (f: Finding) => SEVERITIES.indexOf(f.severity);
  const areas = (Object.keys(AREA_LABEL) as Area[]).map((area) => ({ area, findings: r.findings.filter((f) => f.area === area).sort((x, y) => bySeverity(x) - bySeverity(y)) })).filter((g) => g.findings.length);
  const counts = SEVERITIES.map((sev) => ({ sev, n: r.findings.filter((f) => f.severity === sev).length }));
  const headers = Object.entries(r.http?.headers ?? {});
  const p = r.page;
  const detailed = r.detailed ?? null;
  const categories = detailed ? (Object.keys(CATEGORY_LABEL) as FindingCategory[]).map((c) => ({ c, list: detailed.filter((x) => x.category === c) })).filter((g) => g.list.length) : [];
  const canBrief = staffCan(staff.role, "intelligence.run");
  const canProposal = staffCan(staff.role, "proposal.write");
  const proposals = detailed && canProposal ? await db.all<{ id: string; ref: string; title: string }>("SELECT id, ref, title FROM proposals WHERE opportunity_id = ? AND status NOT IN ('accepted','declined','withdrawn','expired') ORDER BY created_at DESC", [id]) : [];
  const destinations = [...(canBrief ? [{ value: "brief", label: "Opportunity brief (engineering considerations)" }] : []), ...proposals.map((x) => ({ value: x.id, label: `${x.ref} — scope suggestions (new version)` }))];

  return (
    <article className={s.report} aria-labelledby="page-title">
      <style media="print">{PRINT_CSS}</style>
      <PageHead
        eyebrow={breadcrumb}
        title="Public website audit"
        lead={
          <>
            {opp.company} · <span style={{ overflowWrap: "anywhere" }}>{r.finalUrl}</span>
          </>
        }
        actions={
          <span className={s.row}>
            <Status tone={AUDIT_TONE[a.status] ?? "quiet"} label={words(a.status)} />
            <PrintButton />
          </span>
        }
      />

      <Notice title="Method">{METHOD} Anything it could not see is listed under unknowns, not guessed.</Notice>
      {r.blocked && (
        <Notice tone="warn" title="Blocked">
          {r.blocked}
        </Notice>
      )}

      <Card title="Executive summary" id="summary-title">
        <p className={s.p}>{r.summary}</p>
        <div className={s.chips} style={{ marginBottom: "0.75rem" }}>
          {counts.map((c) => (
            <Status key={c.sev} tone={SEVERITY_TONE[c.sev]} label={`${c.n} ${c.sev}`} />
          ))}
        </div>
        <KV
          rows={[
            ["Requested address", <span key="rq" style={{ overflowWrap: "anywhere" }}>{r.requestedUrl}</span>],
            ["Final address", <span key="fu" style={{ overflowWrap: "anywhere" }}>{r.finalUrl}</span>],
            ["Fetched", stamp(r.fetchedAt)],
            ["Opportunity", <Link key="o" href={`/workspace/opportunities/${id}`} className={s.link}>{opp.ref} · {opp.title}</Link>],
            ["Method", <span key="m" className={s.method}>{r.method}</span>],
          ]}
        />
      </Card>

      {detailed ? (
        <>
          <Card title="Findings" id="findings-title" count={detailed.length} meta={<span className={s.muted}>Business Audit 2.0 · evidence for every finding</span>}>
            {categories.length ? (
              <div className={s.stack}>
                <nav aria-label="Finding categories" className={`${f2.toc} ${f2.noPrint}`}>
                  {categories.map((g) => (
                    <a key={g.c} href={`#cat-${g.c}`}>
                      {CATEGORY_LABEL[g.c]} ({g.list.length})
                    </a>
                  ))}
                </nav>
                {categories.map((g) => (
                  <section key={g.c} aria-labelledby={`cat-${g.c}`}>
                    <h3 className={s.h3} id={`cat-${g.c}`}>
                      {CATEGORY_LABEL[g.c]} <span className={s.muted}>({g.list.length})</span>
                    </h3>
                    <div className={f2.findings}>
                      {g.list.map((f) => (
                        <FindingView key={f.id} f={f} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <Empty icon="check" title="No findings" body="The public checks raised nothing. Operational questions still need discovery." />
            )}
          </Card>

          {(r.passed?.length ?? 0) > 0 && (
            <Card title="Checks that passed" id="passed-title" count={r.passed!.length}>
              <ul className={f2.passed}>
                {r.passed!.map((x, i) => (
                  <li key={i}>
                    <span>
                      <b style={{ color: "var(--text-primary)", fontWeight: 560 }}>{x.check}</b> <span className={s.muted}>— {x.evidence}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {destinations.length > 0 && detailed.length > 0 && (
            <div className={f2.noPrint}>
              <Card title="Use these findings" id="use-title">
                <p className={s.p}>Send selected findings to the opportunity brief, or copy them into a proposal draft as scope suggestions (a new version; approval still applies). Findings marked as needing verification should be confirmed first.</p>
                <ActionForm action={sendFindingsAction} submit="Send selected findings" hidden={{ opportunityId: id, auditId: a.id }}>
                  <fieldset className={f2.picker}>
                    <legend className="sr-only">Findings to send</legend>
                    {detailed.map((f) => (
                      <label key={f.id}>
                        <input type="checkbox" name="finding" value={f.id} defaultChecked={f.basis === "fact" && !f.verificationRequired && (f.severity === "high" || f.severity === "medium")} />
                        <span>
                          {f.title} <span className={s.muted}>· {words(f.severity)}{f.verificationRequired ? " · verify first" : ""}</span>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                  <Select label="Send to" name="destination" options={destinations} />
                </ActionForm>
              </Card>
            </div>
          )}
        </>
      ) : (
      <Card title="Findings" id="findings-title" count={r.findings.length}>
        {areas.length ? (
          <div className={s.stack}>
            {areas.map((g) => (
              <section key={g.area} aria-labelledby={`area-${g.area}`}>
                <h3 className={s.h3} id={`area-${g.area}`}>
                  {AREA_LABEL[g.area]} <span className={s.muted}>({g.findings.length})</span>
                </h3>
                <div>
                  {g.findings.map((f, i) => (
                    <div key={i} className={s.finding}>
                      <div className={s.row}>
                        <Status tone={SEVERITY_TONE[f.severity]} label={words(f.severity)} />
                        <h4>{f.title}</h4>
                      </div>
                      <dl className={s.findingGrid}>
                        <dt>Observation</dt>
                        <dd>{f.observation}</dd>
                        <dt>Evidence</dt>
                        <dd>{f.evidence}</dd>
                        <dt>Implication</dt>
                        <dd>{f.implication}</dd>
                        <dt>Recommendation</dt>
                        <dd>{f.recommendation}</dd>
                        <dt>Confidence</dt>
                        <dd>{words(f.confidence)}</dd>
                      </dl>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <Empty icon="check" title="No findings" body="The public checks raised nothing. Operational questions still need discovery." />
        )}
      </Card>

      )}

      <Card title="HTTP facts" id="http-title">
        {r.http ? (
          <>
            <KV
              rows={[
                ["Status", String(r.http.status)],
                ["Response time", `${r.http.ms} ms`],
                ["Homepage size", `${Math.round(r.http.bytes / 1024)} kB`],
                ["HTTPS", r.http.https ? "Yes" : "No"],
              ]}
            />
            {headers.length > 0 && (
              <>
                <h3 className={s.h3} style={{ marginTop: "1rem" }}>
                  Response headers observed
                </h3>
                <Table head={["Header", "Value"]} rows={headers.map(([k, v]) => [<span key="k" className={s.method}>{k}</span>, <span key="v" style={{ overflowWrap: "anywhere" }}>{v}</span>])} />
              </>
            )}
          </>
        ) : (
          <p className={s.p}>No HTTP response was recorded.</p>
        )}
      </Card>

      {p && (
        <Card title="Page facts" id="page-title-facts">
          <KV
            rows={[
              ["Title", p.title],
              ["Meta description", p.description],
              ["Canonical", p.canonical],
              ["Language", p.lang],
              ["Mobile viewport", p.viewport ? "Declared" : "Not declared"],
              ["Robots meta", p.robotsMeta],
              ["H1 headings", p.h1.length ? p.h1.join(" · ") : "None found"],
              ["Open Graph", p.og ? "Present" : "Not found"],
              ["Structured data (JSON-LD)", p.jsonLdTypes.length ? p.jsonLdTypes.join(", ") : "None found"],
              ["Images", `${p.images} (${p.imagesMissingAlt} without alt text)`],
              ["Forms", `${p.forms} (${p.emailFields} email fields)`],
              ["Phone links", String(p.phoneLinks)],
              ["Links", `${p.links.internal} internal, ${p.links.external} external`],
              ["Scripts / stylesheets", `${p.scripts} / ${p.stylesheets}`],
            ]}
          />
        </Card>
      )}

      <Card title="Technology" id="tech-title" count={r.technology.length}>
        <Table
          head={["Technology", "Evidence"]}
          rows={r.technology.map((t) => [<b key="n">{t.name}</b>, <span key="e" className={s.muted}>{t.evidence}</span>])}
          empty={<p className={s.p}>No technology was publicly declared in the markup or headers. That doesn&apos;t mean none is used.</p>}
        />
      </Card>

      <Card title="Robots and sitemap" id="robots-title">
        <KV
          rows={[
            ["robots.txt", r.robots.found ? "Found" : "Not found"],
            ["Disallows all crawlers", r.robots.found ? (r.robots.disallowAll ? <Pill key="d" tone="test">Yes</Pill> : "No") : "—"],
            ["Sitemaps declared in robots.txt", r.robots.sitemaps.length ? <span key="sm" style={{ overflowWrap: "anywhere" }}>{r.robots.sitemaps.join(", ")}</span> : "None"],
            ["Sitemap", r.sitemap.found ? <span key="su" style={{ overflowWrap: "anywhere" }}>{r.sitemap.url}</span> : "Not found"],
            r.sitemap.kind === "index" ? ["Sitemaps in index", String(r.sitemap.sitemaps ?? 0)] : ["URLs in sitemap", r.sitemap.found && r.sitemap.urls != null ? String(r.sitemap.urls) : "—"],
          ]}
        />
      </Card>

      <Card title="Unknowns" id="unknowns-title" count={r.unknowns.length}>
        {r.unknowns.length ? (
          <ul className={s.ul}>
            {r.unknowns.map((u, i) => (
              <li key={i}>{u}</li>
            ))}
          </ul>
        ) : (
          <p className={s.p}>None listed.</p>
        )}
      </Card>

      <p className={s.resultMeta}>
        {METHOD} Audit {a.id} · requested {stamp(a.requested_at)}
        {a.completed_at ? ` · completed ${stamp(a.completed_at)}` : ""}.
      </p>
      <p className={s.noPrint}>
        <Link href={`/workspace/opportunities/${id}`} className={s.link}>
          Back to {opp.ref}
        </Link>
      </p>
    </article>
  );
}

/** One Business Audit 2.0 finding: what, the exact evidence, where and when, why it matters, what to do, how sure. */
function FindingView({ f }: { f: AuditFinding }) {
  return (
    <article className={f2.finding} id={`finding-${f.id}`} aria-labelledby={`finding-${f.id}-t`}>
      <div className={f2.findingHead}>
        <Status tone={SEVERITY_TONE[f.severity]} label={words(f.severity)} />
        <h4 id={`finding-${f.id}-t`}>{f.title}</h4>
        <Badge tone={f.basis === "fact" ? "positive" : "attention"}>{f.basis === "fact" ? "Fact" : "Estimate"}</Badge>
        {f.verificationRequired && <Badge tone="attention">Verify before relying on it</Badge>}
      </div>
      <pre className={f2.evidence}>
        {f.evidence.snippet}
        <span className={f2.selector}>{f.evidence.selector}</span>
      </pre>
      <dl className={f2.fgrid}>
        <dt>Business impact</dt>
        <dd>{f.impact}</dd>
        <dt>Recommended action</dt>
        <dd>{f.action}</dd>
        <dt>Confidence</dt>
        <dd>{words(f.confidence)}</dd>
        <dt>Observed</dt>
        <dd>
          <span style={{ overflowWrap: "anywhere" }}>{f.sourceUrl}</span> · {stamp(f.observedAt)}
        </dd>
      </dl>
    </article>
  );
}
