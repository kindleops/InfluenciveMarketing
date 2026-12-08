import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import type { CompanyRow, ContactRow } from "@/server/crm";
import { ENGAGEMENT_LABEL, STAGES } from "@/server/lifecycle";
import type { EngagementType, Stage } from "@/server/lifecycle";
import { companySizes, labelOf } from "@/content/intake";
import { Empty, PageHead, Status } from "@/components/portal/ui";
import { Card, KV, Notice, Pill, Table } from "@/components/workspace/ui";
import { ActionForm, Field, Select } from "@/components/workspace/forms";
import { ago, day, stamp, STAGE_TONE } from "@/components/workspace/format";
import { COMPANY_TONE, PROJECT_TONE, words } from "@/components/workspace/crm/tones";
import { Timeline } from "@/components/workspace/crm/Timeline";
import type { TimelineItem } from "@/components/workspace/crm/Timeline";
import { updateCompanyAction } from "../actions";
import s from "@/components/workspace/crm/crm.module.css";

export const metadata: Metadata = { title: "Company" };

export default async function Company({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("crm.read");
  const { id } = await params;
  const db = await requireDb();
  const company = await db.get<CompanyRow>("SELECT * FROM companies WHERE id = ?", [id]);
  if (!company) notFound();

  const [contacts, opps, projects, activity] = await Promise.all([
    db.all<ContactRow>("SELECT * FROM contacts WHERE company_id = ? ORDER BY name", [id]),
    db.all<{ id: string; ref: string; title: string; stage: Stage; engagement_type: EngagementType; updated_at: string; owner: string | null; contact: string | null }>(
      "SELECT o.id, o.ref, o.title, o.stage, o.engagement_type, o.updated_at, u.name AS owner, ct.name AS contact FROM opportunities o LEFT JOIN users u ON u.id = o.owner_id LEFT JOIN contacts ct ON ct.id = o.contact_id WHERE o.company_id = ? ORDER BY o.created_at DESC",
      [id],
    ),
    db.all<{ id: string; ref: string; name: string; status: string; health: string; started_at: string | null }>("SELECT id, ref, name, status, health, started_at FROM projects WHERE company_id = ? ORDER BY created_at DESC", [id]),
    db.all<TimelineItem>("SELECT id, at, actor_kind, actor_label, kind, summary FROM activities WHERE company_id = ? ORDER BY at DESC LIMIT 40", [id]),
  ]);
  const canEdit = staffCan(staff.role, "crm.write");
  const isTest = Number(company.is_test) === 1;

  return (
    <div className={s.page}>
      <PageHead
        eyebrow={
          <span className={s.headMeta}>
            <Link href="/workspace/companies" className={s.clear}>
              Companies
            </Link>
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

      <div className={s.layout}>
        <div className={s.stack}>
          <Card title="Profile" id="profile-title">
            <KV
              rows={[
                ["Name", company.name],
                ["Website", company.website ? <a key="w" href={/^https?:\/\//i.test(company.website) ? company.website : `https://${company.website}`} className={s.link} target="_blank" rel="noopener noreferrer">{company.website}</a> : null],
                ["Domain", company.domain],
                ["Industry", company.industry],
                ["Business model", company.business_model],
                ["Size", company.size_band ? `${labelOf(companySizes, company.size_band)} (self-reported)` : null],
                ["Status", words(company.status)],
                ["Currency / time zone", `${company.currency} · ${company.timezone}`],
                ["Created", stamp(company.created_at)],
                ["Updated", stamp(company.updated_at)],
              ]}
            />
          </Card>

          <Card title="Opportunities" id="opps-title" count={opps.length} flush>
            <Table
              head={["Ref", "Title", "Stage", "Type", "Owner", "Updated"]}
              rows={opps.map((o) => [
                <Link key="r" href={`/workspace/opportunities/${o.id}`}>{o.ref}</Link>,
                <span key="t" className={s.cellTitle}>
                  <Link href={`/workspace/opportunities/${o.id}`}>{o.title}</Link>
                  {o.contact && <span className={s.sub}>{o.contact}</span>}
                </span>,
                <Status key="s" tone={STAGE_TONE[o.stage]} label={STAGES[o.stage]?.name ?? o.stage} />,
                ENGAGEMENT_LABEL[o.engagement_type] ?? o.engagement_type,
                o.owner ?? <span className={s.muted}>Unassigned</span>,
                <span key="u" className={s.nowrap}>{ago(o.updated_at)}</span>,
              ])}
              empty={<Empty icon="target" title="No opportunities" />}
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
              empty={<Empty icon="deliverables" title="No projects" body="A project opens when an agreement is executed." />}
            />
          </Card>

          <Card title="Recent activity" id="activity-title">
            <Timeline items={activity} />
          </Card>
        </div>

        <div className={s.stack}>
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
            {contacts.length ? (
              <ul className={s.items} role="list">
                {contacts.map((c) => (
                  <li key={c.id}>
                    <span className={s.itemHead}>
                      <b>{c.name}</b>
                      {c.role_title && <span className={s.sub}>{c.role_title}</span>}
                    </span>
                    <span>
                      <a href={`mailto:${c.email}`} className={s.link}>
                        {c.email}
                      </a>
                      {c.phone ? ` · ${c.phone}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty icon="team" title="No contacts" />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
