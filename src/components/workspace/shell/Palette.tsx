"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Dialog } from "@/components/portal/ui/Dialog";
import { Icon, type IconName } from "@/components/portal/ui/Icon";
import type { NavItem } from "./nav";
import s from "./palette.module.css";

type Hit = { kind: string; id: string; label: string; hint: string | null; href: string; test: boolean };
type Recent = { kind: string; id: string; label: string; href: string };
type Item = { key: string; group: string; label: string; hint?: string | null; icon: IconName; href?: string; run?: () => void; test?: boolean };

const KIND: Record<string, { group: string; icon: IconName }> = {
  company: { group: "Companies", icon: "layers" },
  contact: { group: "Contacts", icon: "team" },
  opportunity: { group: "Opportunities", icon: "target" },
  proposal: { group: "Proposals", icon: "send" },
  agreement: { group: "Agreements", icon: "file" },
  project: { group: "Projects", icon: "deliverables" },
  invoice: { group: "Invoices", icon: "billing" },
  audit: { group: "Audits", icon: "eye" },
};

/**
 * ⌘K / Ctrl+K: jump to any record or section. Records are searched on the
 * server, scoped to what this person may read. ARIA combobox + listbox:
 * focus stays in the input, arrows move the active option, Enter opens it.
 */
export function Palette({ open, onClose, nav, onToggleSidebar, onHelp }: { open: boolean; onClose: () => void; nav: NavItem[]; onToggleSidebar: () => void; onHelp: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const uid = useId();

  useEffect(() => {
    if (!open) return;
    setQ("");
    setHits([]);
    setActive(0);
    requestAnimationFrame(() => input.current?.focus());
  }, [open]);

  // Server search, debounced; the empty query returns recently viewed records.
  useEffect(() => {
    if (!open) return;
    const ctl = new AbortController();
    const term = q.trim();
    const t = window.setTimeout(
      () => {
        setState("loading");
        fetch(`/api/workspace/search?q=${encodeURIComponent(term)}`, { cache: "no-store", signal: ctl.signal })
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
          .then((d: { hits: Hit[]; recent: Recent[] }) => {
            setHits(d.hits ?? []);
            if (!term) setRecent(d.recent ?? []);
            setState("idle");
          })
          .catch((e: unknown) => {
            if ((e as { name?: string })?.name !== "AbortError") setState("error");
          });
      },
      term ? 160 : 0,
    );
    return () => {
      ctl.abort();
      window.clearTimeout(t);
    };
  }, [q, open]);

  const items = useMemo<Item[]>(() => {
    const term = q.trim().toLowerCase();
    const match = (x: string) => !term || term.split(/\s+/).every((w) => x.toLowerCase().includes(w));
    const goTo: Item[] = nav.filter((n) => match(`${n.label} go to`)).map((n) => ({ key: `nav:${n.href}`, group: "Go to", label: n.label, icon: n.icon, href: n.href, hint: n.key ? `G then ${n.key.toUpperCase()}` : null }));
    const actions: Item[] = [
      { key: "act:sidebar", group: "Actions", label: "Toggle sidebar", icon: "columns" as IconName, run: onToggleSidebar, hint: "[" },
      { key: "act:help", group: "Actions", label: "Keyboard shortcuts", icon: "help" as IconName, run: onHelp, hint: "?" },
      { key: "act:prefs", group: "Actions", label: "Notification preferences", icon: "bell" as IconName, href: "/workspace/notifications#preferences" },
      ...(nav.some((n) => n.href === "/workspace") ? [{ key: "act:test", group: "Actions", label: "Command center including test records", icon: "command" as IconName, href: "/workspace?test=1" }] : []),
    ].filter((a) => match(a.label));
    const records: Item[] = hits.map((h) => ({ key: `${h.kind}:${h.id}`, group: KIND[h.kind]?.group ?? "Records", label: h.label, hint: h.hint, icon: KIND[h.kind]?.icon ?? "file", href: h.href, test: h.test }));
    const rec: Item[] = term ? [] : recent.map((r) => ({ key: `recent:${r.kind}:${r.id}`, group: "Recently viewed", label: r.label, hint: KIND[r.kind]?.group.replace(/s$/, "") ?? null, icon: KIND[r.kind]?.icon ?? "clock", href: r.href }));
    return term ? [...records, ...goTo, ...actions] : [...rec, ...goTo, ...actions];
  }, [q, nav, hits, recent, onToggleSidebar, onHelp]);

  useEffect(() => setActive(0), [q, hits.length]);
  useEffect(() => {
    list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (i: Item | undefined) => {
    if (!i) return;
    onClose();
    if (i.run) i.run();
    else if (i.href) router.push(i.href);
  };

  const groups: { name: string; items: { item: Item; index: number }[] }[] = [];
  items.forEach((item, index) => {
    const g = groups.find((x) => x.name === item.group);
    if (g) g.items.push({ item, index });
    else groups.push({ name: item.group, items: [{ item, index }] });
  });

  const term = q.trim();
  return (
    <Dialog open={open} onClose={onClose} label="Search and jump to" size="palette" hideClose>
      <div className={s.box}>
        <div className={s.field}>
          <Icon name="search" size={18} />
          <input
            ref={input}
            className={s.input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search companies, opportunities, proposals, projects…"
            role="combobox"
            aria-label="Search the workspace"
            aria-expanded="true"
            aria-controls={`${uid}-list`}
            aria-activedescendant={items[active] ? `${uid}-${active}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => (items.length ? (a + 1) % items.length : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => (items.length ? (a - 1 + items.length) % items.length : 0));
              } else if (e.key === "Home" && e.ctrlKey) {
                e.preventDefault();
                setActive(0);
              } else if (e.key === "End" && e.ctrlKey) {
                e.preventDefault();
                setActive(Math.max(0, items.length - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                choose(items[active]);
              }
            }}
          />
          {state === "loading" && term && <span className={s.spinner} aria-hidden="true" />}
        </div>
        <div className={s.results} ref={list} id={`${uid}-list`} role="listbox" aria-label="Results">
          {groups.map((g, gi) => (
            <div key={g.name} role="group" aria-labelledby={`${uid}-g${gi}`}>
              <p className={s.group} id={`${uid}-g${gi}`} role="presentation">
                {g.name}
              </p>
              {g.items.map(({ item, index }) => (
                <div
                  key={item.key}
                  id={`${uid}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  data-index={index}
                  className={s.option}
                  onMouseMove={() => setActive(index)}
                  onClick={() => choose(item)}
                >
                  <Icon name={item.icon} size={16} />
                  <span className={s.label}>
                    {item.label}
                    {item.test && <span className={s.test}>Test</span>}
                  </span>
                  {item.hint && <span className={s.hint}>{item.hint}</span>}
                </div>
              ))}
            </div>
          ))}
          {term.length >= 2 && state === "idle" && hits.length === 0 && <p className={s.empty}>No records match “{term}”. Try a reference (OPP-0007), a company name or an email.</p>}
          {term.length === 1 && <p className={s.empty}>Type at least two characters to search records.</p>}
          {state === "error" && <p className={s.empty}>Record search is unavailable right now; sections and actions still work.</p>}
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {term ? `${items.length} results` : ""}
        </p>
        <div className={s.foot} aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </div>
      </div>
    </Dialog>
  );
}
