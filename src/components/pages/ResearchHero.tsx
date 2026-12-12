import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { SERIFS } from "./fonts";
import s from "./ResearchHero.module.css";

type Link2 = { label: string; href: string };
export type ReportRow = { no: string; title: string; format: string; minutes: number; href: string; model: boolean };

/**
 * Research: a lab notebook opened at its index. Each published report is a
 * numbered row with a tick drawn beside it; a study still in design is entered
 * with its status and no link, because there is nothing to read yet.
 */
export function ResearchHero({
  name,
  lead,
  meta,
  reports,
  studies,
  primary,
  secondary,
}: {
  name: string;
  lead: string;
  meta: string[];
  reports: ReportRow[];
  studies: { title: string; status: string }[];
  primary: Link2;
  secondary?: Link2;
}) {
  return (
    <section aria-labelledby="page-title" className={s.hero} style={SERIFS}>
      <div className={`container`}>
        <div className={s.page}>
          <div className={s.top}>
            <HeroCrumbs crumbs={[{ name: "Research", path: "/research" }]} className={s.crumbs} />
            <p className={s.meta}>
              {meta.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </p>
          </div>

          <div className={s.head}>
            <h1 id="page-title" className={s.name}>
              {name} <em>Research</em>
            </h1>
            <div>
              <p className={s.lead}>{lead}</p>
              <div className={s.ctas}>
                <Button href={primary.href} arrow>
                  {primary.label}
                </Button>
                {secondary && (
                  <Button href={secondary.href} variant="secondary" className={s.ghost}>
                    {secondary.label}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {(reports.length > 0 || studies.length > 0) && (
            <div className={s.index}>
              <p className={s.note} aria-hidden="true">
                newest first
              </p>
              <div className={s.cols} aria-hidden="true">
                <span>No.</span>
                <span>Entry</span>
                <span>Kind</span>
                <span>Reading</span>
                <span />
              </div>
              <ol className={s.rows} aria-label="Reports and studies">
                {studies.map((st) => (
                  <li key={st.title} className={s.design}>
                    <div className={s.row}>
                      <span className={s.no}>—</span>
                      <span className={s.title}>{st.title}</span>
                      <span className={s.fmt}>{st.status}</span>
                      <span className={s.min}>Not yet</span>
                      <span className={s.live} aria-hidden="true" />
                    </div>
                  </li>
                ))}
                {reports.map((r, i) => (
                  <li key={r.href} style={{ "--i": i } as CSSProperties}>
                    <Link href={r.href} className={s.row}>
                      <span className={s.no}>{r.no}</span>
                      <span className={s.title}>
                        {r.title}
                        {r.model && <small>Interactive model</small>}
                      </span>
                      <span className={s.fmt}>{r.format}</span>
                      <span className={s.min}>{r.minutes} min</span>
                      <svg className={s.tick} viewBox="0 0 18 14" aria-hidden="true">
                        <path d="M2 7.5 6.6 12 16 2" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
