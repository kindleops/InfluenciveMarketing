import type { CSSProperties, ReactNode } from "react";
import type { Chapter } from "@/content/commercial/chapters/types";
import lower from "@/components/decisions/page/lower.module.css";
import { Gradient } from "../gradient/Gradient";
import { seedOf } from "../gradient/shader";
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
 * The page stays clean graphite; the colour lives in the visuals. Each
 * visual is a gradient canvas (../gradient) with one compact liquid glass
 * card floating on it (./LiquidGlass, drawn by the canvas), and a small
 * figure from the card's data on its corner. What gets measured sits on a
 * wider canvas of its own.
 */
export function Chapters({ id, title, chapters, measures }: { id: string; title: ReactNode; chapters: Chapter[]; measures: string[] }) {
  return (
    <section id={id} className={`${lower.block} ${s.section}`} aria-labelledby={`${id}-title`}>
      <div aria-hidden="true" className={s.stage} />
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
                <Gradient seed={seedOf(c.title)} className={s.canvas} dots={1}>
                  <VisualView visual={c.visual} />
                </Gradient>
              </InView>
            </li>
          ))}
        </ol>

        <InView className={s.mWrap} amount={0.3}>
          <Gradient seed={seedOf(measures.join(""))} className={s.mCanvas} dots={1}>
            <LiquidGlass className={s.measures} contentClassName={s.mInner} data-pane="" refraction={false}>
              <div className={s.mHead}>
                <h3 className={s.mTitle}>What we measure</h3>
                <span className={s.mCount} aria-hidden="true">
                  {String(measures.length).padStart(2, "0")}
                </span>
              </div>
              <ul
                className={s.mRows}
                role="list"
                style={
                  {
                    "--mc": measures.length <= 5 ? measures.length : Math.ceil(measures.length / 2),
                  } as CSSProperties
                }
              >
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
          </Gradient>
        </InView>
      </div>
    </section>
  );
}
