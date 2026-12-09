import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { staffCan } from "@/server/auth/roles";
import { TEMPLATES } from "@/server/lifecycle";
import { adapterInUse } from "@/server/workforce";
import { emailProvider } from "@/server/comms";
import { PLink, Status } from "@/components/portal/ui";
import { Badge, Card, KV, Notice, PageHeader, Tabs, TestMark } from "@/components/workspace/ui";
import { ActionForm, Field, Select } from "@/components/workspace/forms";
import { ago, day } from "@/components/workspace/format";
import { projectDetail } from "@/components/workspace/delivery/queries";
import { health, projectStatus } from "@/components/workspace/delivery/tones";
import { denied } from "@/components/workspace/delivery/parse";
import { NoAccess } from "@/components/workspace/delivery/NoAccess";
import s from "@/components/workspace/delivery/delivery.module.css";
import { setHealthAction } from "../actions";
import { Deliverables, Linked, Messages, Milestones, Onboarding, Portal, Timeline, Workforce } from "./sections";
import { BoardView, FilesView, ListView, RisksView, ScopeView, STATUS_TONE, StatusCard, TimelineView, UpdateCard } from "./os";
import { canApprovePricedChange, projectOS } from "@/server/projects";
import { projectFiles, uploadLimits } from "@/server/files";
import { trackRecent } from "@/server/recent";

const VIEWS = ["overview", "timeline", "board", "list", "deliverables", "files", "risks", "scope", "activity"] as const;
type View = (typeof VIEWS)[number];

export const metadata: Metadata = { title: "Project" };

/** The project operating view: everything needed to run one engagement, from records only. */
export default async function ProjectPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ view?: string }> }) {
  const staff = await requireStaff("project.read").catch(denied);
  if ("error" in staff) return <NoAccess title="Project" needs="project.read" />;
  const { id } = await params;
  if (!/^prj_[A-Za-z0-9_-]{8,64}$/.test(id)) notFound();
  const db = await requireDb();
  const sp = await searchParams;
  const view: View = (VIEWS as readonly string[]).includes(sp.view ?? "") ? (sp.view as View) : "overview";
  const [d, os, files, pricedChange] = await Promise.all([projectDetail(db, staff, id), projectOS(db, staff, id), projectFiles(db, staff, id), canApprovePricedChange(db, staff)]);
  if (!d || !os) notFound();
  await trackRecent(db, staff, { kind: "project", id, label: `${d.project.ref} · ${d.company.name}`, href: `/workspace/projects/${id}` }).catch(() => undefined);

  const can = { write: staffCan(staff.role, "project.write"), invite: staffCan(staff.role, "client.invite"), assign: staffCan(staff.role, "workforce.assign") };
  const osCan = { write: can.write, files: staffCan(staff.role, "files.write"), pricedChange };
  const href = (v: View) => `/workspace/projects/${id}${v === "overview" ? "" : `?view=${v}`}`;
  const quarantined = files.filter((f) => f.status === "quarantined").length;
  const tabs = [
    { key: "overview", href: href("overview"), label: "Overview" },
    { key: "timeline", href: href("timeline"), label: "Timeline" },
    { key: "board", href: href("board"), label: "Board" },
    { key: "list", href: href("list"), label: "List", count: os.tasks.filter((t) => t.status === "open").length || undefined },
    { key: "deliverables", href: href("deliverables"), label: "Deliverables", count: d.deliverables.length || undefined },
    { key: "files", href: href("files"), label: quarantined ? "Files · to review" : "Files", count: files.filter((f) => f.status !== "deleted").length || undefined },
    { key: "risks", href: href("risks"), label: "Risks", count: os.risks.filter((r) => r.status === "open").length || undefined },
    { key: "scope", href: href("scope"), label: "Scope changes", count: os.changes.filter((c) => c.status === "proposed").length || undefined },
    { key: "activity", href: href("activity"), label: "Activity" },
  ];
  const st = projectStatus(d.project.status);
  const h = health(d.project.health);
  const lastHealth = d.timeline.find((a) => a.kind === "project.health");
  const template = TEMPLATES[d.project.template]?.label ?? d.project.template;

  return (
    <div className={s.page}>
      <PageHeader
        crumbs={[{ label: "Projects", href: "/workspace/projects" }, { label: d.project.ref }]}
        eyebrow={
          <span className={s.headline}>
            {d.project.ref} · {template}
            {d.isTest && <TestMark />}
          </span>
        }
        title={d.company.name}
        meta={
          <span className={s.meta}>
            <Badge tone={STATUS_TONE[os.status.key]} title={os.status.definition}>
              {os.status.label}
            </Badge>
            <Status tone={st.tone} label={st.label} />
            <span>
              Milestones {os.progress.done} of {os.progress.total}
            </span>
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
      <Tabs label="Project views" items={tabs} current={view} />

      {d.isTest && (
        <Notice tone="test" title="Test company">
          Real email is never sent to this client, and its invoices and agreements are excluded from revenue.
        </Notice>
      )}

      {view === "overview" && (
        <div className={s.wide}>
          <div className={s.stack}>
            <Milestones d={d} can={can} />
            <Deliverables d={d} can={can} />
            <Messages d={d} can={can} />
          </div>
          <div className={s.stack}>
            <StatusCard os={os} />
            <Card title="Health" id="health">
              <KV
                rows={[
                  ["Recorded", <Status key="h" tone={h.tone} label={h.label} />],
                  ["Last change", lastHealth ? `${lastHealth.summary} (${lastHealth.actor_label}, ${ago(lastHealth.at)})` : "Not changed since the project started"],
                  ["Name", d.project.name],
                ]}
              />
              <p className={s.note}>The manual health feeds the derived status above, together with overdue milestones, open risks and open decisions.</p>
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
            {can.write && <UpdateCard projectId={d.project.id} />}
            <Onboarding d={d} can={can} />
            <Portal d={d} can={can} mail={emailProvider()} />
            <Workforce d={d} can={can} adapter={adapterInUse()} />
            <Linked d={d} />
          </div>
        </div>
      )}
      {view === "timeline" && <TimelineView os={os} projectId={d.project.id} can={osCan} />}
      {view === "board" && <BoardView os={os} projectId={d.project.id} can={osCan} />}
      {view === "list" && <ListView os={os} projectId={d.project.id} can={osCan} />}
      {view === "deliverables" && <Deliverables d={d} can={can} />}
      {view === "files" && <FilesView files={files} projectId={d.project.id} companyId={d.company.id} can={osCan} limits={uploadLimits(true)} />}
      {view === "risks" && <RisksView os={os} projectId={d.project.id} can={osCan} />}
      {view === "scope" && <ScopeView os={os} projectId={d.project.id} can={osCan} />}
      {view === "activity" && <Timeline d={d} />}
    </div>
  );
}
