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
 * Why a service changes in an industry: three chapters under headings of
 * their own, then what gets measured. The room's own name is for anyone who
 * hears the page; a reader starts with the first chapter. Content: src/content/commercial/chapters; a page without
 * chapters makes the same case in prose.
 *
 * The three chapters are set in three ways: the drawing to the right of its
 * words, across the whole width under them, and to the left. Lines that meet
 * and part need the width, so a route is always the one that gets it. The
 * drawing is always the chapter's last child, and every word is in the
 * server HTML.
 */
type Place = "right" | "whole" | "left";
function placesOf(chapters: Chapter[]): Place[] {
  const route = chapters.findIndex((c) => c.visual.type === "route");
  const wide = route < 0 ? 1 : route;
  const beside: Place[] = ["right", "left"];
  return chapters.map((_, k) => (k === wide ? "whole" : beside[(k > wide ? k - 1 : k) % 2]));
}

export function Chapters({ id, title, ground, prose, chapters, measures }: { id: string; title: string; ground: Ground; prose: string[]; chapters?: Chapter[]; measures: string[] }) {
  const places = chapters && placesOf(chapters);
  return (
    <Room id={id} ground={ground} aria-labelledby={`${id}-title`}>
      <div className={o.wrap}>
        <h2 id={`${id}-title`} className={chapters ? "sr-only" : o.headline}>
          <span>{title}</span>
        </h2>
        {chapters ? (
          <ol className={s.chapters} role="list">
            {chapters.map((c, k) => (
              <li key={c.title} className={s.chapter} data-visual={c.visual.type} data-place={places?.[k]}>
                <div className={s.text}>
                  <h3 className={o.headline}>{keepWhole(c.title)}</h3>
                  <div>
                    {c.body.map((p, i) => (
                      <p key={p.slice(0, 40)} className={o.body}>
                        {i === 0 && c.kicker && <strong>{c.kicker}. </strong>}
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
                <InView className={s.drawing} amount={0.45}>
                  <Drawing visual={c.visual} />
                </InView>
              </li>
            ))}
          </ol>
        ) : (
          <div className={`${s.chapters} ${s.prose}`}>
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
