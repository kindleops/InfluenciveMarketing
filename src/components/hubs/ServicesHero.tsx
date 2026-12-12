import Link from "next/link";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import s from "./ServicesHero.module.css";

/*
 * /services: an architectural index. The building is drawn in section:
 * three floors, Build, Automate and Grow, and each line of the headline is
 * set at the left of its own floor (a subgrid keeps them level). Every one
 * of the disciplines is a room, and every room is a real link to its page.
 * Hover or focus switches a room's lamp on and shows its one-line thesis.
 * A stair core runs down the right bay to street level. Server-rendered;
 * the slabs are poured once from the ground up, nothing loops.
 */

export type Pillar = {
  id: "build" | "automate" | "grow";
  level: string;
  title: string;
  rooms: { href: string; label: string; line?: string }[];
};

export function ServicesHero({
  crumbs,
  title,
  lead,
  pillars,
}: {
  crumbs: { name: string; path: string }[];
  title: [string, string, string];
  lead: string;
  pillars: Pillar[];
}) {
  const total = pillars.reduce((n, p) => n + p.rooms.length, 0);
  return (
    <section aria-labelledby="page-title" className={s.root}>
      <div className="container">
        <div className={s.top}>
          <HeroCrumbs crumbs={crumbs} />
          <p className={s.mark}>
            Directory · {pillars.length} floors · {total} disciplines
          </p>
        </div>

        <div className={s.building}>
          <span className={s.roof} aria-hidden="true" />
          <h1 id="page-title" className={s.title}>
            <span>{title[0]}</span> <span>{title[1]}</span> <span>{title[2]}</span>
          </h1>

          {pillars.map((p, f) => {
            /* The stair core fills the right bay wherever a floor has room for it. */
            const core = p.rooms.length % 5 !== 0;
            return (
              <div key={p.id} className={s.floor} data-p={p.id}>
                <p className={s.level} aria-hidden="true">
                  {p.level} · {p.title}
                </p>
                <ul className={s.rooms} aria-label={`${p.title} disciplines`}>
                  {p.rooms.map((r, i) => (
                    <li key={r.href}>
                      <Link href={r.href} className={s.room}>
                        <span className={s.no} aria-hidden="true">
                          {p.level.replace(/\D/g, "")}.{String(i + 1).padStart(2, "0")}
                        </span>
                        <span className={s.name}>{r.label}</span>
                        {r.line && <span className={s.line}>{r.line}</span>}
                      </Link>
                    </li>
                  ))}
                  {core && (
                    <li className={s.core} aria-hidden="true" style={{ gridColumn: 5 }}>
                      <span>{f === pillars.length - 1 ? "Stair · street" : "Stair"}</span>
                    </li>
                  )}
                </ul>
              </div>
            );
          })}

          <span className={s.ground} aria-hidden="true" />
        </div>

        <div className={s.foot}>
          <p className={s.lead}>{lead}</p>
          <div className={s.ctas}>
            <Button href="/start" arrow size="lg">
              Start a project
            </Button>
            <Button href="/architect" variant="secondary" size="lg">
              Scope it with the Architect
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
