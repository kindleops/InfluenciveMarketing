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
import s from "@/components/workspace/crm/crm.module.css";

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
            ["URLs in sitemap", r.sitemap.found && r.sitemap.urls != null ? String(r.sitemap.urls) : "—"],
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
