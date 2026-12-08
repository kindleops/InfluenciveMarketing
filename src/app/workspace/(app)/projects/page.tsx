import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { TEMPLATES } from "@/server/lifecycle";
import { Empty, PageHead, Segments, Status } from "@/components/portal/ui";
import { Card, Pill, Table } from "@/components/workspace/ui";
import { ago } from "@/components/workspace/format";
import { listProjects } from "@/components/workspace/delivery/queries";
import { health, projectStatus } from "@/components/workspace/delivery/tones";
import { denied } from "@/components/workspace/delivery/parse";
import { NoAccess } from "@/components/workspace/delivery/NoAccess";
import s from "@/components/workspace/delivery/delivery.module.css";

export const metadata: Metadata = { title: "Projects" };

/** Every engagement in delivery, most recently changed first; finished work last. */
export default async function Projects() {
  const staff = await requireStaff("project.read").catch(denied);
  if ("error" in staff) return <NoAccess title="Projects" needs="project.read" />;
  const db = await requireDb();
  const projects = await listProjects(db, staff);
  const open = projects.filter((p) => !["delivered", "closed"].includes(p.status));
  const blocked = open.filter((p) => p.health === "blocked").length;
  const atRisk = open.filter((p) => p.health === "at_risk").length;
  const awaiting = open.reduce((n, p) => n + p.awaitingClient, 0);

  return (
    <div className={s.page}>
      <PageHead
        title="Projects"
        lead="Engagements in delivery. A project starts only from an executed agreement; milestones and onboarding come from its engagement template."
        eyebrow={
          projects.length
            ? `${open.length} open${blocked ? ` · ${blocked} blocked` : ""}${atRisk ? ` · ${atRisk} at risk` : ""}${awaiting ? ` · ${awaiting} awaiting client` : ""}`
            : undefined
        }
      />
      <Card title="All projects" count={projects.length} flush>
        <Table
          head={["Project", "Client", "Template", "Status", "Health", "Milestones", "Onboarding open", "Awaiting client", "Updated"]}
          rows={projects.map((p) => {
            const st = projectStatus(p.status);
            const h = health(p.health);
            return [
              <span key="ref" className={s.rowMain}>
                <Link href={`/workspace/projects/${p.id}`} className={s.nowrap}>
                  <b>{p.ref}</b>
                </Link>
                {p.isTest && <Pill tone="test">Test</Pill>}
              </span>,
              <Link key="c" href={`/workspace/companies/${p.companyId}`}>
                {p.companyName}
              </Link>,
              <span key="t" className={s.muted}>
                {TEMPLATES[p.template]?.label ?? p.template}
              </span>,
              <Status key="s" tone={st.tone} label={st.label} />,
              <Status key="h" tone={h.tone} label={h.label} />,
              p.milestonesTotal ? (
                <span key="m" className={s.cellMeter}>
                  <Segments done={p.milestonesDone} total={p.milestonesTotal} tone={p.milestonesDone === p.milestonesTotal ? "done" : "progress"} label={`${p.milestonesDone} of ${p.milestonesTotal} milestones done`} />
                  <small className={s.faint}>
                    {p.milestonesDone} of {p.milestonesTotal}
                  </small>
                </span>
              ) : (
                <span key="m" className={s.faint}>
                  None
                </span>
              ),
              p.onboardingOpen ? (
                <span key="o">
                  {p.onboardingOpen}
                  {p.onboardingClientOpen ? <small className={s.faint}> ({p.onboardingClientOpen} client)</small> : null}
                </span>
              ) : (
                <span key="o" className={s.faint}>
                  0
                </span>
              ),
              p.awaitingClient ? <Status key="a" tone="attention" label={String(p.awaitingClient)} /> : <span key="a" className={s.faint}>0</span>,
              <span key="u" className={`${s.faint} ${s.nowrap}`}>
                {ago(p.updatedAt)}
              </span>,
            ];
          })}
          empty={
            <div className={s.pad}>
              <Empty title="No projects yet" body="A project is created automatically when an agreement is recorded as executed. Nothing is started by hand or without a signed agreement." />
            </div>
          }
        />
      </Card>
    </div>
  );
}
