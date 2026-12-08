import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import type { Param } from "@/server/db/driver";
import { requireStaff } from "@/server/next/auth";
import { Empty, PageHead } from "@/components/portal/ui";
import { Card, Table } from "@/components/workspace/ui";
import { ActionForm } from "@/components/workspace/forms";
import { ago, day } from "@/components/workspace/format";
import { isOverdue, num, one } from "@/components/workspace/crm/server";
import { words } from "@/components/workspace/crm/tones";
import { completeTaskAction } from "./actions";
import s from "@/components/workspace/crm/crm.module.css";

export const metadata: Metadata = { title: "Tasks" };

type Row = {
  id: string;
  title: string;
  due_at: string | null;
  source: string;
  created_at: string;
  assignee: string | null;
  opp_id: string | null;
  opp_ref: string | null;
  opp_title: string | null;
  project_id: string | null;
  project_ref: string | null;
  project_name: string | null;
  company_id: string | null;
  company: string | null;
};

const VIEWS = { mine: "Mine", all: "All open", unassigned: "Unassigned" } as const;
type View = keyof typeof VIEWS;

export default async function Tasks({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff("crm.read");
  const db = await requireDb();
  const viewP = one((await searchParams).view);
  const view: View = viewP in VIEWS ? (viewP as View) : "mine";

  const filter = (v: View): { sql: string; params: Param[] } => (v === "mine" ? { sql: " AND t.assignee_id = ?", params: [staff.id] } : v === "unassigned" ? { sql: " AND t.assignee_id IS NULL", params: [] } : { sql: "", params: [] });
  const f = filter(view);
  const nowIso = new Date().toISOString();

  const [rows, counts] = await Promise.all([
    db.all<Row>(
      `SELECT t.id, t.title, t.due_at, t.source, t.created_at, u.name AS assignee,
              o.id AS opp_id, o.ref AS opp_ref, o.title AS opp_title,
              p.id AS project_id, p.ref AS project_ref, p.name AS project_name,
              c.id AS company_id, c.name AS company
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assignee_id
       LEFT JOIN opportunities o ON o.id = t.opportunity_id
       LEFT JOIN projects p ON p.id = t.project_id
       LEFT JOIN companies c ON c.id = t.company_id
       WHERE t.status = 'open'${f.sql}
       ORDER BY CASE WHEN t.due_at IS NULL THEN 1 ELSE 0 END, t.due_at ASC, t.created_at ASC
       LIMIT 300`,
      f.params,
    ),
    db.get<{ mine: number | string; total: number | string; unassigned: number | string; overdue: number | string }>(
      `SELECT SUM(CASE WHEN assignee_id = ? THEN 1 ELSE 0 END) AS mine, COUNT(*) AS total, SUM(CASE WHEN assignee_id IS NULL THEN 1 ELSE 0 END) AS unassigned,
              SUM(CASE WHEN due_at IS NOT NULL AND due_at < ?${view === "mine" ? " AND assignee_id = ?" : view === "unassigned" ? " AND assignee_id IS NULL" : ""} THEN 1 ELSE 0 END) AS overdue
       FROM tasks WHERE status = 'open'`,
      view === "mine" ? [staff.id, nowIso, staff.id] : [staff.id, nowIso],
    ),
  ]);
  const count: Record<View, number> = { mine: num(counts?.mine) ?? 0, all: num(counts?.total) ?? 0, unassigned: num(counts?.unassigned) ?? 0 };
  const overdue = num(counts?.overdue) ?? 0;

  return (
    <div className={s.page}>
      <PageHead eyebrow="Commercial" title="Tasks" lead="Open tasks, soonest due first. Overdue tasks are highlighted." />

      <nav aria-label="Task views">
        <ul className={s.tabs} role="list">
          {(Object.keys(VIEWS) as View[]).map((v) => (
            <li key={v}>
              <Link href={v === "mine" ? "/workspace/tasks" : `/workspace/tasks?view=${v}`} aria-current={v === view ? "page" : undefined}>
                {VIEWS[v]} · {count[v]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Card title={VIEWS[view]} count={rows.length} meta={overdue ? `${overdue} overdue` : undefined} countTone={overdue ? "attention" : undefined} flush>
        <Table
          head={["Task", "Due", "For", "Assignee", "Source", "Created", ""]}
          rows={rows.map((t) => {
            const late = isOverdue(t.due_at);
            return [
              <span key="t" className={s.cellTitle}>
                <b style={{ fontWeight: 540 }}>{t.title}</b>
              </span>,
              t.due_at ? <span key="d" className={late ? s.overdue : s.nowrap}>{late ? `Overdue · ${day(t.due_at)}` : day(t.due_at)}</span> : <span key="d" className={s.muted}>No date</span>,
              t.opp_id ? (
                <span key="f" className={s.cellTitle}>
                  <Link href={`/workspace/opportunities/${t.opp_id}`}>{t.opp_ref}</Link>
                  <span className={s.sub}>{t.company ?? t.opp_title}</span>
                </span>
              ) : t.project_id ? (
                <span key="f" className={s.cellTitle}>
                  <Link href={`/workspace/projects/${t.project_id}`}>{t.project_ref}</Link>
                  <span className={s.sub}>{t.project_name}</span>
                </span>
              ) : t.company_id ? (
                <Link key="f" href={`/workspace/companies/${t.company_id}`}>{t.company}</Link>
              ) : (
                <span key="f" className={s.muted}>—</span>
              ),
              t.assignee ?? <span className={s.muted}>Unassigned</span>,
              words(t.source),
              <span key="c" className={s.nowrap}>{ago(t.created_at)}</span>,
              <ActionForm key="a" action={completeTaskAction} submit="Complete" inline variant="ghost" hidden={{ taskId: t.id }} />,
            ];
          })}
          empty={
            <Empty
              icon="check"
              title={view === "mine" ? "Nothing assigned to you" : view === "unassigned" ? "No unassigned tasks" : "No open tasks"}
              body={view === "mine" ? "Tasks assigned to you on opportunities and projects appear here." : "Tasks are added on opportunities and by lifecycle automations."}
              center
            />
          }
        />
      </Card>
    </div>
  );
}
