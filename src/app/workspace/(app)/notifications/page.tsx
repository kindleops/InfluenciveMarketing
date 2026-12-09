import type { Metadata } from "next";
import Link from "next/link";
import { requireDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { CATEGORIES, CATEGORY_HINT, CATEGORY_LABEL, canMute, getPrefs, isCategory, listNotifications, notificationCounts, type Category, type NotificationFilter } from "@/server/notifications";
import { Badge, Card, Empty, PageHeader, Tabs, TestMark, type StatusTone } from "@/components/workspace/ui";
import { ActionForm, Select } from "@/components/workspace/forms";
import { ago, stamp } from "@/components/workspace/format";
import { markAllReadAction, prefsAction, resolveAction, toggleReadAction } from "./actions";
import s from "@/components/workspace/shell/pages.module.css";

export const metadata: Metadata = { title: "Notifications" };

const VIEWS = [
  { key: "open", label: "Open" },
  { key: "actionable", label: "Needs action" },
  { key: "unread", label: "Unread" },
  { key: "resolved", label: "Resolved" },
  { key: "all", label: "All" },
] as const;

const TONE: Record<Category, StatusTone> = { critical: "critical", security: "critical", executive: "attention", approval: "attention", client: "progress", commercial: "progress", routine: "quiet", info: "quiet" };
const PRIORITY = ["Low", "Normal", "High", "Critical"];
const PAGE = 30;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Your notifications: actionable first, with read and resolve state, filters and per-category preferences. */
export default async function Notifications({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const staff = await requireStaff();
  const db = await requireDb();
  const sp = await searchParams;
  const view = (VIEWS.find((v) => v.key === one(sp.view))?.key ?? "open") as NonNullable<NotificationFilter["view"]>;
  const categoryP = one(sp.category);
  const category = isCategory(categoryP) ? categoryP : "";
  const page = Math.max(1, Number.parseInt(one(sp.page) || "1", 10) || 1);
  const [counts, list, prefs] = await Promise.all([notificationCounts(db, staff), listNotifications(db, staff, { view, category, limit: PAGE, offset: (page - 1) * PAGE }), getPrefs(db, staff)]);
  const href = (p: { view?: string; category?: string; page?: number }) => {
    const q = new URLSearchParams();
    const v = p.view ?? view;
    const c = p.category ?? category;
    if (v !== "open") q.set("view", v);
    if (c) q.set("category", c);
    if (p.page && p.page > 1) q.set("page", String(p.page));
    const qs = q.toString();
    return `/workspace/notifications${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className={s.page}>
      <PageHeader
        title="Notifications"
        meta={
          <>
            <span>{counts.unread} unread</span>
            <span>{counts.actionable} need action</span>
            <span>{counts.open} open</span>
          </>
        }
        lead="Repeats of the same condition are grouped into one notification with a count. A grouped notification comes back as unread only when its status changes materially or it escalates."
        actions={counts.unread > 0 ? <ActionForm action={markAllReadAction} submit="Mark all read" variant="secondary" inline /> : undefined}
      />

      <div className={s.filters}>
        <Tabs label="Notification views" current={view} items={VIEWS.map((v) => ({ key: v.key, href: href({ view: v.key, page: 1 }), label: v.label, count: v.key === "unread" ? counts.unread : v.key === "actionable" ? counts.actionable : v.key === "open" ? counts.open : undefined }))} />
        <nav aria-label="Filter by category" className={s.chips}>
          <Link href={href({ category: "", page: 1 })} aria-current={!category ? "page" : undefined} className={s.chip}>
            Every category
          </Link>
          {CATEGORIES.map((c) => (
            <Link key={c} href={href({ category: c, page: 1 })} aria-current={category === c ? "page" : undefined} className={s.chip}>
              {CATEGORY_LABEL[c]}
            </Link>
          ))}
        </nav>
      </div>

      <Card title={VIEWS.find((v) => v.key === view)!.label + (category ? ` · ${CATEGORY_LABEL[category]}` : "")} id="notifications-list" flush>
        {list.items.length ? (
          <ul role="list" className={s.notes}>
            {list.items.map((n) => (
              <li key={n.id} data-unread={n.read_at || n.resolved_at ? undefined : ""} data-resolved={n.resolved_at ? "" : undefined}>
                <span className={s.noteDot} data-tone={TONE[n.category]} aria-hidden="true" />
                <div className={s.noteMain}>
                  <p className={s.noteTitle}>
                    {n.href && n.href.startsWith("/workspace") ? <Link href={n.href}>{n.title}</Link> : n.title}
                    {!n.read_at && !n.resolved_at && <span className="sr-only"> (unread)</span>}
                  </p>
                  {n.body && <p className={s.noteBody}>{n.body}</p>}
                  <div className={s.noteMeta}>
                    <Badge tone={TONE[n.category]}>{CATEGORY_LABEL[n.category]}</Badge>
                    {n.priority >= 2 && <Badge tone={n.priority >= 3 ? "critical" : "attention"}>{PRIORITY[n.priority]} priority</Badge>}
                    {n.is_test > 0 && <TestMark />}
                    {n.action && (
                      <span>
                        <b>Action:</b> {n.action}
                      </span>
                    )}
                    {n.responsible && <span>Responsible: {n.responsible}</span>}
                    {n.reason && <span>{n.reason}</span>}
                    {n.occurrences > 1 && <span>Occurred {n.occurrences} times</span>}
                    <time dateTime={n.updated_at} title={stamp(n.updated_at)}>
                      {n.occurrences > 1 ? `last ${ago(n.updated_at)}` : ago(n.created_at)}
                    </time>
                    {n.resolved_at && <span>Resolved {ago(n.resolved_at)}</span>}
                  </div>
                </div>
                <div className={s.noteActions}>
                  {!n.resolved_at && <ActionForm action={toggleReadAction} submit={n.read_at ? "Mark unread" : "Mark read"} variant="ghost" inline hidden={{ id: n.id, read: n.read_at ? "0" : "1" }} />}
                  <ActionForm action={resolveAction} submit={n.resolved_at ? "Reopen" : "Resolve"} variant="ghost" inline hidden={{ id: n.id, resolved: n.resolved_at ? "0" : "1" }} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className={s.pad}>
            <Empty
              title={view === "resolved" ? "Nothing resolved yet" : view === "all" && !category ? "No notifications yet" : "Nothing here"}
              guidance={
                view === "open" || view === "actionable" || view === "unread"
                  ? "You are up to date. New inquiries, approvals, client messages and problems that need you will appear here as they happen."
                  : "Notifications appear when something in the commercial or delivery lifecycle needs you."
              }
              action={category || view !== "open" ? { href: "/workspace/notifications", label: "Back to open notifications" } : undefined}
            />
          </div>
        )}
        {(page > 1 || list.more) && (
          <nav aria-label="Pages" className={s.pager}>
            {page > 1 ? <Link href={href({ page: page - 1 })}>Newer</Link> : <span />}
            <span>Page {page}</span>
            {list.more ? <Link href={href({ page: page + 1 })}>Older</Link> : <span />}
          </nav>
        )}
      </Card>

      <div id="preferences" className={s.anchor}>
        <Card title="Preferences" id="prefs-title" meta="Per category">
          <p className={s.note}>
            <b>All</b> delivers everything. <b>Actionable only</b> delivers notifications that ask something of you or are high priority. <b>Off</b> stops delivery. Critical and security notifications cannot be switched off.
          </p>
          <ActionForm action={prefsAction} submit="Save preferences" variant="primary">
            <div className={s.prefs}>
              {CATEGORIES.map((c) => (
                <div key={c} className={s.pref}>
                  <Select
                    label={CATEGORY_LABEL[c]}
                    name={`pref:${c}`}
                    defaultValue={prefs[c]}
                    options={[{ value: "all", label: "All" }, { value: "actionable", label: "Actionable only" }, ...(canMute(c) ? [{ value: "off", label: "Off" }] : [])]}
                  />
                  <small>{CATEGORY_HINT[c]}</small>
                </div>
              ))}
            </div>
          </ActionForm>
        </Card>
      </div>
    </div>
  );
}
