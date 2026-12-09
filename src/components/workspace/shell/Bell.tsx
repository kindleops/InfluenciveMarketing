"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import { Icon } from "@/components/portal/ui/Icon";
import { Menu } from "@/components/portal/ui/Menu";
import { markReadAction } from "@/app/workspace/(app)/notifications/actions";
import s from "../shell.module.css";

export type FeedItem = {
  id: string;
  category: string;
  categoryLabel: string;
  priority: number;
  title: string;
  body: string | null;
  href: string | null;
  action: string | null;
  occurrences: number;
  updatedAt: string;
  read: boolean;
  test: boolean;
};
type Feed = { counts: { unread: number; actionable: number; open: number }; items: FeedItem[] };

function ago(iso: string) {
  const sec = Math.round((Date.now() - Date.parse(iso)) / 1000);
  if (sec < 60) return "now";
  if (sec < 3600) return `${Math.floor(sec / 60)}m`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h`;
  return `${Math.floor(sec / 86400)}d`;
}

const TONE: Record<string, string> = { critical: "critical", security: "critical", executive: "attention", approval: "attention", client: "progress", commercial: "progress" };

/** Notification bell: unread count, and the newest open items with actionable ones first. */
export function Bell({ initialUnread, onCount }: { initialUnread: number; onCount: (n: number) => void }) {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [unread, setUnread] = useState(initialUnread);
  const [failed, setFailed] = useState(false);
  const [, start] = useTransition();

  const load = useCallback(async () => {
    try {
      const r = await fetch("/workspace/notifications/feed", { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as Feed;
      setFeed(d);
      setUnread(d.counts.unread);
      onCount(d.counts.unread);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [onCount]);

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") void load();
    };
    const t = window.setInterval(tick, 60_000);
    window.addEventListener("focus", tick);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("focus", tick);
    };
  }, [load]);

  const markAll = () =>
    start(async () => {
      await markReadAction("all");
      await load();
    });

  return (
    <div
      className={s.bellRoot}
      onClickCapture={(e) => {
        // Opening the panel (mouse or keyboard) refreshes it.
        if ((e.target as HTMLElement).closest("button[aria-haspopup]")) void load();
      }}
    >
    <Menu
      label={unread ? `Notifications, ${unread} unread` : "Notifications"}
      triggerClassName={s.iconBtn}
      trigger={
        <span className={s.bellWrap}>
          <Icon name="bell" size={17} />
          {unread > 0 && (
            <b className={s.bellCount} aria-hidden="true">
              {unread > 99 ? "99+" : unread}
            </b>
          )}
        </span>
      }
      width={380}
    >
      {() => (
        <div className={s.bell}>
          <div className={s.bellHead}>
            <b>Notifications</b>
            {feed && feed.counts.unread > 0 && (
              <button type="button" className={s.textBtn} onClick={markAll}>
                Mark all read
              </button>
            )}
          </div>
          {!feed && !failed && <p className={s.bellEmpty}>Loading…</p>}
          {failed && !feed && <p className={s.bellEmpty}>Notifications could not be loaded. Try again in a moment.</p>}
          {feed && feed.items.length === 0 && <p className={s.bellEmpty}>You are up to date. New inquiries, approvals and problems that need you will appear here.</p>}
          {feed && feed.items.length > 0 && (
            <ul role="list" className={s.bellList}>
              {feed.items.map((n) => (
                <li key={n.id} data-unread={n.read ? undefined : ""}>
                  <Link
                    href={n.href ?? "/workspace/notifications"}
                    onClick={() => {
                      if (!n.read) start(() => void markReadAction([n.id]).then(load));
                    }}
                  >
                    <span className={s.bellDot} data-tone={TONE[n.category] ?? "quiet"} aria-hidden="true" />
                    <span className={s.bellText}>
                      <b>
                        {n.title}
                        {n.occurrences > 1 && <span className={s.bellTimes}> · {n.occurrences} times</span>}
                      </b>
                      <small>
                        {n.categoryLabel}
                        {n.action ? ` · ${n.action}` : ""}
                        {n.test ? " · Test" : ""}
                        {!n.read && <span className="sr-only"> · unread</span>}
                      </small>
                    </span>
                    <time dateTime={n.updatedAt}>{ago(n.updatedAt)}</time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link href="/workspace/notifications" className={s.bellAll}>
            All notifications and preferences
            <Icon name="arrowRight" size={14} />
          </Link>
        </div>
      )}
    </Menu>
    </div>
  );
}
