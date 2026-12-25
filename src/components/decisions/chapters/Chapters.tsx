import type { Chapter } from "@/content/commercial/chapters/types";
import { Room, type Ground } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Passage } from "../page/Lower";
import { Tuck } from "../page/Tuck";
import { keepWhole } from "../page/words";
import { Drawing } from "./Drawings";
import { InView } from "./InView";
import s from "./chapters.module.css";

/*
 * Why a service changes in an industry: a quiet line that says so, three
 * chapters under headings of their own, then what gets measured. Content: src/content/commercial/chapters; a page without
 * chapters makes the same case in prose.
 *
 * The three chapters are set in three ways: the drawing to the right of its
 * words, then across the whole width under them, then to the left. A
 * chapter's short name opens its first paragraph. The drawing is always the
 * chapter's last child, and every word is in the server HTML.
 */
const PLACE = ["right", "whole", "left"] as const;

export function Chapters({ id, title, ground, prose, chapters, measures }: { id: string; title: string; ground: Ground; prose: string[]; chapters?: Chapter[]; measures: string[] }) {
  return (
    <Room id={id} ground={ground} aria-labelledby={`${id}-title`}>
      <div className={o.wrap}>
        <h2 id={`${id}-title`} className={chapters ? o.lede : o.headline}>
          {title}
        </h2>
        {chapters ? (
          <>
            <ol className={s.chapters} role="list">
              {chapters.map((c, k) => (
                <li key={c.title} className={s.chapter} data-visual={c.visual.type} data-place={PLACE[k % 3]}>
                  <div className={s.text}>
                    <h3 className={o.headline}>{keepWhole(c.title)}</h3>
                    <div>
                      {c.body.map((p, i) => (
                        <p key={p.slice(0, 40)} className={o.body}>
                          {i === 0 && <strong>{c.kicker}. </strong>}
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                  <InView className={s.drawing} amount={0.45}>
                    <Drawing visual={c.visual} id={`${id}-${k}`} />
                  </InView>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <div className={s.chapters}>
            <Passage text={prose} />
          </div>
        )}
        <div className={s.measures}>
          <Tuck id={`${id}-measures`} title="What we measure" className={o.title}>
            <ul role="list">
              {measures.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </Tuck>
        </div>
      </div>
    </Room>
  );
}
