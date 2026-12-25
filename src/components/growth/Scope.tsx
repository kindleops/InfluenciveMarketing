import type { ReactNode } from "react";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import type { MarkName } from "./Mark";
import s from "./scope.module.css";

export type Area = { title: string; text: string; tools: { mark: MarkName; name: string }[]; items: string[] };

/*
 * What an engagement covers: the name of each area large, what it is for,
 * what it includes and the tools it runs in, all as words; and who the work is
 * not for. "beside" keeps the heading beside a ruled list; "pairs" sets the
 * areas two to a row under it.
 */
export function Scope({ ground, title, lead, areas, notFor, set }: { ground: "void" | "porcelain"; title: string; lead?: string; areas: Area[]; notFor: ReactNode[]; set: "beside" | "pairs" }) {
  return (
    <Room ground={ground} tight id="scope" aria-labelledby="scope-title">
      <div className={`${o.wrap} ${s.scope}`} data-set={set}>
        <header className={s.head}>
          <h2 id="scope-title" className={o.headline}>
            {title}
          </h2>
          {lead && <p className={o.lede}>{lead}</p>}
        </header>
        <ul className={s.areas} role="list">
          {areas.map((a) => (
            <li key={a.title}>
              <h3>{a.title}</h3>
              <p className={s.text}>{a.text}</p>
              <p className={s.items}>
                {a.items.join(", ")}. In {a.tools.map((t) => t.name).join(" and ").replace(/ and (?=.* and )/g, ", ")}.
              </p>
            </li>
          ))}
        </ul>
        <div className={s.fit}>
          <h3 className={o.sub}>Not the right fit if you want</h3>
          <ul role="list">
            {notFor.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
    </Room>
  );
}
