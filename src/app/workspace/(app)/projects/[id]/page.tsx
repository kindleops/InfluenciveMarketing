import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { TEMPLATES } from "@/server/lifecycle";
import { adapterInUse } from "@/server/workforce";
import { emailProvider } from "@/server/comms";
import { PageHead, PLink, Status } from "@/components/portal/ui";
import { Card, KV, Notice, Pill } from "@/components/workspace/ui";
import { ActionForm, Field, Select } from "@/components/workspace/forms";
import { ago, day } from "@/components/workspace/format";
import { projectDetail } from "@/components/workspace/delivery/queries";
import { health, projectStatus } from "@/components/workspace/delivery/tones";
import { denied } from "@/components/workspace/delivery/parse";
import { NoAccess } from "@/components/workspace/delivery/NoAccess";
import s from "@/components/workspace/delivery/delivery.module.css";
import { setHealthAction } from "../actions";
import { Deliverables, Linked, Messages, Milestones, Onboarding, Portal, Timeline, Workforce } from "./sections";

export const metadata: Metadata = { title: "Project" };

/** The project operating view: everything needed to run one engagement, from records only. */
export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff("project.read").catch(denied);
  if ("error" in staff) return <NoAccess title="Project" needs="project.read" />;
  const { id } = await params;
  if (!/^prj_[A-Za-z0-9_-]{8,64}$/.test(id)) notFound();
  const db = await requireDb();
  const d = await projectDetail(db, staff, id);
  if (!d) notFound();

  const can = { write: staffCan(staff.role, "project.write"), invite: staffCan(staff.role, "client.invite"), assign: staffCan(staff.role, "workforce.assign") };
  const st = projectStatus(d.project.status);
  const h = health(d.project.health);
  const lastHealth = d.timeline.find((a) => a.kind === "project.health");
  const template = TEMPLATES[d.project.template]?.label ?? d.project.template;

  return (
    <div className={s.page}>
      <PageHead
        eyebrow={
          <span className={s.headline}>
            {d.project.ref} · {template}
            {d.isTest && <Pill tone="test">Test</Pill>}
          </span>
        }
        title={d.company.name}
        lead={
          <span className={s.meta}>
            <Status tone={st.tone} label={st.label} />
            <Status tone={h.tone} label={h.label} />
            <span>
              Client{" "}
              <Link className={s.link} href={`/workspace/companies/${d.company.id}`}>
                {d.company.name}
              </Link>
            </span>
            <span>Lead {d.leadName ?? "not assigned"}</span>
            <span>Started {day(d.project.started_at ?? d.project.created_at)}</span>
          </span>
        }
        actions={
          <PLink href="/workspace/projects" size="sm" variant="ghost" icon="arrowLeft">
            All projects
          </PLink>
        }
      />

      {d.isTest && (
        <Notice tone="test" title="Test company">
          Real email is never sent to this client, and its invoices and agreements are excluded from revenue.
        </Notice>
      )}

      <div className={s.wide}>
        <div className={s.stack}>
          <Milestones d={d} can={can} />
          <Deliverables d={d} can={can} />
          <Messages d={d} can={can} />
        </div>
        <div className={s.stack}>
          <Card title="Health" id="health">
            <KV
              rows={[
                ["Now", <Status key="h" tone={h.tone} label={h.label} />],
                ["Last change", lastHealth ? `${lastHealth.summary} (${lastHealth.actor_label}, ${ago(lastHealth.at)})` : "Not changed since the project started"],
                ["Name", d.project.name],
              ]}
            />
            {can.write && (
              <details className={`${s.disclose} ${s.gapTop}`}>
                <summary>Change health</summary>
                <div>
                  <ActionForm action={setHealthAction} submit="Save health" hidden={{ projectId: d.project.id }}>
                    <Select
                      label="Health"
                      name="health"
                      defaultValue={d.project.health}
                      options={[
                        { value: "on_track", label: "On track" },
                        { value: "at_risk", label: "At risk" },
                        { value: "blocked", label: "Blocked — escalates to the founder and executives" },
                      ]}
                    />
                    <Field label="Reason" name="reason" hint="Required for at risk and blocked. Recorded on the timeline." />
                  </ActionForm>
                </div>
              </details>
            )}
          </Card>
          <Onboarding d={d} can={can} />
          <Portal d={d} can={can} mail={emailProvider()} />
          <Workforce d={d} can={can} adapter={adapterInUse()} />
          <Linked d={d} />
        </div>
      </div>

      <Timeline d={d} />
    </div>
  );
}
