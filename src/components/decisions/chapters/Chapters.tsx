import type { CSSProperties, ReactNode } from "react";
import type { Chapter } from "@/content/commercial/chapters/types";
import lower from "@/components/decisions/page/lower.module.css";
import { InView } from "./InView";
import { LiquidGlass } from "./LiquidGlass";
import { VisualView } from "./Visuals";
import s from "./chapters.module.css";

/*
 * The case under a combo page's hero, in chapters: a title, three chapters
 * (a numbered kicker, a short heading, one or two paragraphs, and one
 * visual, the layout mirrored from one to the next), then what gets
 * measured as a pane of glass tiles. Content: src/content/commercial/chapters.
 *
 * The section is a lit stage: slow colour fields and a fine grid behind
 * everything, and under each visual its own light, so the liquid glass
 * (./LiquidGlass) has colour and edges to bend.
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
      <div aria-hidden="true" className={s.stage} data-ambient="">
        <span className={s.field} data-f="1" />
        <span className={s.field} data-f="2" />
        <span className={s.field} data-f="3" />
        <span className={s.field} data-f="4" />
      </div>
      <div className={`${lower.wrap} ${s.wrap}`}>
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
                  <span className={s.kWord}>{c.kicker}</span>
                </p>
                <h3 className={s.h3}>{c.title}</h3>
                <div className={s.body}>
                  {c.body.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                </div>
              </InView>
              <InView className={s.visual} amount={0.4}>
                <span aria-hidden="true" className={s.light} data-c={i % 3}>
                  <span className={s.halo} />
                  <span className={s.lgrid} />
                  <span className={s.band} />
                  <span className={s.core} />
                  <span className={s.ring} />
                  <span className={s.arc} />
                  <span className={s.flare} />
                </span>
                <VisualView visual={c.visual} />
              </InView>
            </li>
          ))}
        </ol>

        <InView className={s.mWrap} amount={0.3}>
          <span aria-hidden="true" className={s.mLight}>
            <span className={s.halo} />
            <span className={s.lgrid} />
            <span className={s.band} />
            <span className={s.core} />
            <span className={s.ring} />
            <span className={s.flare} />
          </span>
          <LiquidGlass className={s.measures} contentClassName={s.mInner} bevel={20} scale={56}>
            <div className={s.mHead}>
              <h3 className={s.mTitle}>What we measure</h3>
              <span className={s.mCount} aria-hidden="true">
                {String(measures.length).padStart(2, "0")}
              </span>
            </div>
            <ul className={s.mRows} role="list" style={{ "--mc": measures.length <= 5 ? measures.length : Math.ceil(measures.length / 2) } as CSSProperties}>
              {measures.map((m, i) => (
                <li key={m} style={{ "--d": i } as CSSProperties}>
                  <span className={s.mIdx} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={s.mText}>{m}</span>
                </li>
              ))}
            </ul>
          </LiquidGlass>
        </InView>
      </div>
    </section>
  );
}
