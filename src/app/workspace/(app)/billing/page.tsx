import type { Metadata } from "next";
import Link from "next/link";
import type { Tone } from "@/portal/status";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan, STAFF_LABEL } from "@/server/auth/roles";
import { PAYMENT_STATE_LABEL, paymentProvider, revenue, type PaymentState } from "@/server/billing";
import { webhookStatus } from "@/server/webhooks";
import { policies } from "@/server/policy";
import { Empty, PageHead, Status } from "@/components/portal/ui";
import { Card, Notice, Pill, Table } from "@/components/workspace/ui";
import { ActionForm, Field, Select } from "@/components/workspace/forms";
import { ago, day, money } from "@/components/workspace/format";
import { denied } from "@/components/workspace/delivery/parse";
import { NoAccess } from "@/components/workspace/delivery/NoAccess";
import { billingOptions, invoiceLedger, type LedgerRow } from "@/components/workspace/billing/queries";
import { billingSchedules, CADENCE_LABEL, today } from "@/server/payments/schedule";
import { reconciliation, type ReconCategory } from "@/server/payments/reconciliation";
import { bankTransferInstructions, effectivePaymentMethods, PAYMENT_METHODS_LABEL } from "@/server/payments/bank-transfer";
import s from "@/components/workspace/automation/ops.module.css";
import {
  cancelScheduleItemAction,
  createInvoiceAction,
  createMilestoneInvoiceAction,
  createPlanAction,
  createRetainerInvoiceAction,
  creditInvoiceAction,
  issueInvoiceAction,
  linkScheduleItemAction,
  raiseScheduleItemAction,
  setPlanStatusAction,
  recordPaymentAction,
  sendHostedInvoiceAction,
  syncInvoiceAction,
  voidInvoiceAction,
} from "./actions";

export const metadata: Metadata = { title: "Billing" };

const STATUS: Record<string, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "quiet" },
  issued: { label: "Issued, unpaid", tone: "attention" },
  paid: { label: "Paid", tone: "positive" },
  void: { label: "Void", tone: "quiet" },
};
const STATE_TONE: Record<PaymentState, Tone> = { open: "attention", recorded: "positive", paid: "positive", failed: "blocked", partially_refunded: "attention", refunded: "quiet", void: "quiet" };
const PROVIDER_LABEL: Record<string, string> = { manual: "Manual", stripe: "Stripe", stripe_test: "Stripe (test mode)" };
const RECON: Record<ReconCategory, { label: string; tone: Tone }> = { paid: { label: "Paid", tone: "positive" }, unpaid: { label: "Unpaid", tone: "attention" }, overdue: { label: "Overdue", tone: "blocked" }, mismatched: { label: "Mismatched", tone: "blocked" } };
const PLAN_TONE: Record<string, Tone> = { active: "positive", paused: "attention", cancelled: "quiet" };
const ITEM_TONE: Record<string, Tone> = { scheduled: "attention", invoiced: "positive", cancelled: "quiet" };

/**
 * Revenue, classified strictly, and the invoice record. With Stripe
 * configured, drafts can be issued as hosted invoices the client pays on
 * Stripe's page; payment state arrives only through verified webhooks.
 * Nothing here charges a card or refunds.
 */
export default async function Billing({ searchParams }: { searchParams: Promise<{ page?: string; compare?: string }> }) {
  const staff = await requireStaff("invoice.read").catch(denied);
  if ("error" in staff) return <NoAccess title="Billing" needs="invoice.read" />;
  const sp = await searchParams;
  const page = Math.max(1, Math.min(500, Number.parseInt(sp.page ?? "1", 10) || 1));
  const db = await requireDb();
  const canWrite = staffCan(staff.role, "invoice.write");
  const provider = paymentProvider();
  const bankConfigured = bankTransferInstructions() !== null;
  const compare = sp.compare === "1" && provider.connected;
  const [r, ledger, options, pol, sync, sched, rec] = await Promise.all([
    revenue(db),
    invoiceLedger(db, staff, page),
    billingOptions(db, staff),
    policies(db),
    webhookStatus(db, "stripe"),
    billingSchedules(db, staff),
    reconciliation(db, staff, { compareProvider: compare }),
  ]);
  const linkable = sched.items.filter((i) => i.status === "scheduled" && !i.milestoneId && i.projectId).map((i) => i.projectId!);
  const projectMilestones = linkable.length
    ? await db.all<{ id: string; name: string; project_id: string; status: string }>(`SELECT id, name, project_id, status FROM milestones WHERE project_id IN (${linkable.map(() => "?").join(",")}) ORDER BY position`, Array.from(new Set(linkable)))
    : [];
  const attention = rec.rows.filter((x) => x.category === "mismatched" || x.category === "overdue");
  const p = (a: string) => pol.find((x) => x.action === a)!;
  const who = (a: string) => {
    const x = p(a);
    if (x.mode === "deny") return "Not enabled";
    if (x.mode === "auto") return "Any role with invoice access";
    return x.approvers.map((role) => STAFF_LABEL[role]).join(", ") || "Nobody configured";
  };
  const nowMs = Date.now();
  const thisMonth = new Date().toISOString().slice(0, 7);

  const revenueFigures: [string, number, string][] = [
    ["Contracted", r.contracted, "Executed agreements, one-time lines"],
    ["Invoiced", r.invoiced, "Issued and paid invoices"],
    ["Collected", r.collected, "Provider-confirmed or recorded payments"],
    ["Outstanding", r.outstanding, "Issued, not yet paid"],
    ["Refunded", r.refunded, "Refunds made in the provider, reported separately"],
    ["Credited", r.credited, "Credit notes, reported separately; outstanding is net of them"],
    ["Recurring / month", r.recurring, "Monthly lines in executed agreements"],
  ];

  const actionsFor = (i: LedgerRow) => {
    if (!canWrite) return <span className={s.faint}>—</span>;
    const stripeHosted = i.provider.startsWith("stripe") && i.provider_ref;
    const unpaid = (i.status === "draft" || i.status === "issued") && i.amount_paid_cents === 0;
    const items = [
      i.status === "draft" && provider.connected && (
        <ActionForm
          key="send"
          action={sendHostedInvoiceAction}
          submit={provider.mode === "test" ? "Issue payment page (test)" : "Issue payment page"}
          inline
          hidden={{ invoiceId: i.id }}
          confirm={`Issue ${i.number} as a Stripe hosted invoice${provider.mode === "test" ? " in test mode" : ""}? The client pays on Stripe's page; nothing is charged by this system.`}
        >
          <Select
            label="Client can pay by"
            name="methods"
            defaultValue="both"
            options={[
              { value: "both", label: PAYMENT_METHODS_LABEL.both },
              { value: "stripe", label: `${PAYMENT_METHODS_LABEL.stripe} only` },
            ]}
          />
        </ActionForm>
      ),
      i.status === "draft" && (
        <ActionForm
          key="issue"
          action={issueInvoiceAction}
          submit={provider.connected ? "Mark issued (bank transfer)" : "Mark issued"}
          inline
          hidden={{ invoiceId: i.id }}
          confirm={`Mark ${i.number} as issued for payment by bank transfer? The client sees the bank-transfer details${bankConfigured ? "" : " (none are configured: they are asked to contact you)"} with ${i.number} as the reference. Nothing is charged.`}
        />
      ),
      i.status === "issued" && (
        <ActionForm key="pay" action={recordPaymentAction} submit="Record payment" inline hidden={{ invoiceId: i.id }}>
          <Field label="Payment reference" name="reference" required placeholder="Bank or accounting ref" />
        </ActionForm>
      ),
      stripeHosted && provider.connected && i.status !== "void" && <ActionForm key="sync" action={syncInvoiceAction} submit="Sync from Stripe" variant="ghost" inline hidden={{ invoiceId: i.id }} />,
      (i.status === "issued" || i.status === "paid") && (
        <details key="credit" className={s.disclose}>
          <summary>Credit</summary>
          <div>
            <ActionForm action={creditInvoiceAction} submit="Issue credit note" hidden={{ invoiceId: i.id }} confirm={`Credit ${i.number}?${stripeHosted ? " A Stripe credit note is created; no money moves and nothing is refunded." : " Record the matching credit note in your accounting system."}`}>
              <Field label="Amount (USD)" name="amount" required />
              <Field label="Reason" name="reason" required />
            </ActionForm>
          </div>
        </details>
      ),
      unpaid && (
        <details key="void" className={s.disclose}>
          <summary>Void</summary>
          <div>
            <ActionForm action={voidInvoiceAction} submit="Void invoice" variant="danger" hidden={{ invoiceId: i.id }} confirm={`Void ${i.number}?${stripeHosted ? " Its Stripe payment page is voided too." : ""}`}>
              <Field label="Reason" name="reason" required />
            </ActionForm>
          </div>
        </details>
      ),
    ].filter(Boolean);
    return items.length ? <div className={s.actions}>{items}</div> : <span className={s.faint}>—</span>;
  };

  return (
    <div className={s.page}>
      <PageHead title="Billing" lead="Revenue computed from records, and every invoice with its provider state. Test companies, test records and Stripe test-mode invoices are excluded from every figure." />

      {!provider.connected ? (
        <Notice tone="warn" title="No payment provider">
          {provider.note} This system has no charge or refund function{p("payment.charge").mode === "deny" && p("payment.refund").mode === "deny" ? ", and both are denied by policy" : ""}. Payments are recorded by someone with authority, with a reference.
        </Notice>
      ) : provider.mode === "test" ? (
        <div className={s.banner} role="note">
          <b>Stripe test mode</b>
          <span>{provider.note} Payment pages show Stripe&apos;s test banner; no real card can be charged.</span>
        </div>
      ) : (
        <Notice tone="info" title="Stripe live mode">
          {provider.note}
        </Notice>
      )}

      <section aria-labelledby="rev-title">
        <h2 id="rev-title" className={s.h2}>
          Revenue
        </h2>
        <dl className={s.metrics}>
          {revenueFigures.map(([label, v, hint]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{money(v, r.currency)}</dd>
              <dd className={s.hint}>{hint}</dd>
            </div>
          ))}
        </dl>
        {r.excludedInvoices > 0 && <p className={s.note}>{r.excludedInvoices} test or test-mode {r.excludedInvoices === 1 ? "invoice is" : "invoices are"} listed below but excluded from these figures.</p>}
      </section>

      <section aria-labelledby="pipe-title">
        <h2 id="pipe-title" className={s.h2}>
          Commercial pipeline — not revenue
        </h2>
        <dl className={`${s.figures} ${s.notRevenue}`}>
          <div>
            <dt>
              <span className={s.figureTag}>Not revenue</span>
              Proposed
            </dt>
            <dd>{money(r.proposed, r.currency)}</dd>
            <dd className={s.figureNote}>
              <small>Approved proposals shared with clients and not yet accepted.</small>
            </dd>
          </div>
          <div>
            <dt>
              <span className={s.figureTag}>Not revenue</span>
              Accepted, not signed
            </dt>
            <dd>{money(r.accepted, r.currency)}</dd>
            <dd className={s.figureNote}>
              <small>Commercially accepted, with no executed agreement yet.</small>
            </dd>
          </div>
        </dl>
        <p className={s.note}>A proposal becomes contracted revenue only when its agreement is recorded as executed with signature evidence.</p>
      </section>

      <Card title="Invoices" count={ledger.total} flush>
        <Table
          head={["Invoice", "Client", "Description", "Amount", "Status", "Provider", "Payment page", "Issued", "Due", "Paid", canWrite ? "Actions" : ""]}
          rows={ledger.rows.map((i) => {
            const st = STATUS[i.status] ?? { label: i.status, tone: "quiet" as Tone };
            const overdue = i.status === "issued" && i.due_at != null && Date.parse(i.due_at) < nowMs;
            const test = i.is_test === 1 || i.company_test === 1;
            return [
              <span key="n" className={s.rowMain}>
                <b className={s.nowrap}>{i.number}</b>
                {test && <Pill tone="test">Test</Pill>}
                {i.kind !== "one_time" && <Pill tone="quiet">{i.kind === "milestone" ? "Milestone" : "Retainer"}</Pill>}
              </span>,
              <span key="c" className={s.rowMain}>
                <Link href={`/workspace/companies/${i.company_id}`}>{i.company_name}</Link>
                {i.project_id && (
                  <Link href={`/workspace/projects/${i.project_id}`} className={`${s.nowrap} ${s.small} ${s.muted}`}>
                    {i.project_ref}
                  </Link>
                )}
              </span>,
              <span key="d" className={s.small}>
                {i.description}
              </span>,
              <span key="a" className={`${s.nowrap} ${s.tnum}`}>
                <b>{money(i.amount_cents, i.currency)}</b>
                {i.amount_refunded_cents > 0 && <span className={`${s.small} ${s.muted}`}> · {money(i.amount_refunded_cents, i.currency)} refunded</span>}
              </span>,
              <span key="s" className={s.rowMain}>
                <Status tone={overdue ? "blocked" : st.tone} label={overdue ? "Overdue" : st.label} />
                {i.payment_state && i.payment_state !== "open" && i.payment_state !== "void" && <Status tone={STATE_TONE[i.payment_state] ?? "quiet"} label={PAYMENT_STATE_LABEL[i.payment_state] ?? i.payment_state} />}
              </span>,
              <span key="pv" className={`${s.small} ${s.nowrap}`}>
                {PROVIDER_LABEL[i.provider] ?? i.provider}
                {i.status !== "draft" && <span className={s.muted}> · {PAYMENT_METHODS_LABEL[effectivePaymentMethods(i.payment_methods, i.provider)]}</span>}
              </span>,
              i.payment_url && i.status !== "void" ? (
                <a key="u" className={s.ext} href={i.payment_url} target="_blank" rel="noopener noreferrer">
                  {i.status === "paid" ? "Receipt" : "Payment page"}
                  <span className={s.srOnly}> for {i.number} (opens Stripe in a new tab)</span>
                </a>
              ) : (
                <span key="u" className={s.faint}>
                  —
                </span>
              ),
              <span key="i" className={s.nowrap}>
                {day(i.issued_at)}
              </span>,
              <span key="du" className={s.nowrap}>
                {day(i.due_at)}
              </span>,
              <span key="pd" className={s.nowrap}>
                {day(i.paid_at)}
              </span>,
              <span key="x">{actionsFor(i)}</span>,
            ];
          })}
          empty={
            <div className={s.pad}>
              <Empty title="No invoices recorded" body="Invoices appear here once someone records one, or when an executed agreement's billing schedule drafts one. Drafts are never issued without authority." />
            </div>
          }
        />
        {(page > 1 || ledger.hasMore) && (
          <nav aria-label="Invoice pages" className={`${s.row} ${s.pad}`}>
            {page > 1 ? (
              <Link className={s.ext} href={page === 2 ? "/workspace/billing" : `/workspace/billing?page=${page - 1}`}>
                Newer invoices
              </Link>
            ) : (
              <span />
            )}
            {ledger.hasMore && (
              <Link className={s.ext} href={`/workspace/billing?page=${page + 1}`}>
                Older invoices
              </Link>
            )}
          </nav>
        )}
      </Card>

      <Card title="Reconciliation" count={attention.length}>
        <dl className={s.metrics}>
          {(["paid", "unpaid", "overdue", "mismatched"] as ReconCategory[]).map((k) => (
            <div key={k}>
              <dt>{RECON[k].label}</dt>
              <dd>{rec.totals[k].count}</dd>
              <dd className={s.hint}>{money(rec.totals[k].amountCents, r.currency)}</dd>
            </div>
          ))}
        </dl>
        <p className={s.note}>
          Every issued invoice against what was collected, credited and refunded. {rec.excludedTest > 0 && `${rec.excludedTest} test or test-mode ${rec.excludedTest === 1 ? "invoice is" : "invoices are"} checked but left out of these totals. `}
          {provider.connected ? (
            compare ? (
              `Compared with Stripe: ${rec.providerChecked} hosted ${rec.providerChecked === 1 ? "invoice" : "invoices"} read back.`
            ) : (
              <Link className={s.ext} href="/workspace/billing?compare=1">
                Compare with Stripe (read-only)
              </Link>
            )
          ) : (
            "No payment provider to compare with."
          )}
        </p>
        {rec.providerNote && <Notice tone="warn">{rec.providerNote}</Notice>}
        {attention.length > 0 ? (
          <ul className={s.list} role="list">
            {attention.slice(0, 25).map((x) => (
              <li key={x.id}>
                <div className={s.row}>
                  <span className={s.title}>
                    {x.number} · {x.company} {x.test && <Pill tone="test">Test</Pill>}
                  </span>
                  <Status tone={RECON[x.category].tone} label={RECON[x.category].label} />
                </div>
                <span className={`${s.small} ${s.muted}`}>{x.issues.length ? x.issues.join(" ") : `Due ${day(x.dueAt)}; ${money(x.balanceCents, x.currency)} outstanding.`}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.note}>Nothing overdue or mismatched.</p>
        )}
        {rec.providerEvents.length > 0 && (
          <>
            <h3 className={s.title}>Provider events not applied</h3>
            <ul className={s.list} role="list">
              {rec.providerEvents.slice(0, 10).map((e) => (
                <li key={e.externalId}>
                  <div className={s.row}>
                    <span className={`${s.small} ${s.nowrap}`}>
                      {e.type} · {e.externalId}
                    </span>
                    <Status tone={e.status === "failed" ? "blocked" : "attention"} label={e.status === "failed" ? "Failed" : "No matching invoice"} />
                  </div>
                  <span className={`${s.small} ${s.muted}`}>
                    {e.detail ?? ""} · {ago(e.receivedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <div className={s.grid2}>
        <Card title="Billing schedule" count={sched.items.filter((i) => i.status === "scheduled").length}>
          {sched.items.length ? (
            <ul className={s.list} role="list">
              {sched.items.slice(0, 40).map((i) => {
                const options = projectMilestones.filter((m) => m.project_id === i.projectId);
                return (
                  <li key={i.id}>
                    <div className={s.row}>
                      <span className={s.title}>
                        {i.label} {i.isTest && <Pill tone="test">Test</Pill>}
                      </span>
                      <Status tone={ITEM_TONE[i.status] ?? "quiet"} label={i.status === "invoiced" ? `Invoiced${i.invoiceNumber ? ` · ${i.invoiceNumber}` : ""}` : i.status === "scheduled" ? "Scheduled" : "Cancelled"} />
                    </div>
                    <span className={`${s.small} ${s.muted}`}>
                      {i.company} · {i.agreementRef}
                      {i.projectRef ? ` · ${i.projectRef}` : ""} · {i.amountCents == null ? "Amount to be entered" : money(i.amountCents, i.currency)} ·{" "}
                      {i.milestone ? `on acceptance of “${i.milestone}”${i.milestoneStatus === "done" ? " (accepted)" : ""}` : "not linked to a milestone"}
                    </span>
                    {canWrite && i.status === "scheduled" && (
                      <div className={s.actions}>
                        <ActionForm action={raiseScheduleItemAction} submit="Raise draft now" inline hidden={{ itemId: i.id }} confirm={`Raise “${i.label}” as a draft invoice now?`}>
                          {i.amountCents == null && <Field label="Amount (USD)" name="amount" required />}
                        </ActionForm>
                        {!i.milestoneId && options.length > 0 && (
                          <details className={s.disclose}>
                            <summary>Link to a milestone</summary>
                            <div>
                              <ActionForm action={linkScheduleItemAction} submit="Link" hidden={{ itemId: i.id }}>
                                <Select label="Milestone" name="milestoneId" required options={options.map((m) => ({ value: m.id, label: `${m.name}${m.status === "done" ? " (accepted: raises now)" : ""}` }))} />
                              </ActionForm>
                            </div>
                          </details>
                        )}
                        <details className={s.disclose}>
                          <summary>Cancel</summary>
                          <div>
                            <ActionForm action={cancelScheduleItemAction} submit="Cancel charge" variant="danger" hidden={{ itemId: i.id }}>
                              <Field label="Reason" name="reason" required />
                            </ActionForm>
                          </div>
                        </details>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty title="No scheduled charges" body="When an agreement is executed, each milestone line of its accepted proposal becomes a scheduled charge, drafted as an invoice when the client accepts that milestone." />
          )}
        </Card>

        <Card title="Recurring billing plans" count={sched.plans.filter((p) => p.status === "active").length}>
          {sched.plans.length > 0 && (
            <ul className={s.list} role="list">
              {sched.plans.slice(0, 40).map((pl) => (
                <li key={pl.id}>
                  <div className={s.row}>
                    <span className={s.title}>
                      {pl.label} {pl.isTest && <Pill tone="test">Test</Pill>}
                    </span>
                    <Status tone={PLAN_TONE[pl.status] ?? "quiet"} label={pl.status === "active" ? `Next ${pl.nextInvoiceOn}` : pl.status === "paused" ? "Paused" : "Cancelled"} />
                  </div>
                  <span className={`${s.small} ${s.muted}`}>
                    {pl.company} · {CADENCE_LABEL[pl.cadence]} · {money(pl.amountCents, pl.currency)}
                    {pl.agreementRef ? ` · from ${pl.agreementRef}` : " · entered by staff"}
                    {pl.lastInvoice ? ` · last ${pl.lastInvoice}` : ""}
                  </span>
                  {canWrite && pl.status !== "cancelled" && (
                    <div className={s.actions}>
                      {pl.status === "paused" ? (
                        <ActionForm action={setPlanStatusAction} submit="Resume" inline hidden={{ planId: pl.id, status: "active" }} confirm="Resume from the next cycle date? Paused periods are not billed." />
                      ) : (
                        <details className={s.disclose}>
                          <summary>Pause</summary>
                          <div>
                            <ActionForm action={setPlanStatusAction} submit="Pause plan" hidden={{ planId: pl.id, status: "paused" }}>
                              <Field label="Reason" name="reason" required />
                            </ActionForm>
                          </div>
                        </details>
                      )}
                      <details className={s.disclose}>
                        <summary>Cancel</summary>
                        <div>
                          <ActionForm action={setPlanStatusAction} submit="Cancel plan" variant="danger" hidden={{ planId: pl.id, status: "cancelled" }}>
                            <Field label="Reason" name="reason" required />
                          </ActionForm>
                        </div>
                      </details>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
          {canWrite && options.companies.length > 0 ? (
            <ActionForm action={createPlanAction} submit="Create billing plan">
              <Select label="Client" name="companyId" required options={options.companies.map((c) => ({ value: c.id, label: `${c.name}${c.is_test ? " (test)" : ""}` }))} />
              <Select label="Project (optional)" name="projectId" options={[{ value: "", label: "No project" }, ...options.projects.map((pr) => ({ value: pr.id, label: `${pr.ref} · ${pr.company_name}` }))]} />
              <Field label="What it covers" name="label" required />
              <Field label="Amount per cycle (USD)" name="amount" required />
              <Select label="Cadence" name="cadence" required options={Object.entries(CADENCE_LABEL).map(([value, label]) => ({ value, label }))} />
              <Field label="First invoice date" name="startOn" type="date" required defaultValue={today()} />
            </ActionForm>
          ) : (
            !sched.plans.length && <Empty title="No recurring plans" body="An executed agreement's monthly lines become a plan automatically; plans can also be entered for a client here." />
          )}
          <p className={s.note}>Each cycle drafts one invoice per period from the scheduled event runner; someone with issuing authority issues it, manually or as a hosted payment page. No subscription is created and no card is stored or charged.</p>
        </Card>
      </div>

      <div className={s.grid2}>
        <Card title="Record an invoice">
          {!canWrite ? (
            <Notice>Your role can read billing but not record invoices.</Notice>
          ) : options.companies.length ? (
            <ActionForm action={createInvoiceAction} submit="Record draft invoice" variant="primary">
              <Select label="Client" name="companyId" required options={options.companies.map((c) => ({ value: c.id, label: `${c.name}${c.is_test ? " (test)" : ""}` }))} />
              <Select label="Project (optional)" name="projectId" options={[{ value: "", label: "No project" }, ...options.projects.map((pr) => ({ value: pr.id, label: `${pr.ref} · ${pr.company_name}` }))]} />
              <Field label="Description" name="description" required placeholder="e.g. Phase 1 — discovery and architecture" />
              <Field label="Amount (USD)" name="amount" type="text" required placeholder="2500.00" hint="In dollars; stored exactly in cents." />
              <Field label="Due date (optional)" name="dueAt" type="date" />
            </ActionForm>
          ) : (
            <Empty title="No client organizations yet" body="Invoices are for clients. A company becomes a client when its agreement is executed." />
          )}
        </Card>

        <Card title="Payment sync">
          <ul className={s.list} role="list">
            <li>
              <div className={s.row}>
                <span className={s.title}>Webhook signature secret</span>
                <Status tone={provider.webhook ? "positive" : "attention"} label={provider.webhook ? "Configured" : "Not configured"} />
              </div>
              <span className={`${s.small} ${s.muted}`}>{provider.webhook ? "Stripe events are verified before anything changes." : "Without STRIPE_WEBHOOK_SECRET every webhook is refused, so payments on hosted invoices are not synchronized. Use “Sync from Stripe” on an invoice instead."}</span>
            </li>
            <li>
              <div className={s.row}>
                <span className={s.title}>Last Stripe event</span>
                <span className={`${s.small} ${s.muted}`}>{sync.last ? `${sync.last.type} · ${ago(sync.last.received_at)}` : "None received"}</span>
              </div>
              <span className={`${s.small} ${s.faint} ${s.tnum}`}>
                {sync.processed} processed · {sync.ignored} ignored · {sync.failed} failed
              </span>
              {sync.failed > 0 && <span className={`${s.small} ${s.muted}`}>Failed deliveries are retried by Stripe and processed once; see Automation for details.</span>}
            </li>
          </ul>
          <p className={s.note}>Endpoint: /api/webhooks/stripe (API version 2024-06-20). Events handled: invoice paid, payment failed, invoice voided, charge refunded.</p>
        </Card>

        {canWrite && (
          <Card title="Invoice a milestone">
            {options.milestones.length ? (
              <ActionForm action={createMilestoneInvoiceAction} submit="Record milestone invoice">
                <Select label="Milestone" name="milestoneId" required options={options.milestones.map((m) => ({ value: m.id, label: `${m.ref} · ${m.name} (${m.company_name})` }))} />
                <Field label="Amount (USD)" name="amount" required placeholder="5000.00" />
                <Field label="Due date (optional)" name="dueAt" type="date" />
              </ActionForm>
            ) : (
              <Empty title="No milestones to invoice" body="Client projects' milestones appear here until each has an invoice." />
            )}
          </Card>
        )}

        {canWrite && options.companies.length > 0 && (
          <Card title="Monthly retainer">
            <ActionForm action={createRetainerInvoiceAction} submit="Record retainer invoice">
              <Select label="Client" name="companyId" required options={options.companies.map((c) => ({ value: c.id, label: `${c.name}${c.is_test ? " (test)" : ""}` }))} />
              <Select label="Project (optional)" name="projectId" options={[{ value: "", label: "No project" }, ...options.projects.map((pr) => ({ value: pr.id, label: `${pr.ref} · ${pr.company_name}` }))]} />
              <Field label="Month" name="period" type="month" required defaultValue={thisMonth} />
              <Field label="Amount (USD)" name="amount" required placeholder="1500.00" />
              <Field label="Label (optional)" name="label" placeholder="e.g. Monitoring and tuning" />
            </ActionForm>
            <p className={s.note}>One invoice per client, project and month; recording the same month again changes nothing. No subscription is created and no card is stored.</p>
          </Card>
        )}

        <Card title="Who can do what">
          <ul className={s.list} role="list">
            <li>
              <div className={s.row}>
                <span className={s.title}>Issue or void an invoice</span>
                <Pill>{who("invoice.issue")}</Pill>
              </div>
              <span className={`${s.small} ${s.muted}`}>{p("invoice.issue").why} Includes issuing a hosted payment page.</span>
            </li>
            <li>
              <div className={s.row}>
                <span className={s.title}>Record a payment</span>
                <Pill>{who("invoice.record_payment")}</Pill>
              </div>
              <span className={`${s.small} ${s.muted}`}>{p("invoice.record_payment").why} Requires the reference from your bank or accounting system.</span>
            </li>
            <li>
              <div className={s.row}>
                <span className={s.title}>Charge a card or account</span>
                <Status tone="quiet" label={who("payment.charge")} />
              </div>
              <span className={`${s.small} ${s.muted}`}>Policy: {p("payment.charge").mode === "deny" ? "denied" : p("payment.charge").mode}. This system has no charge function; clients pay hosted invoices themselves.</span>
            </li>
            <li>
              <div className={s.row}>
                <span className={s.title}>Issue a refund</span>
                <Status tone="quiet" label={who("payment.refund")} />
              </div>
              <span className={`${s.small} ${s.muted}`}>Policy: {p("payment.refund").mode === "deny" ? "denied" : p("payment.refund").mode}. Refunds are made by a person in Stripe and recorded here from its webhook; never initiated automatically.</span>
            </li>
          </ul>
          <p className={s.note}>Policies are set by the founder in Settings.</p>
        </Card>
      </div>
    </div>
  );
}
