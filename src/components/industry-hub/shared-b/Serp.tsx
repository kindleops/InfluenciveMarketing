import type { ReactNode } from "react";
import { Ic } from "./atoms";
import q from "./serp.module.css";

/*
 * The frame of a search results page (the query box, the tabs) for the
 * hubs' search moments; each moment fills the body with what that industry
 * is searched for: an AI answer, a map pack, a geogrid, ads.
 */
export function Serp({ query, tabs = ["All", "Maps", "News", "Images"], children, className }: { query: string; tabs?: string[]; children: ReactNode; className?: string }) {
  return (
    <div className={`${q.serp} ${className ?? ""}`}>
      <div className={q.bar}>
        <span className={q.logo} aria-hidden="true">
          <Ic n="search" size={16} />
        </span>
        <span className={q.query}>{query}</span>
        <span className={q.tabs}>
          {tabs.map((t, i) => (
            <span key={t} data-on={i === 0 ? "" : undefined}>
              {t}
            </span>
          ))}
        </span>
      </div>
      <div className={q.body}>{children}</div>
    </div>
  );
}

export function AnswerLabel() {
  return (
    <p className={q.answerLabel}>
      <Ic n="spark" size={13} />
      AI answer
    </p>
  );
}

export { q as serp };
