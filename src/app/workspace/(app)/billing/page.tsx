import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan, STAFF_LABEL } from "@/server/auth/roles";
import { paymentProvider, revenue } from "@/server/billing";
import { policies } from "@/server/policy";
import { Empty, PageHead, Status } from "@/components/portal/ui";
import { Card, Notice, Pill, Table } from "@/components/workspace/ui";
import { ActionForm, Field, Select } from "@/components/workspace/forms";
import { day, money } from "@/components/workspace/format";
import { invoiceOptions, listInvoices } from "@/components/workspace/delivery/queries";
import { invoiceStatus } from "@/components/workspace/delivery/tones";
import { denied } from "@/components/workspace/delivery/parse";
import { NoAccess } from "@/components/workspace/delivery/NoAccess";
import s from "@/components/workspace/delivery/delivery.module.css";
import { createInvoiceAction, issueInvoiceAction, recordPaymentAction } from "./actions";

export const metadata: Metadata = { title: "Billing" };

/**
 * Revenue, classified strictly, and the invoice record. No payment provider
 * is connected, so nothing here charges, refunds or sends.
 */
export default async function Billing() {
  const staff = await requireStaff("invoice.read").catch(denied);
  if ("error" in staff) return <NoAccess title="Billing" needs="invoice.read" />;
  const db = await requireDb();
  const canWrite = staffCan(staff.role, "invoice.write");
  const [r, invoices, options, pol] = await Promise.all([revenue(db), listInvoices(db, staff), invoiceOptions(db, staff), policies(db)]);
  const provider = paymentProvider();
  const p = (a: string) => pol.find((x) => x.action === a)!;
  const who = (a: string) => {
    const x = p(a);
    if (x.mode === "deny") return "Not enabled";
    if (x.mode === "auto") return "Any role with invoice access";
    return x.approvers.map((role) => STAFF_LABEL[role]).join(", ") || "Nobody configured";
  };
  const nowMs = Date.now();

  const revenueFigures: [string, number, string][] = [
    ["Contracted", r.contracted, "Executed agreements, one-time lines"],
    ["Invoiced", r.invoiced, "Issued and paid invoices"],
    ["Collected", r.collected, "Invoices recorded as paid"],
    ["Outstanding", r.outstanding, "Issued, not yet paid"],
    ["Recurring / month", r.recurringMonthly, "Monthly lines in executed agreements"],
  ];

  return (
    <div className={s.page}>
      <PageHead title="Billing" lead="Revenue computed from records, and the invoices the studio has recorded. Test companies are excluded from every figure." />

      <Notice tone="warn" title="No payment provider">
        {provider.note} This system has no charge or refund function{p("payment.charge").mode === "deny" && p("payment.refund").mode === "deny" ? ", and both are denied by policy" : ""}. Payments are recorded by someone with authority, with a reference.
      </Notice>

      <section aria-labelledby="rev-title">
        <h2 id="rev-title" className={s.h2}>
          Revenue
        </h2>
        <dl className={s.figures}>
          {revenueFigures.map(([label, v, hint]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{money(v, r.currency)}</dd>
              <small>{hint}</small>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="pipe-title">
        <h2 id="pipe-title" className={s.h2}>
          Commercial pipeline — not revenue
        </h2>
        <dl className={`${s.figures} ${s.notRevenue}`}>
          <div>
            <span className={s.figureTag}>Not revenue</span>
            <dt>Proposed</dt>
            <dd>{money(r.proposed, r.currency)}</dd>
            <small>Approved proposals shared with clients and not yet accepted.</small>
          </div>
          <div>
            <span className={s.figureTag}>Not revenue</span>
            <dt>Accepted, not signed</dt>
            <dd>{money(r.accepted, r.currency)}</dd>
            <small>Commercially accepted, with no executed agreement yet.</small>
          </div>
        </dl>
        <p className={s.note}>A proposal becomes contracted revenue only when its agreement is recorded as executed with signature evidence.</p>
      </section>

      <Card title="Invoices" count={invoices.length} flush>
        <Table
          head={["Invoice", "Client", "Project", "Description", "Amount", "Status", "Issued", "Due", "Paid", canWrite ? "Action" : ""]}
          rows={invoices.map((i) => {
            const st = invoiceStatus(i.status);
            const overdue = i.status === "issued" && i.due_at != null && Date.parse(i.due_at) < nowMs;
            return [
              <span key="n" className={s.rowMain}>
                <b className={s.nowrap}>{i.number}</b>
                {i.is_test === 1 && <Pill tone="test">Test</Pill>}
              </span>,
              <Link key="c" href={`/workspace/companies/${i.company_id}`}>
                {i.company_name}
              </Link>,
              i.project_id ? (
                <Link key="p" href={`/workspace/projects/${i.project_id}`} className={s.nowrap}>
                  {i.project_ref}
                </Link>
              ) : (
                <span key="p" className={s.faint}>
                  —
                </span>
              ),
              <span key="d" className={s.small}>
                {i.description}
              </span>,
              <b key="a" className={s.nowrap}>
                {money(i.amount_cents, i.currency)}
              </b>,
              <span key="s" className={s.rowMain}>
                <Status tone={overdue ? "blocked" : st.tone} label={overdue ? "Overdue" : st.label} />
              </span>,
              <span key="i" className={s.nowrap}>
                {day(i.issued_at)}
              </span>,
              <span key="du" className={s.nowrap}>
                {day(i.due_at)}
              </span>,
              <span key="pd" className={s.nowrap}>
                {day(i.paid_at)}
              </span>,
              canWrite && i.status === "draft" ? (
                <ActionForm key="x" action={issueInvoiceAction} submit="Mark issued" inline hidden={{ invoiceId: i.id }} confirm={`Mark ${i.number} as issued? Send it through your accounting system; this system does not send it.`} />
              ) : canWrite && i.status === "issued" ? (
                <ActionForm key="x" action={recordPaymentAction} submit="Record payment" inline hidden={{ invoiceId: i.id }}>
                  <Field label="Payment reference" name="reference" required placeholder="Bank or accounting ref" />
                </ActionForm>
              ) : (
                <span key="x" className={s.faint}>
                  —
                </span>
              ),
            ];
          })}
          empty={
            <div className={s.pad}>
              <Empty title="No invoices recorded" body="Invoices appear here once someone records one. Nothing is generated automatically." />
            </div>
          }
        />
      </Card>

      <div className={s.grid2}>
        <Card title="Record an invoice">
          {!canWrite ? (
            <Notice>Your role can read billing but not record invoices.</Notice>
          ) : options.companies.length ? (
            <ActionForm action={createInvoiceAction} submit="Record draft invoice" variant="primary">
              <Select label="Client" name="companyId" required options={options.companies.map((c) => ({ value: c.id, label: `${c.name}${c.is_test ? " (test)" : ""}` }))} />
              <Select label="Project (optional)" name="projectId" options={[{ value: "", label: "No project" }, ...options.projects.map((p) => ({ value: p.id, label: `${p.ref} · ${p.company_name}` }))]} />
              <Field label="Description" name="description" required placeholder="e.g. Phase 1 — discovery and architecture" />
              <Field label="Amount (USD)" name="amount" type="text" required placeholder="2500.00" hint="In dollars; stored exactly in cents." />
              <Field label="Due date (optional)" name="dueAt" type="date" />
            </ActionForm>
          ) : (
            <Empty title="No client organizations yet" body="Invoices are for clients. A company becomes a client when its agreement is executed." />
          )}
        </Card>
        <Card title="Who can do what">
          <ul className={s.list} role="list">
            <li>
              <div className={s.row}>
                <span className={s.title}>Issue an invoice</span>
                <Pill>{who("invoice.issue")}</Pill>
              </div>
              <span className={`${s.small} ${s.muted}`}>{p("invoice.issue").why} Recorded here; sent through your accounting system.</span>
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
              <span className={`${s.small} ${s.muted}`}>Policy: {p("payment.charge").mode === "deny" ? "denied" : p("payment.charge").mode}. {p("payment.charge").why}</span>
            </li>
            <li>
              <div className={s.row}>
                <span className={s.title}>Issue a refund</span>
                <Status tone="quiet" label={who("payment.refund")} />
              </div>
              <span className={`${s.small} ${s.muted}`}>Policy: {p("payment.refund").mode === "deny" ? "denied" : p("payment.refund").mode}. {p("payment.refund").why}</span>
            </li>
          </ul>
          <p className={s.note}>Policies are set by the founder in Settings.</p>
        </Card>
      </div>
    </div>
  );
}
