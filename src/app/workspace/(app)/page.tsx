import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { commandCenter, type AttentionItem } from "@/server/reports";
import { Badge, BarRow, Card, Empty, Notice, PageHeader, RecordList, Stat, StatGrid, type StatusTone } from "@/components/workspace/ui";
import { ago, day, money } from "@/components/workspace/format";
import s from "@/components/workspace/command.module.css";

export const metadata: Metadata = { title: "Command center" };

const LEVEL_TONE: Record<AttentionItem["level"], StatusTone> = { decision: "attention", problem: "critical", follow_up: "progress" };
const AREA: Record<AttentionItem["area"], string> = { commercial: "Commercial", delivery: "Delivery", executive: "Executive", security: "Security", operations: "Operations" };
const SEVERITY_TONE: Record<string, StatusTone> = { critical: "critical", high: "critical", medium: "attention", low: "quiet" };

/**
 * The executive view: decisions first, then problems, then the state of the
 * business across commercial, delivery, intelligence and executive
 * authority. Every figure is computed from records and links to them;
 * empty means empty.
 */
export default async function Command({ searchParams }: { searchParams: Promise<{ test?: string }> }) {
  const staff = await requireStaff();
  // Engineers and designers start from delivery, not company finances.
  if (!staffCan(staff.role, "reports.read")) redirect("/workspace/projects");
  const db = await requireDb();
  const includeTest = (await searchParams).test === "1";
  const cc = await commandCenter(db, staff, { includeTest });
  const can = (c: Parameters<typeof staffCan>[1]) => staffCan(staff.role, c);
  const testQ = includeTest ? "" : "&test=hide";
  const decisions = cc.attention.filter((a) => a.level === "decision");
  const problems = cc.attention.filter((a) => a.level !== "decision");
  const r = cc.revenue;
  const c = cc.commercial;
  const d = cc.delivery;
  const x = cc.executive;
  const open = cc.pipeline.filter((p) => !["won", "lost"].includes(p.stage));
  const openTotal = open.reduce((n, p) => n + p.count, 0);
  const maxStage = Math.max(1, ...open.map((p) => p.count));
  const maxSource = Math.max(1, ...cc.sources.map((p) => p.count));
  const hasEstimate = c.qualifiedEstimate.low > 0 || c.qualifiedEstimate.high > 0;
  const securityCount = x.security.noMfa.length + x.security.failedChecks.length + (x.security.deadEvents ? 1 : 0);

  const attentionList = (items: AttentionItem[]) => (
    <RecordList
      items={items.map((a) => ({
        href: a.href,
        tone: LEVEL_TONE[a.level],
        title: a.title,
        detail: a.detail,
        meta: AREA[a.area],
      }))}
    />
  );

  return (
    <div className={s.page}>
      <PageHeader
        eyebrow={
          includeTest ? (
            <Badge tone="test">Including test records</Badge>
          ) : (
            <span className={s.liveTag}>
              <span className={s.liveDot} aria-hidden="true" />
              Live records only
            </span>
          )
        }
        title="Command center"
        lead="Decisions that need your authority, problems that need attention, and the state of the business, computed from what has actually been recorded."
        actions={
          <nav aria-label="Record scope" className={s.scope}>
            <Link href="/workspace" aria-current={!includeTest ? "page" : undefined}>
              Live
            </Link>
            <Link href="/workspace?test=1" aria-current={includeTest ? "page" : undefined}>
              {includeTest ? "Hide test records" : "Include test records"}
            </Link>
          </nav>
        }
      />
      {includeTest && (
        <Notice tone="test" title="Test records are included">
          Counts and lists below include records flagged as test data (by the record or its company). Revenue never includes them.
        </Notice>
      )}

      {/* ---- What needs attention ------------------------------------------ */}
      <section className={s.attention} aria-label="Needs attention">
        <Card title="Needs a decision" id="needs-title" count={decisions.length} countTone={decisions.length ? "attention" : undefined}>
          {decisions.length ? (
            attentionList(decisions)
          ) : (
            <Empty title="Nothing waiting on you" guidance="Proposals awaiting approval, agreements ready to execute, authority requests and scope changes appear here." compact />
          )}
        </Card>
        <Card title="Problems and follow-ups" id="problems-title" count={problems.length}>
          {problems.length ? (
            attentionList(problems)
          ) : (
            <Empty title="No open problems" guidance="Blocked engagements, critical risks, missed milestones, failed automations and security gaps appear here." compact />
          )}
        </Card>
      </section>

      {/* ---- Commercial ------------------------------------------------------ */}
      <section className={s.dimension} aria-labelledby="commercial-title">
        <header className={s.dimHead}>
          <h2 id="commercial-title">Commercial</h2>
          <p>Where revenue comes from and what is closest to conversion.</p>
        </header>
        <StatGrid cols={6} label="Commercial figures">
          <Stat label="Qualified pipeline" value={c.qualifiedOpen} hint={hasEstimate ? `Estimates ${money(c.qualifiedEstimate.low)}–${money(c.qualifiedEstimate.high)}` : "Open past first review"} href={`/workspace/opportunities?stage=open${testQ}`} emphasis />
          <Stat label="New inquiries (7 d)" value={c.newInquiries7d} hint="Duplicates excluded" href={`/workspace/opportunities?stage=new${testQ}`} />
          <Stat label="Proposals awaiting review" value={c.inReview} tone={c.inReview ? "attention" : undefined} hint="Submitted for approval" href="/workspace/proposals?status=in_review" />
          <Stat label="Awaiting client response" value={c.awaitingResponse} hint={c.changesRequested ? `${c.changesRequested} with changes requested` : "Shared or viewed"} href="/workspace/proposals?status=shared" />
          <Stat label="Accepted, awaiting signature" value={c.acceptedProposals} hint={`${c.outForSignature} out for signature`} href="/workspace/agreements?status=out_for_signature" />
          <Stat label="Signed agreements" value={c.signedAgreements} tone={c.signedAgreements ? "positive" : undefined} hint="Executed with evidence" href="/workspace/agreements?status=executed" />
        </StatGrid>

        <div aria-labelledby="revenue-title" role="group" className={s.revenue}>
          <h3 id="revenue-title" className={s.h3}>
            Revenue
          </h3>
          <StatGrid cols={5} label="Revenue">
            <Stat label="Contracted" value={money(r.contracted)} hint="Executed agreements, one-time" href="/workspace/agreements?status=executed" />
            <Stat label="Invoiced" value={money(r.invoiced)} hint="Issued and paid invoices" href={can("invoice.read") ? "/workspace/billing" : undefined} />
            <Stat label="Collected" value={money(r.collected)} tone={r.collected ? "positive" : undefined} hint="Paid invoices" href={can("invoice.read") ? "/workspace/billing" : undefined} />
            <Stat label="Outstanding" value={money(r.outstanding)} tone={r.outstanding ? "attention" : undefined} hint="Issued, unpaid" href={can("invoice.read") ? "/workspace/billing" : undefined} />
            <Stat label="Recurring / month" value={money(r.recurringMonthly)} hint="Monthly lines in executed agreements" href="/workspace/agreements?status=executed" />
          </StatGrid>
          <p className={s.note}>
            Not revenue: {money(r.proposed)} in shared proposals and {money(r.accepted)} accepted but not yet signed. Revenue always excludes test records. No payment provider is connected unless Integrations says so; invoices and payments are recorded here by people with authority.
          </p>
        </div>

        <div className={s.grid}>
          <Card title="Opportunities by stage" meta={`${openTotal} open`} action={<Link href="/workspace/pipeline" className={s.more}>Open pipeline</Link>}>
            {openTotal ? (
              <div className={s.bars}>
                {open.map((p) => (
                  <BarRow key={p.stage} label={p.name} value={p.count} max={maxStage} href={`/workspace/opportunities?stage=${p.stage}${testQ}`} />
                ))}
              </div>
            ) : (
              <Empty title="No open opportunities" guidance="Inquiries from the website create opportunities automatically. Check that the inquiry form is live and that alerts reach someone." action={{ href: "/workspace/opportunities", label: "Open opportunities" }} />
            )}
            {(c.estimatedPipeline.low > 0 || c.estimatedPipeline.high > 0) && (
              <p className={s.note}>
                Operator estimates on open opportunities: {money(c.estimatedPipeline.low)}–{money(c.estimatedPipeline.high)}. Estimates, not forecasts.
              </p>
            )}
          </Card>
          <Card title="Closest to conversion" action={<Link href={`/workspace/opportunities?stage=open&sort=stage${testQ}`} className={s.more}>All open</Link>}>
            {cc.closest.length ? (
              <RecordList
                items={cc.closest.map((o) => ({
                  href: `/workspace/opportunities/${o.id}`,
                  title: `${o.ref} · ${o.title}`,
                  detail: `${o.company} · ${o.stageName}${o.next_action ? ` · Next: ${o.next_action}` : ""}`,
                  meta: o.value_low || o.value_high ? `${money(o.value_low)}–${money(o.value_high)}` : `in stage ${ago(o.stage_changed_at)}`,
                  test: o.test,
                }))}
              />
            ) : (
              <Empty title="Nothing past first review" guidance="Opportunities appear here once they are qualified. Review new inquiries and qualify the ones worth a conversation." action={{ href: `/workspace/opportunities?stage=new${testQ}`, label: "Review new inquiries" }} />
            )}
          </Card>
          <Card title="Acquisition sources" meta="All opportunities, by source">
            {cc.sources.length ? (
              <div className={s.bars}>
                {cc.sources.map((src) => (
                  <BarRow key={src.source} label={src.source} value={src.count} max={maxSource} display={`${src.count} · ${src.won} won`} href={`/workspace/opportunities?source=${encodeURIComponent(src.source)}${testQ}`} />
                ))}
              </div>
            ) : (
              <Empty title="No sources yet" guidance="Attribution is captured from every inquiry (referrer and campaign parameters)." />
            )}
          </Card>
        </div>
      </section>

      {/* ---- Delivery -------------------------------------------------------- */}
      <section className={s.dimension} aria-labelledby="delivery-title">
        <header className={s.dimHead}>
          <h2 id="delivery-title">Delivery</h2>
          <p>Active engagements, their health and what is due.</p>
        </header>
        <StatGrid cols={6} label="Delivery figures">
          <Stat label="Active engagements" value={cc.operations.activeProjects} hint="Onboarding or active" href="/workspace/projects" emphasis />
          <Stat label="On track" value={d.health.on_track} tone={d.health.on_track ? "positive" : undefined} href="/workspace/projects" />
          <Stat label="At risk" value={d.health.at_risk} tone={d.health.at_risk ? "attention" : undefined} href="/workspace/projects" />
          <Stat label="Blocked" value={d.health.blocked} tone={d.health.blocked ? "critical" : undefined} href="/workspace/projects" />
          <Stat label="Awaiting client approval" value={cc.operations.awaitingClientApproval} hint={`${cc.operations.openClientOnboarding} onboarding items with clients`} href="/workspace/projects" />
          <Stat label="Overdue deliverables" value={d.overdueDeliverables} tone={d.overdueDeliverables ? "critical" : undefined} hint={`${d.overdueMilestoneCount} milestones past due`} href="/workspace/projects" />
        </StatGrid>
        <div className={s.grid}>
          <Card title="Engagements at risk" count={d.atRisk.length} countTone={d.atRisk.length ? "attention" : undefined}>
            {d.atRisk.length ? (
              <RecordList items={d.atRisk.map((p) => ({ href: `/workspace/projects/${p.id}`, tone: p.health === "blocked" ? "critical" : "attention", title: `${p.ref} · ${p.name}`, detail: `${p.company} · ${p.why.join(" · ")}`, test: p.test }))} />
            ) : cc.operations.activeProjects ? (
              <Empty title="No engagement at risk" guidance="Projects marked at risk or blocked, with a high or critical open risk, or with a missed milestone appear here." compact />
            ) : (
              <Empty title="No active engagements" guidance="Projects start automatically when an agreement is executed with signature evidence." action={{ href: "/workspace/agreements", label: "Agreements" }} compact />
            )}
          </Card>
          <Card title="Upcoming milestones" meta="Next 14 days">
            {d.upcomingMilestones.length ? (
              <RecordList items={d.upcomingMilestones.map((m) => ({ href: `/workspace/projects/${m.project_id}`, title: m.name, detail: `${m.project} · ${m.company}`, meta: day(m.due_at) }))} />
            ) : (
              <Empty title="Nothing due in the next two weeks" guidance="Set due dates on project milestones to see them here." compact />
            )}
            {d.overdueMilestones.length > 0 && (
              <>
                <h3 className={s.subhead}>Past due</h3>
                <RecordList items={d.overdueMilestones.map((m) => ({ href: `/workspace/projects/${m.project_id}`, tone: "critical", title: m.name, detail: m.project, meta: day(m.due_at) }))} />
              </>
            )}
          </Card>
          <Card title="Open risks" count={d.openRisks} meta={d.openRisks ? `${d.riskCounts.critical} critical · ${d.riskCounts.high} high` : undefined}>
            {d.risks.length ? (
              <RecordList items={d.risks.map((rk) => ({ href: `/workspace/projects/${rk.project_id}`, tone: SEVERITY_TONE[rk.severity], title: rk.title, detail: rk.project, meta: rk.severity }))} />
            ) : (
              <Empty title="No open risks recorded" guidance="Delivery leads record risks on the project page; high and critical ones surface here." compact />
            )}
          </Card>
        </div>
      </section>

      {/* ---- Intelligence ---------------------------------------------------- */}
      <section className={s.dimension} aria-labelledby="intelligence-title">
        <header className={s.dimHead}>
          <h2 id="intelligence-title">Intelligence</h2>
          <p>Recent findings from audits, briefs and AI runs.</p>
        </header>
        {!cc.intelligence.connected && (
          <Notice tone={cc.intelligence.provider === "test" ? "test" : "info"} title={cc.intelligence.provider === "test" ? "Test AI provider" : "No AI provider connected"}>
            {cc.intelligence.provider === "test"
              ? "A deterministic test provider is configured. Its output is labelled and is never presented as AI analysis."
              : "Qualification, planning and drafting use labelled rules-based methods. Nothing on this page is AI output."}{" "}
            {can("integrations.read") && <Link href="/workspace/integrations">Integrations</Link>}
          </Notice>
        )}
        <div className={s.grid}>
          <Card title="Website audits" action={can("intelligence.run") ? <Link href="/workspace/intelligence" className={s.more}>Intelligence</Link> : undefined}>
            {cc.intelligence.audits.length ? (
              <RecordList
                items={cc.intelligence.audits.map((a) => ({
                  href: a.opportunity_id ? `/workspace/opportunities/${a.opportunity_id}/audit/${a.id}` : "/workspace/opportunities",
                  tone: a.status === "completed" ? "positive" : "critical",
                  title: a.company ?? a.url,
                  detail: a.status === "completed" ? (a.summary ?? "Completed") : `Audit ${a.status}`,
                  meta: ago(a.completed_at ?? a.requested_at),
                }))}
              />
            ) : (
              <Empty title="No audits yet" guidance="Public website audits run from an opportunity and feed qualification as verified evidence." compact />
            )}
          </Card>
          <Card title="Briefs">
            {cc.intelligence.briefs.length ? (
              <RecordList items={cc.intelligence.briefs.map((b) => ({ href: `/workspace/opportunities/${b.opportunity_id}`, title: `${b.ref} · ${b.kind.replace(/_/g, " ")} v${b.version}`, detail: `${b.title} · ${b.source === "ai" ? "AI-generated" : b.source === "edited" ? "Edited by a person" : "Rules-based"}`, meta: ago(b.created_at) }))} />
            ) : (
              <Empty title="No briefs yet" guidance="Briefs prepared for opportunities appear here with their source: rules, AI or edited by a person." compact />
            )}
          </Card>
          <Card title="AI runs" meta="Last 30 days">
            {cc.intelligence.runs30d.total ? (
              <dl className={s.kv}>
                <div>
                  <dt>Runs</dt>
                  <dd>{cc.intelligence.runs30d.total}</dd>
                </div>
                <div>
                  <dt>Succeeded</dt>
                  <dd>{cc.intelligence.runs30d.ok}</dd>
                </div>
                <div>
                  <dt>Failed, refused or blocked</dt>
                  <dd>{cc.intelligence.runs30d.failed}</dd>
                </div>
                <div>
                  <dt>Provider cost</dt>
                  <dd>{new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(cc.intelligence.runs30d.costMicros / 1e6)}</dd>
                </div>
              </dl>
            ) : (
              <Empty title="No AI runs recorded" guidance={cc.intelligence.connected ? "Runs appear here when intelligence tasks are used." : "None can run until a provider is connected."} compact />
            )}
          </Card>
        </div>
      </section>

      {/* ---- Executive authority -------------------------------------------- */}
      <section className={s.dimension} aria-labelledby="executive-title">
        <header className={s.dimHead}>
          <h2 id="executive-title">Executive authority</h2>
          <p>Material actions, scope changes, exceptions and security.</p>
        </header>
        <StatGrid cols={4} label="Executive figures">
          <Stat label="Authority requests" value={x.authority.length} tone={x.authority.length ? "attention" : undefined} hint="Pending a decision" href="/workspace/settings" />
          <Stat label="Draft invoices" value={x.financial.draftInvoices.count} hint={x.financial.draftInvoices.count ? `${money(x.financial.draftInvoices.cents)} awaiting issue` : "Issuing is a material action"} href={can("invoice.read") ? "/workspace/billing" : undefined} />
          <Stat label="Overdue invoices" value={x.financial.overdueInvoices.count} tone={x.financial.overdueInvoices.count ? "critical" : undefined} hint={x.financial.overdueInvoices.count ? `${money(x.financial.overdueInvoices.cents)} past due` : "Issued and past due"} href={can("invoice.read") ? "/workspace/billing" : undefined} />
          <Stat label="Security concerns" value={securityCount} tone={securityCount ? "critical" : "positive"} hint="MFA, failed checks, dead events" href={x.security.noMfa.length ? "/workspace/account/security" : can("integrations.read") ? "/workspace/integrations" : undefined} />
        </StatGrid>
        <div className={s.grid}>
          <Card title="Scope changes" count={x.scopeChanges.length}>
            {x.scopeChanges.length ? (
              <RecordList items={x.scopeChanges.map((cr) => ({ href: `/workspace/projects/${cr.project_id}`, tone: "attention", title: `${cr.ref} · ${cr.title}`, detail: `${cr.project} · requested by the ${cr.requested_side}`, meta: cr.amount_cents != null ? money(cr.amount_cents) : undefined }))} />
            ) : (
              <Empty title="No scope changes proposed" guidance="Change requests on active projects wait here for a decision by founder or executive." compact />
            )}
          </Card>
          <Card title="Exceptions" meta="Last 30 days">
            {x.exceptions.length || x.voidedAgreements ? (
              <>
                {x.exceptions.length > 0 && <RecordList items={x.exceptions.map((e) => ({ href: e.opportunity_id ? `/workspace/opportunities/${e.opportunity_id}` : "/workspace/opportunities", tone: "attention", title: e.summary, detail: `Stage moved past unmet checks by ${e.actor_label}`, meta: ago(e.at) }))} />}
                {x.voidedAgreements > 0 && (
                  <p className={s.note}>
                    <Link href="/workspace/agreements?status=void">
                      {x.voidedAgreements} agreement{x.voidedAgreements === 1 ? "" : "s"} voided
                    </Link>{" "}
                    in the last 30 days.
                  </p>
                )}
              </>
            ) : (
              <Empty title="No exceptions recorded" guidance="Stage moves that skip a required check, and voided agreements, appear here with who made them." compact />
            )}
          </Card>
          <Card title="Security" count={securityCount} countTone={securityCount ? "attention" : undefined}>
            {securityCount ? (
              <RecordList
                items={[
                  ...x.security.noMfa.map((u) => ({ href: "/workspace/account/security", tone: "critical" as StatusTone, title: `${u.name} has no MFA`, detail: `${u.staff_role === "founder" ? "Founder" : "Executive"} account; MFA protects material actions` })),
                  ...x.security.failedChecks.map((f) => ({ href: "/workspace/integrations", tone: "critical" as StatusTone, title: `Integration check failed: ${f.integration}`, detail: f.detail ?? "", meta: ago(f.checked_at) })),
                  ...(x.security.deadEvents ? [{ href: "/workspace/automation", tone: "critical" as StatusTone, title: `${x.security.deadEvents} dead-lettered event${x.security.deadEvents === 1 ? "" : "s"}`, detail: "Retries exhausted; review and retry" }] : []),
                ]}
              />
            ) : (
              <Empty title="No security concerns" guidance="Privileged accounts without MFA, failed integration checks and dead-lettered events appear here." compact />
            )}
          </Card>
        </div>
      </section>

      {/* ---- Operations ------------------------------------------------------ */}
      <section className={s.dimension} aria-labelledby="operations-title">
        <header className={s.dimHead}>
          <h2 id="operations-title">Workforce and operations</h2>
          <p>What the workforce is doing and how automation is running.</p>
        </header>
        <div className={s.grid}>
          <Card title="Workforce" meta={`${cc.workforce.completed7d} completed in 7 d`}>
            <div className={s.stack}>
            <StatGrid cols={3} label="Assignments">
              <Stat label="Open assignments" value={cc.workforce.queued} hint="Queued or in progress" />
              <Stat label="Blocked" value={cc.workforce.blocked} tone={cc.workforce.blocked ? "attention" : undefined} />
              <Stat label="Failed" value={cc.workforce.failed} tone={cc.workforce.failed ? "critical" : undefined} />
            </StatGrid>
            {cc.workforce.active.length ? (
              <RecordList
                items={cc.workforce.active.map((a) => ({
                  href: a.project_id ? `/workspace/projects/${a.project_id}` : a.opportunity_id ? `/workspace/opportunities/${a.opportunity_id}` : "/workspace/automation",
                  tone: a.status === "blocked" ? "attention" : "progress",
                  title: a.title,
                  detail: `${a.adapter} · ${a.capability} · ${a.status.replace(/_/g, " ")}`,
                  meta: ago(a.updated_at),
                }))}
              />
            ) : (
              <Empty title="No open assignments" guidance="Assignments are created from projects and recorded for people until a workforce provider is connected." compact />
            )}
            </div>
          </Card>
          <Card title="Automation" action={can("events.manage") ? <Link href="/workspace/automation" className={s.more}>Automations</Link> : undefined}>
            <StatGrid cols={3} label="Events">
              <Stat label="Processed (7 d)" value={cc.automation.processed7d} href={can("events.manage") ? "/workspace/automation" : undefined} />
              <Stat label="Retrying" value={cc.automation.failedEvents} tone={cc.automation.failedEvents ? "attention" : undefined} href={can("events.manage") ? "/workspace/automation" : undefined} />
              <Stat label="Dead-lettered" value={cc.automation.deadEvents} tone={cc.automation.deadEvents ? "critical" : undefined} href={can("events.manage") ? "/workspace/automation" : undefined} />
            </StatGrid>
            <p className={s.note}>Overdue tasks: {cc.operations.overdueTasks}. <Link href="/workspace/tasks">Open tasks</Link></p>
          </Card>
          <Card title="What changed">
            {cc.recent.length ? (
              <ul className={s.feed} role="list">
                {cc.recent.map((a, i) => (
                  <li key={i}>
                    <time dateTime={a.at}>{ago(a.at)}</time>
                    {a.opportunity_id ? <Link href={`/workspace/opportunities/${a.opportunity_id}`}>{a.summary}</Link> : a.project_id ? <Link href={`/workspace/projects/${a.project_id}`}>{a.summary}</Link> : <span>{a.summary}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="Nothing recorded yet" guidance="Milestones in the commercial and delivery lifecycle appear here as they happen." compact />
            )}
          </Card>
        </div>
      </section>
    </div>
  );
}
