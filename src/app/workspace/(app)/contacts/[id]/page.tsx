import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { contactDetail } from "@/server/crm";
import { ENGAGEMENT_LABEL, STAGES } from "@/server/lifecycle";
import { AGREEMENT_LABEL } from "@/server/agreements";
import { trackRecent } from "@/server/recent";
import { deliveryLabel } from "@/server/comms";
import { Status } from "@/components/portal/ui";
import { Badge, Card, Empty, KV, Notice, PageHeader, Pill, Table, TestMark } from "@/components/workspace/ui";
import { ActionForm, Field } from "@/components/workspace/forms";
import { ago, day, money, PROPOSAL_TONE, stamp, STAGE_TONE } from "@/components/workspace/format";
import { AGREEMENT_TONE, words } from "@/components/workspace/crm/tones";
import { Timeline } from "@/components/workspace/crm/Timeline";
import { STATUS_LABEL } from "@/components/proposals/model";
import { updateContactAction } from "../actions";
import s from "@/components/workspace/crm/crm.module.css";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const c = await db.get<{ name: string }>("SELECT name FROM contacts WHERE id = ?", [id]);
  return { title: c ? c.name : "Contact" };
}

const commTone = (m: { status: string; delivery_state: string | null }): "positive" | "attention" | "critical" | "quiet" =>
  m.delivery_state === "delivered" ? "positive" : m.status === "failed" || m.delivery_state === "bounced" || m.delivery_state === "complained" || m.delivery_state === "failed" ? "critical" : m.status === "blocked" ? "attention" : m.status === "sent" ? "positive" : "quiet";

/** One person: who they are, where they work, and every commercial record they are part of. */
export default async function Contact({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const d = await contactDetail(db, staff, id);
  if (!d) notFound();
  const { contact, company, opportunities, inquiries, communications, portal, proposals, agreements, activity } = d;
  await trackRecent(db, staff, { kind: "contact", id, label: `${contact.name}${company ? ` · ${company.name}` : ""}`, href: `/workspace/contacts/${id}` });
  const isTest = Number(company?.is_test) === 1 || opportunities.some((o) => Number(o.is_test) === 1);
  const canEdit = staffCan(staff.role, "crm.write");

  return (
    <div className={s.page}>
      <PageHeader
        crumbs={[{ label: "Contacts", href: "/workspace/contacts" }, { label: contact.name }]}
        eyebrow={
          <span className={s.headMeta}>
            <span>Contact</span>
            {isTest && <Pill tone="test">Test record</Pill>}
          </span>
        }
        title={contact.name}
        lead={
          <>
            {contact.role_title ? `${contact.role_title}` : "Role not recorded"}
            {company ? (
              <>
                {" · "}
                <Link href={`/workspace/companies/${company.id}`} className={s.link}>
                  {company.name}
                </Link>
              </>
            ) : (
              " · No company"
            )}
          </>
        }
      />
      {isTest && (
        <Notice tone="test" title="Test record">
          This contact belongs to test data and is excluded from live reporting by default.
        </Notice>
      )}

      <div className={s.layout}>
        <div className={s.stack}>
          <Card title="Opportunities" id="contact-opps-title" count={opportunities.length} flush>
            <Table
              head={["Ref", "Title", "Stage", "Type", "Potential", "Owner", "Updated"]}
              rows={opportunities.map((o) => {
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
                  <Link key="t" href={`/workspace/opportunities/${o.id}`}>{o.title}</Link>,
                  <Status key="s" tone={STAGE_TONE[o.stage]} label={STAGES[o.stage]?.name ?? o.stage} />,
                  ENGAGEMENT_LABEL[o.engagement_type] ?? o.engagement_type,
                  lo == null && hi == null ? <span key="v" className={s.muted}>—</span> : <span key="v" className={s.num} title={o.value_basis ? `Basis: ${o.value_basis}` : undefined}>{lo != null && hi != null && lo !== hi ? `${money(lo)} – ${money(hi)}` : money(lo ?? hi)}</span>,
                  o.owner ?? <span className={s.muted}>Unassigned</span>,
                  <span key="u" className={s.nowrap}>{ago(o.updated_at)}</span>,
                ];
              })}
              empty={<Empty compact icon="target" title="Not the contact on any opportunity" guidance="Set this person as the contact from an opportunity's Company intelligence section." />}
            />
          </Card>

          <Card title="Proposals" id="contact-proposals-title" count={proposals.length} flush>
            <Table
              head={["Ref", "Title", "Status", "Version", "Updated"]}
              rows={proposals.map((p) => [
                <Link key="r" href={`/workspace/proposals/${p.id}`}>{p.ref}</Link>,
                <Link key="t" href={`/workspace/proposals/${p.id}`}>{p.title}</Link>,
                <Status key="s" tone={PROPOSAL_TONE[p.status] ?? "quiet"} label={STATUS_LABEL[p.status] ?? p.status} />,
                <span key="v" className={s.nowrap}>v{p.current_version}{p.approved_version ? ` · approved v${p.approved_version}` : ""}</span>,
                <span key="u" className={s.nowrap}>{ago(p.updated_at)}</span>,
              ])}
              empty={<Empty compact icon="file" title="No proposals" guidance="Proposals on this person's opportunities appear here." />}
            />
          </Card>

          <Card title="Agreements" id="contact-agreements-title" count={agreements.length} flush>
            <Table
              head={["Ref", "Title", "Type", "Status", "Executed"]}
              rows={agreements.map((a) => [
                <Link key="r" href={`/workspace/agreements/${a.id}`}>{a.ref}</Link>,
                a.title,
                AGREEMENT_LABEL[a.kind as keyof typeof AGREEMENT_LABEL] ?? a.kind,
                <Status key="s" tone={AGREEMENT_TONE[a.status] ?? "quiet"} label={words(a.status)} />,
                day(a.executed_at),
              ])}
              empty={<Empty compact icon="file" title="No agreements" />}
            />
          </Card>

          <Card title="Communications" id="contact-comms-title" count={communications.length} flush>
            <Table
              head={["When", "Channel", "Purpose", "Status"]}
              rows={communications.map((m) => {
                const st = { label: deliveryLabel(m), tone: commTone(m) };
                return [
                  <span key="w" className={s.nowrap}>{stamp(m.created_at)}</span>,
                  words(m.channel),
                  <span key="p">
                    {words(m.purpose)}
                    {m.subject && <span className={s.sub}>{m.subject}</span>}
                  </span>,
                  <span key="s">
                    <Badge tone={st.tone}>{st.label}</Badge>
                    {m.error && <span className={s.sub}>{m.error}</span>}
                  </span>,
                ];
              })}
              empty={<Empty compact icon="messages" title="No messages to this address" guidance="Nothing has been drafted or sent to this person." />}
            />
          </Card>

          <Card title="Activity" id="contact-activity-title">
            <Timeline items={activity} />
          </Card>
        </div>

        <div className={s.stack}>
          <Card title="Details" id="contact-details-title">
            <KV
              rows={[
                ["Email", <a key="e" href={`mailto:${contact.email}`} className={s.link}>{contact.email}</a>],
                ["Phone", contact.phone],
                ["Role", contact.role_title],
                ["Company", company ? <Link key="c" href={`/workspace/companies/${company.id}`} className={s.link}>{company.name}</Link> : null],
                ["Portal account", portal ? `${words(portal.status)}${portal.last_login_at ? ` · last sign-in ${stamp(portal.last_login_at)}` : " · never signed in"}` : "None"],
                ["Inquiries", inquiries.length ? `${inquiries.length} (latest ${day(inquiries[0].received_at)})` : "None"],
                ["Added", stamp(contact.created_at)],
              ]}
            />
          </Card>
          <Card title="Edit" id="edit-title">
            {canEdit ? (
              <ActionForm action={updateContactAction} submit="Save changes" hidden={{ contactId: contact.id }}>
                <Field label="Name" name="name" defaultValue={contact.name} required />
                <Field label="Role" name="roleTitle" defaultValue={contact.role_title} />
                <Field label="Phone" name="phone" type="tel" defaultValue={contact.phone} />
                <p className={s.resultMeta}>The email address links inquiries to this person and is not edited here.</p>
              </ActionForm>
            ) : (
              <p className={s.sub}>Your role can view this contact but not edit it.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
