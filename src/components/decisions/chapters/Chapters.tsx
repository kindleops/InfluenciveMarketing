import type { CSSProperties, ReactNode } from "react";
import type { Chapter } from "@/content/commercial/chapters/types";
import lower from "@/components/decisions/page/lower.module.css";
import { InView } from "./InView";
import { VisualView } from "./Visuals";
import s from "./chapters.module.css";

/*
 * The case under a combo page's hero, in chapters: a title, three chapters
 * (a numbered kicker, a short heading, one or two paragraphs, and one
 * visual, the layout mirrored from one to the next), then what gets
 * measured as plain rows. Content: src/content/commercial/chapters.
 */
export function Chapters({
  id,
  title,
  chapters,
  measures,
}: {
  id: string;
  title: ReactNode;
  chapters: Chapter[];
  measures: string[];
}) {
  return (
    <section id={id} className={`${lower.block} ${s.section}`} aria-labelledby={`${id}-title`}>
      <div className={lower.wrap}>
        <header className={`${lower.head} ${s.head}`}>
          <h2 id={`${id}-title`} className={lower.h2}>
            {title}
          </h2>
        </header>

        <ol className={s.chapters} role="list">
          {chapters.map((c, i) => (
            <li key={c.title} className={s.chapter} data-flip={i % 2 ? "" : undefined} data-visual={c.visual.type}>
              <InView className={s.text} amount={0.3}>
                <p className={s.kicker}>
                  <span className={s.kNum}>{String(i + 1).padStart(2, "0")}</span>
                  <span aria-hidden="true" className={s.kLine} />
                  <span>{c.kicker}</span>
                </p>
                <h3 className={s.h3}>{c.title}</h3>
                <div className={s.body}>
                  {c.body.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                </div>
              </InView>
              <InView className={s.visual} amount={0.4}>
                <VisualView visual={c.visual} />
              </InView>
            </li>
          ))}
        </ol>

        <div className={s.measures}>
          <h3 className={s.mTitle}>What we measure</h3>
          <ul className={s.mRows} role="list">
            {measures.map((m, i) => (
              <li key={m} style={{ "--d": i } as CSSProperties}>
                <span className={s.mIdx} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {m}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
