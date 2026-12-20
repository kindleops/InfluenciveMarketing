import type { CSSProperties, ReactNode } from "react";
import type { Chapter } from "@/content/commercial/chapters/types";
import lower from "@/components/decisions/page/lower.module.css";
import { Gradient } from "../gradient/Gradient";
import { seedOf } from "../gradient/shader";
import { InView } from "./InView";
import { LiquidGlass } from "./LiquidGlass";
import { Icon, type IconName } from "./icons";
import { VisualView } from "./Visuals";
import { Glass } from "../material/Glass";
import type { Direction } from "../material/direction";
import s from "./chapters.module.css";

/*
 * The case under a combo page's hero, in chapters: a title, three chapters
 * (a numbered kicker, a short heading, one or two paragraphs, and one
 * visual), then what gets measured. Content: src/content/commercial/chapters.
 *
 * The page's art direction (../material/direction.ts) lights the section
 * with the service's environment and sets each chapter by an archetype from
 * the page's score, so no two chapters of a page, and no two sibling pages,
 * are composed alike: split (the field bleeding off the page's edge),
 * immersive (the field across the screen, the text on a lens of glass),
 * isolated (one large object on plain ground), editorial (display type,
 * the visual as marginalia), daylight (the light partner environment) and
 * diagram (across the width on a drawn grid). Styles and entrances:
 * chapters.module.css. What gets measured answers the last chapter: an
 * index on plain ground after a chapter in the field, a board of glass on
 * its own canvas after one on plain ground.
 *
 * The visual is always the chapter's last child, and every word is in the
 * server HTML.
 */

/** Small marks for the measure tiles: decoration, cycled in order. */
const MARKS: IconName[] = ["target", "gauge", "pulse", "grid", "clock", "layers"];

/** Each tile's share of a 12-column row: at most four a row, the last row filled. */
function spans(n: number) {
  const per = n <= 4 ? n : n % 4 === 0 ? 4 : 3;
  const rows = Math.ceil(n / per);
  const lastCount = n - per * (rows - 1);
  return Array.from({ length: n }, (_, i) => 12 / (i >= per * (rows - 1) ? lastCount : per));
}
/** What the page's art direction (../material/direction.ts) gives the chapters. */
export type ChaptersDirection = Pick<Direction, "score" | "envClass" | "lightClass" | "motion" | "style" | "flip">;

/** Without a direction: the field in every chapter, the sides alternating. */
const PLAIN_DIRECTION: ChaptersDirection = { score: ["split", "immersive", "split"], envClass: "", lightClass: "", motion: "settle", style: {}, flip: false };

export function Chapters({
  id,
  title,
  chapters,
  measures,
  direction = PLAIN_DIRECTION,
}: {
  id: string;
  title: ReactNode;
  chapters: Chapter[];
  measures: string[];
  direction?: ChaptersDirection;
}) {
  // What gets measured answers the last chapter: on plain ground after a
  // chapter in the field, on a canvas of its own after one on plain ground.
  const last = direction.score[(chapters.length - 1) % direction.score.length];
  const flatMeasures = direction !== PLAIN_DIRECTION && last !== "isolated" && last !== "diagram";
  const board = (
    <>
      <div className={s.mHead}>
        <span className={s.mApp} aria-hidden="true">
          <Icon name="gauge" size={14} />
        </span>
        <h3 className={s.mTitle}>What we measure</h3>
        <span className={s.mCount} aria-hidden="true">
          {String(measures.length).padStart(2, "0")}
        </span>
      </div>
      <ul className={s.mRows} role="list">
        {measures.map((m, i) => (
          <li key={m} style={{ "--d": i, "--span": spans(measures.length)[i] } as CSSProperties}>
            <span className={s.mTop} aria-hidden="true">
              <span className={s.mIdx}>{String(i + 1).padStart(2, "0")}</span>
              <span className={s.mMark}>
                <Icon name={MARKS[i % MARKS.length]} size={15} />
              </span>
            </span>
            <span className={s.mText}>{m}</span>
          </li>
        ))}
      </ul>
    </>
  );
  return (
    <section
      id={id}
      className={`${lower.block} ${s.section} ${direction.envClass}`}
      aria-labelledby={`${id}-title`}
      data-motion={direction.motion}
      style={direction.style}
    >
      <div aria-hidden="true" className={s.stage} />
      <div className={`${lower.wrap} ${s.wrap}`}>
        <header className={`${lower.head} ${s.head}`}>
          <h2 id={`${id}-title`} className={lower.h2}>
            {title}
          </h2>
        </header>

        <ol className={s.chapters} role="list">
          {chapters.map((c, i) => {
            const arch = direction.score[i % direction.score.length] ?? "split";
            const plain = arch === "isolated" || arch === "diagram";
            const side = (i + (direction.flip ? 1 : 0)) % 2 ? "start" : "end";
            const text = (
              <>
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
              </>
            );
            return (
              <li
                key={c.title}
                className={`${s.chapter} ${arch === "daylight" ? direction.lightClass : ""}`}
                data-arch={arch}
                data-side={side}
                data-flip={side === "start" && (arch === "split" || arch === "daylight") ? "" : undefined}
                data-visual={c.visual.type}
              >
                <InView className={s.text} amount={0.3}>
                  {arch === "immersive" ? (
                    <Glass tier="lens" className={s.caption} contentClassName={s.capIn} radius={26}>
                      {text}
                    </Glass>
                  ) : (
                    text
                  )}
                </InView>
                <InView className={s.visual} amount={0.4}>
                  {plain ? (
                    <div className={s.plain} data-arch={arch}>
                      {arch === "diagram" && <Drawing />}
                      <VisualView visual={c.visual} />
                    </div>
                  ) : (
                    <Gradient
                      seed={seedOf(c.title)}
                      className={s.canvas}
                      dots={arch === "split" || arch === "editorial"}
                      flip={arch === "immersive"}
                      cap={arch === "daylight" ? 0.25 : undefined}
                    >
                      <VisualView visual={c.visual} />
                    </Gradient>
                  )}
                </InView>
              </li>
            );
          })}
        </ol>

        {flatMeasures ? (
          <InView className={`${s.mWrap} ${s.mFlatWrap}`} amount={0.2}>
            <div className={`${s.measures} ${s.mFlat}`}>
              {board}
            </div>
          </InView>
        ) : (
          <InView className={s.mWrap} amount={0.3}>
            <Gradient seed={seedOf(measures.join(""))} className={s.mCanvas} dots>
              <LiquidGlass className={s.measures} contentClassName={s.mInner} data-pane="" refraction={false}>
                {board}
              </LiquidGlass>
            </Gradient>
          </InView>
        )}
      </div>
    </section>
  );
}

/**
 * The diagram's ground: a drawn grid under the visual, a rule across its top
 * with ticks, and crop marks at its corners. Decoration.
 */
function Drawing() {
  return (
    <span aria-hidden="true" className={s.drawing}>
      <span className={s.grid} />
      <span className={s.rule}>
        {Array.from({ length: 13 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      <span className={s.crop} data-c="tl" />
      <span className={s.crop} data-c="tr" />
      <span className={s.crop} data-c="bl" />
      <span className={s.crop} data-c="br" />
    </span>
  );
}
