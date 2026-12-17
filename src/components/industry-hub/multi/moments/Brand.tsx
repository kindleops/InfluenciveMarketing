import { Ic } from "../../shared-b/atoms";
import u from "../../shared-b/ui.module.css";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import { Photo } from "../Photo";
import s from "./brand.module.css";

/*
 * Brand, content and social for a franchise system: one guide written
 * centrally and carried on every location page, and one post template
 * that each pool fills with its own photo and news, so three cities post
 * the same week in the same voice without looking copied. Halcyra Swim
 * School is fictional.
 */

const POSTS = [
  { city: "South Lamar · Austin", line: "Saturday spots open in Minnows 2", shot: "deck" as const },
  { city: "Frisco", line: "Meet Coach Ana, new on Tuesdays", shot: "side" as const },
  { city: "Cedar Park", line: "Founding families: we open Sat, Jun 6", shot: "lane" as const },
];

export function Brand() {
  return (
    <div className={`${u.app} ${s.app}`}>
      <section className={s.guide}>
        <p className={s.kick}>Parents · Guide</p>
        <p className={s.title}>When can a baby start swim lessons?</p>
        <p className={s.dek}>What to expect at six months, what a first lesson looks like, and what to pack.</p>
        <div className={s.carried}>
          <span>
            <Ic n="grid" size={13} /> Carried on all 62 location pages
          </span>
          <span className={s.with}>with each pool&rsquo;s Tadpoles times</span>
        </div>
      </section>
      <section className={s.social}>
        <p className={s.sh}>This week&rsquo;s posts, one template</p>
        <div className={s.posts}>
          {POSTS.map((p, i) => (
            <figure key={p.city} className={`${s.post} ${m.pop}`} style={at(500 + i * 280, 460)} {...(i === 2 ? cue(1300) : {})}>
              <Photo className={s.img} shot={p.shot} />
              <span className={s.band}>
                <b>{p.line}</b>
                <small>Halcyra {p.city}</small>
              </span>
            </figure>
          ))}
        </div>
        <p className={`${s.sched} ${m.rise}`} style={at(2100)}>
          <Ic n="cal" size={13} /> 3 local accounts · scheduled Thu, Apr 30, 7:30 am
        </p>
      </section>
    </div>
  );
}
