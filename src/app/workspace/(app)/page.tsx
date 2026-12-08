import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { redirect } from "next/navigation";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { commandCenter } from "@/server/reports";
import { Empty, Icon, PageHead, Status } from "@/components/portal/ui";
import { Card } from "@/components/workspace/ui";
import { ago, money } from "@/components/workspace/format";
import s from "@/components/workspace/command.module.css";

export const metadata: Metadata = { title: "Command center" };

/**
 * The founder's view: decisions first, then problems, then the state of the
 * business. Every figure is computed from records; empty means empty.
 */
export default async function Command({ searchParams }: { searchParams: Promise<{ test?: string }> }) {
  const staff = await requireStaff();
  // Engineers and designers start from delivery, not company finances.
  if (!staffCan(staff.role, "reports.read")) redirect("/workspace/projects");
  const db = await requireDb();
  const includeTest = (await searchParams).test === "1";
  const cc = await commandCenter(db, staff, { includeTest });
  const decisions = cc.attention.filter((a) => a.level === "decision");
  const problems = cc.attention.filter((a) => a.level !== "decision");
  const r = cc.revenue;
  const open = cc.pipeline.filter((p) => !["won", "lost"].includes(p.stage));
  const maxCount = Math.max(1, ...open.map((p) => p.count));

  return (
    <div className={s.page}>
      <PageHead
        eyebrow={includeTest ? "Including test records" : "Live records only"}
        title="Command center"
        lead="Decisions that need your authority, problems that need attention, and the state of the business, computed from what has actually been recorded."
        actions={
          <Link href={includeTest ? "/workspace" : "/workspace?test=1"} className={s.toggle}>
            {includeTest ? "Hide test records" : "Include test records"}
          </Link>
        }
      />

      <section className={s.attention} aria-labelledby="needs-title">
        <Card title="Needs a decision" id="needs-title" count={decisions.length} countTone={decisions.length ? "attention" : undefined} >
          {decisions.length ? (
            <ul className={s.list} role="list">
              {decisions.map((d) => (
                <li key={d.title}>
                  <Link href={d.href}>
                    <Status tone="attention" label="" />
                    <span>
                      <b>{d.title}</b>
                      {d.detail}
                    </span>
                    <Icon name="chevronRight" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="Nothing waiting on you" body="Proposals awaiting approval and agreements ready to execute appear here." />
          )}
        </Card>
        <Card title="Problems and follow-ups" count={problems.length} >
          {problems.length ? (
            <ul className={s.list} role="list">
              {problems.map((d) => (
                <li key={d.title}>
                  <Link href={d.href}>
                    <Status tone={d.level === "problem" ? "blocked" : "progress"} label="" />
                    <span>
                      <b>{d.title}</b>
                      {d.detail}
                    </span>
                    <Icon name="chevronRight" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="No open problems" body="Blocked projects, failed automations and stalled opportunities appear here." />
          )}
        </Card>
      </section>

      <section aria-labelledby="revenue-title">
        <h2 id="revenue-title" className={s.h2}>
          Revenue
        </h2>
        <div className={s.money}>
          {[
            ["Contracted", r.contracted, "Executed agreements"],
            ["Invoiced", r.invoiced, "Issued and paid invoices"],
            ["Collected", r.collected, "Paid invoices"],
            ["Outstanding", r.outstanding, "Issued, unpaid"],
            ["Recurring / month", r.recurringMonthly, "Monthly lines in executed agreements"],
          ].map(([label, v, hint]) => (
            <div key={label as string}>
              <dt>{label}</dt>
              <dd>{money(v as number)}</dd>
              <small>{hint}</small>
            </div>
          ))}
        </div>
        <p className={s.note}>
          Not revenue: {money(r.proposed)} in shared proposals and {money(r.accepted)} accepted but not yet signed. No payment provider is connected; invoices and payments are recorded here by people with authority.
        </p>
      </section>

      <section className={s.grid}>
        <Card title="Pipeline" meta={`${open.reduce((n, p) => n + p.count, 0)} open`} action={<Link href="/workspace/pipeline" className={s.more}>Open pipeline</Link>} >
          {open.some((p) => p.count) ? (
            <ol className={s.funnel} role="list">
              {open.map((p) => (
                <li key={p.stage}>
                  <span>{p.name}</span>
                  <i style={{ inlineSize: `${(p.count / maxCount) * 100}%` }} aria-hidden="true" />
                  <b>{p.count}</b>
                </li>
              ))}
            </ol>
          ) : (
            <Empty title="No open opportunities" body="Inquiries from the website create opportunities here automatically." />
          )}
          {(cc.commercial.estimatedPipeline.low > 0 || cc.commercial.estimatedPipeline.high > 0) && (
            <p className={s.note}>
              Operator estimates on open opportunities: {money(cc.commercial.estimatedPipeline.low)}–{money(cc.commercial.estimatedPipeline.high)}. Estimates, not forecasts.
            </p>
          )}
        </Card>
        <Card title="This week" >
          <dl className={s.stats}>
            <div>
              <dt>New inquiries</dt>
              <dd>{cc.commercial.newInquiries7d}</dd>
            </div>
            <div>
              <dt>Active proposals</dt>
              <dd>{cc.commercial.activeProposals}</dd>
            </div>
            <div>
              <dt>Accepted, awaiting signature</dt>
              <dd>{cc.commercial.acceptedProposals}</dd>
            </div>
            <div>
              <dt>Signed agreements</dt>
              <dd>{cc.commercial.signedAgreements}</dd>
            </div>
            <div>
              <dt>Active projects</dt>
              <dd>{cc.operations.activeProjects}</dd>
            </div>
            <div>
              <dt>Awaiting client approval</dt>
              <dd>{cc.operations.awaitingClientApproval}</dd>
            </div>
            <div>
              <dt>Client onboarding items open</dt>
              <dd>{cc.operations.openClientOnboarding}</dd>
            </div>
            <div>
              <dt>Overdue tasks</dt>
              <dd>{cc.operations.overdueTasks}</dd>
            </div>
          </dl>
        </Card>
        <Card title="Where opportunities come from" >
          {cc.sources.length ? (
            <ul className={s.sources} role="list">
              {cc.sources.map((x) => (
                <li key={x.source}>
                  <span>{x.source}</span>
                  <b>{x.count}</b>
                  <small>{x.won} won</small>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="No sources yet" body="Attribution is captured from every inquiry." />
          )}
        </Card>
        <Card title="Workforce & automation" >
          <dl className={s.stats}>
            <div>
              <dt>Assignments open</dt>
              <dd>{cc.workforce.queued}</dd>
            </div>
            <div>
              <dt>Blocked / failed</dt>
              <dd>
                {cc.workforce.blocked} / {cc.workforce.failed}
              </dd>
            </div>
            <div>
              <dt>Events processed (7 d)</dt>
              <dd>{cc.automation.processed7d}</dd>
            </div>
            <div>
              <dt>Events failing / dead</dt>
              <dd>
                {cc.automation.failedEvents} / {cc.automation.deadEvents}
              </dd>
            </div>
          </dl>
        </Card>
      </section>

      <Card title="What changed" >
        {cc.recent.length ? (
          <ul className={s.feed} role="list">
            {cc.recent.map((a, i) => (
              <li key={i}>
                <time>{ago(a.at)}</time>
                <span>{a.summary}</span>
                {a.opportunity_id ? <Link href={`/workspace/opportunities/${a.opportunity_id}`}>Open</Link> : a.project_id ? <Link href={`/workspace/projects/${a.project_id}`}>Open</Link> : null}
              </li>
            ))}
          </ul>
        ) : (
          <Empty title="Nothing recorded yet" body="Milestones in the commercial and delivery lifecycle appear here as they happen." />
        )}
      </Card>
    </div>
  );
}
