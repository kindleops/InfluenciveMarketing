import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { companyDetail } from "@/server/crm";
import { ENGAGEMENT_LABEL, STAGES } from "@/server/lifecycle";
import { AGREEMENT_LABEL } from "@/server/agreements";
import { trackRecent } from "@/server/recent";
import { companySizes, labelOf } from "@/content/intake";
import { Status } from "@/components/portal/ui";
import { Card, Empty, KV, Notice, PageHeader, Pill, Stat, StatGrid, Table, TestMark } from "@/components/workspace/ui";
import { ActionForm, Field, Select } from "@/components/workspace/forms";
import { ago, day, money, PROPOSAL_TONE, stamp, STAGE_TONE } from "@/components/workspace/format";
import { AGREEMENT_TONE, COMPANY_TONE, PROJECT_TONE, words } from "@/components/workspace/crm/tones";
import { Timeline } from "@/components/workspace/crm/Timeline";
import { STATUS_LABEL } from "@/components/proposals/model";
import { updateCompanyAction } from "../actions";
import { addContactAction } from "../../opportunities/actions";
import s from "@/components/workspace/crm/crm.module.css";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const c = await db.get<{ name: string }>("SELECT name FROM companies WHERE id = ?", [id]);
  return { title: c ? c.name : "Company" };
}

/**
 * A company and its commercial history: every opportunity, proposal,
 * agreement, project and invoice, the people we know there, and the
 * timeline. Figures are counts and recorded amounts; nothing is projected.
 */
export default async function Company({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const d = await companyDetail(db, staff, id);
  if (!d) notFound();
  const { company, contacts, opportunities: opps, proposals, agreements, projects, invoices, activity } = d;
  await trackRecent(db, staff, { kind: "company", id, label: company.name, href: `/workspace/companies/${id}` });
  const canEdit = staffCan(staff.role, "crm.write");
  const isTest = Number(company.is_test) === 1;
  const open = opps.filter((o) => o.stage !== "won" && o.stage !== "lost");
  const won = opps.filter((o) => o.stage === "won").length;
  const accepted = proposals.filter((p) => p.status === "accepted");
  const acceptedTotals = accepted.reduce(
    (t, p) => {
      for (const l of p.priced?.investment?.lines ?? []) {
        if (l.amountCents == null) continue;
        if (l.cadence === "monthly") t.monthly += l.amountCents;
        else t.oneTime += l.amountCents;
      }
      return t;
    },
    { oneTime: 0, monthly: 0 },
  );
  const currency = accepted[0]?.priced?.investment?.currency ?? company.currency ?? "USD";
  const paid = invoices.filter((i) => i.status === "paid");

  return (
    <div className={s.page}>
      <PageHeader
        crumbs={[{ label: "Companies", href: "/workspace/companies" }, { label: company.name }]}
        eyebrow={
          <span className={s.headMeta}>
            <span>{words(company.status)}</span>
            {isTest && <Pill tone="test">Test record</Pill>}
          </span>
        }
        title={company.name}
        lead={company.domain ?? undefined}
        actions={<Status tone={COMPANY_TONE[company.status] ?? "quiet"} label={words(company.status)} />}
      />
      {isTest && (
        <Notice tone="test" title="Test record">
          This company is marked as test data and is excluded from live reporting by default.
        </Notice>
      )}

      <StatGrid cols={4} label="Commercial history">
        <Stat label="Open opportunities" value={open.length} hint={`${opps.length} in total`} />
        <Stat label="Won" value={won} hint="Executed agreements" tone={won ? "positive" : "quiet"} />
        <Stat label="Accepted proposals" value={accepted.length} hint={accepted.length ? `${money(acceptedTotals.oneTime, currency)} one-time${acceptedTotals.monthly ? ` · ${money(acceptedTotals.monthly, currency)}/mo` : ""} as accepted` : "None accepted"} />
        <Stat label="Invoices paid" value={paid.reduce((t, i) => t + Number(i.n), 0)} hint={paid.length ? paid.map((i) => money(Number(i.total ?? 0), i.currency)).join(" · ") : "None recorded"} />
      </StatGrid>

      <div className={s.layout}>
        <div className={s.stack}>
          <Card title="Opportunities" id="opps-title" count={opps.length} flush>
            <Table
              head={["Ref", "Title", "Stage", "Type", "Potential", "Owner", "Updated"]}
              rows={opps.map((o) => {
                const lo = o.value_low == null ? null : Number(o.value_low);
                const hi = o.value_high == null ? null : Number(o.value_high);
                return [
                  <span key="r" className={s.nowrap}>
                    <Link href={`/workspace/opportunities/${o.id}`}>{o.ref}</Link>
                    {Number(o.is_test) === 1 && (
                      <>
                        {" "}
                        <TestMark />
                      </>
                    )}
                  </span>,
                  <span key="t" className={s.cellTitle}>
                    <Link href={`/workspace/opportunities/${o.id}`}>{o.title}</Link>
                    {o.contact && <span className={s.sub}>{o.contact}</span>}
                    {o.stage === "lost" && o.lost_reason && <span className={s.sub}>Closed: {o.lost_reason}</span>}
                  </span>,
                  <Status key="s" tone={STAGE_TONE[o.stage]} label={STAGES[o.stage]?.name ?? o.stage} />,
                  ENGAGEMENT_LABEL[o.engagement_type] ?? o.engagement_type,
                  lo == null && hi == null ? <span key="v" className={s.muted}>—</span> : <span key="v" className={s.num} title={o.value_basis ? `Basis: ${o.value_basis}` : undefined}>{lo != null && hi != null && lo !== hi ? `${money(lo)} – ${money(hi)}` : money(lo ?? hi)}</span>,
                  o.owner ?? <span className={s.muted}>Unassigned</span>,
                  <span key="u" className={s.nowrap}>{ago(o.updated_at)}</span>,
                ];
              })}
              empty={<Empty compact icon="target" title="No opportunities" guidance="Opportunities are created from inquiries." />}
            />
          </Card>

          <Card title="Proposals" id="company-proposals-title" count={proposals.length} flush>
            <Table
              head={["Ref", "Title", "Status", "Version", "Updated"]}
              rows={proposals.map((p) => [
                <span key="r" className={s.nowrap}>
                  <Link href={`/workspace/proposals/${p.id}`}>{p.ref}</Link>
                  {Number(p.is_test) === 1 && (
                    <>
                      {" "}
                      <TestMark />
                    </>
                  )}
                </span>,
                <Link key="t" href={`/workspace/proposals/${p.id}`}>{p.title}</Link>,
                <span key="s">
                  <Status tone={PROPOSAL_TONE[p.status] ?? "quiet"} label={STATUS_LABEL[p.status] ?? p.status} />
                  {p.accepted_at && <span className={s.sub}>Accepted {day(p.accepted_at)}</span>}
                </span>,
                <span key="v" className={s.nowrap}>v{p.current_version}{p.approved_version ? ` · approved v${p.approved_version}` : ""}</span>,
                <span key="u" className={s.nowrap}>{ago(p.updated_at)}</span>,
              ])}
              empty={<Empty compact icon="file" title="No proposals" guidance="Proposals are drafted from an opportunity." />}
            />
          </Card>

          <Card title="Agreements" id="company-agreements-title" count={agreements.length} flush>
            <Table
              head={["Ref", "Title", "Type", "Status", "Executed"]}
              rows={agreements.map((a) => [
                <span key="r" className={s.nowrap}>
                  <Link href={`/workspace/agreements/${a.id}`}>{a.ref}</Link>
                  {Number(a.is_test) === 1 && (
                    <>
                      {" "}
                      <TestMark />
                    </>
                  )}
                </span>,
                a.title,
                AGREEMENT_LABEL[a.kind as keyof typeof AGREEMENT_LABEL] ?? a.kind,
                <Status key="s" tone={AGREEMENT_TONE[a.status] ?? "quiet"} label={words(a.status)} />,
                day(a.executed_at),
              ])}
              empty={<Empty compact icon="file" title="No agreements" guidance="Agreements follow an accepted proposal." />}
            />
          </Card>

          <Card title="Projects" id="projects-title" count={projects.length} flush>
            <Table
              head={["Ref", "Project", "Status", "Health", "Started"]}
              rows={projects.map((p) => [
                <Link key="r" href={`/workspace/projects/${p.id}`}>{p.ref}</Link>,
                <Link key="n" href={`/workspace/projects/${p.id}`}>{p.name}</Link>,
                <Status key="s" tone={PROJECT_TONE[p.status] ?? "quiet"} label={words(p.status)} />,
                <Status key="h" tone={p.health === "on_track" ? "positive" : p.health === "at_risk" ? "attention" : "blocked"} label={words(p.health)} />,
                day(p.started_at),
              ])}
              empty={<Empty compact icon="deliverables" title="No projects" guidance="A project opens when an agreement is executed." />}
            />
          </Card>

          <Card title="Recent activity" id="activity-title">
            <Timeline items={activity} />
          </Card>
        </div>

        <div className={s.stack}>
          <Card title="Profile" id="profile-title">
            <KV
              rows={[
                ["Website", company.website ? <a key="w" href={/^https?:\/\//i.test(company.website) ? company.website : `https://${company.website}`} className={s.link} target="_blank" rel="noopener noreferrer">{company.website}</a> : null],
                ["Domain", company.domain],
                ["Industry", company.industry],
                ["Business model", company.business_model],
                ["Size", company.size_band ? `${labelOf(companySizes, company.size_band)} (self-reported)` : null],
                ["Currency / time zone", `${company.currency} · ${company.timezone}`],
                ["Messages logged", String(d.communications)],
                ["Created", stamp(company.created_at)],
                ["Updated", stamp(company.updated_at)],
              ]}
            />
          </Card>

          <Card title="Edit" id="edit-title">
            {canEdit ? (
              <ActionForm action={updateCompanyAction} submit="Save changes" hidden={{ companyId: company.id }}>
                <Field label="Name" name="name" defaultValue={company.name} required />
                <Field label="Website" name="website" defaultValue={company.website} placeholder="example.com" hint="Changing the website also updates the domain used to match inquiries." />
                <Field label="Industry" name="industry" defaultValue={company.industry} />
                <Field label="Business model" name="businessModel" defaultValue={company.business_model} />
                <Select label="Size" name="sizeBand" defaultValue={company.size_band ?? ""} options={[{ value: "", label: "Not known" }, ...companySizes.map((x) => ({ value: x.id, label: x.label }))]} />
              </ActionForm>
            ) : (
              <p className={s.sub}>Your role can view this company but not edit it.</p>
            )}
          </Card>

          <Card title="Contacts" id="contacts-title" count={contacts.length}>
            <div className={s.stack}>
              {contacts.length ? (
                <ul className={s.items} role="list">
                  {contacts.map((ct) => (
                    <li key={ct.id}>
                      <span className={s.itemHead}>
                        <Link href={`/workspace/contacts/${ct.id}`} className={s.link}>
                          {ct.name}
                        </Link>
                        {ct.role_title && <span className={s.sub}>{ct.role_title}</span>}
                      </span>
                      <span>
                        <a href={`mailto:${ct.email}`} className={s.link}>
                          {ct.email}
                        </a>
                        {ct.phone ? ` · ${ct.phone}` : ""}
                        {Number(ct.opps) > 0 && <span className={s.sub}>{Number(ct.opps)} opportunit{Number(ct.opps) === 1 ? "y" : "ies"}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty compact icon="team" title="No contacts" guidance="Add the people you talk to here." />
              )}
              {canEdit && (
                <details className={s.details}>
                  <summary>Add a contact</summary>
                  <ActionForm action={addContactAction} submit="Add contact" hidden={{ companyId: company.id }}>
                    <Field label="Contact name" name="name" required />
                    <Field label="Contact email" name="email" type="email" required />
                    <Field label="Role" name="roleTitle" />
                    <Field label="Phone" name="phone" type="tel" />
                  </ActionForm>
                </details>
              )}
            </div>
          </Card>

          {invoices.length > 0 && (
            <Card title="Invoices" id="invoices-title">
              <KV rows={invoices.map((i) => [`${words(i.status)} (${Number(i.n)})`, money(Number(i.total ?? 0), i.currency)])} />
              <p className={s.resultMeta} style={{ marginTop: "0.5rem" }}>
                Manual invoice records. <Link href="/workspace/billing" className={s.link}>Billing</Link>
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
