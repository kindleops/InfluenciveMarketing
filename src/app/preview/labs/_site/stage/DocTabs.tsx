"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import s from "./doc-tabs.module.css";

/* The documentation sheet under the stage, as tabs (APG tabs, automatic
   activation, arrow keys, Home and End). The panels are rendered on the
   server; this only chooses which one shows. A link to #install, #source,
   #tutorial or to anything inside a panel opens that panel. */

export type DocTab = { id: string; label: string; panel: ReactNode };

export function DocTabs({ tabs, label }: { tabs: DocTab[]; label: string }) {
  const [current, setCurrent] = useState(tabs[0]?.id);
  const list = useRef<HTMLDivElement>(null);

  // Follow the address: #install, #tutorial, or an id inside a panel.
  useEffect(() => {
    const follow = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const target = document.getElementById(id);
      const owner = tabs.find((t) => t.id === id || target?.closest(`[data-doc-panel="${t.id}"]`));
      if (!owner) return;
      setCurrent(owner.id);
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [tabs]);

  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === current);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = tabs.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setCurrent(tabs[n].id);
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[n]?.focus();
  };

  return (
    <div className={s.tabs}>
      <div ref={list} role="tablist" aria-label={label} className={s.list} onKeyDown={onKeys}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={t.id === current}
            aria-controls={`panel-${t.id}`}
            tabIndex={t.id === current ? 0 : -1}
            className={s.tab}
            onClick={() => setCurrent(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`panel-${t.id}`}
          aria-labelledby={`tab-${t.id}`}
          data-doc-panel={t.id}
          hidden={t.id !== current}
          tabIndex={0}
          className={s.panel}
        >
          <span id={t.id} className={s.anchor} />
          {t.panel}
        </div>
      ))}
    </div>
  );
}
