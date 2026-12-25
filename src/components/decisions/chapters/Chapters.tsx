import type { Chapter } from "@/content/commercial/chapters/types";
import { Room, type Ground } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { Passage } from "../page/Lower";
import { InView } from "./InView";
import { VisualView } from "./Visuals";
import s from "./chapters.module.css";

/*
 * Why a service changes in an industry: a title, three chapters, then what
 * gets measured. Content: src/content/commercial/chapters; a page without
 * chapters makes the same case in prose.
 *
 * One reading column holds the words from the first chapter to the last
 * measure; each chapter's picture stands beside its words on the bare
 * ground, large enough to read. A chapter's short name opens its first
 * paragraph. The picture is always the chapter's last child, and every word
 * is in the server HTML.
 */
export function Chapters({ id, title, ground, prose, chapters, measures }: { id: string; title: string; ground: Ground; prose: string[]; chapters?: Chapter[]; measures: string[] }) {
  return (
    <Room id={id} ground={ground} aria-labelledby={`${id}-title`}>
      <div className={o.wrap}>
        <h2 id={`${id}-title`} className={`${o.headline} ${s.title}`}>
          {title}
        </h2>
        {chapters ? (
          <ol className={s.chapters} role="list">
            {chapters.map((c) => (
              <li key={c.title} className={s.chapter} data-visual={c.visual.type}>
                <div className={s.text}>
                  <h3 className={o.title}>{c.title}</h3>
                  {c.body.map((p, i) => (
                    <p key={p.slice(0, 40)} className={o.body}>
                      {i === 0 && <strong>{c.kicker}. </strong>}
                      {p}
                    </p>
                  ))}
                </div>
                <InView className={s.visual} amount={0.4}>
                  <VisualView visual={c.visual} />
                </InView>
              </li>
            ))}
          </ol>
        ) : (
          <div className={s.chapters}>
            <Passage text={prose} />
          </div>
        )}
        <div className={s.measures}>
          <h3 className={o.title}>What we measure</h3>
          <ul role="list">
            {measures.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </div>
    </Room>
  );
}
