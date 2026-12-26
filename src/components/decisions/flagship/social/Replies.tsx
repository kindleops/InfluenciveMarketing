"use client";

import { useState, type CSSProperties } from "react";
import c from "@/components/optic/controls.module.css";
import o from "@/components/optic/optic.module.css";
import { Behind } from "./Behind";
import { place as fit, PLACES } from "./model";
import { Crop } from "./parts";
import type { Answer, Frames, Shoot } from "./types";
import s from "./social.module.css";

const WAYS: [Answer, string][] = [
  ["here", "Answer here"],
  ["private", "Take it private"],
  ["leave", "Leave it"],
];

/** Under the post: three comments, three ways to handle each, and what each way does. */
export function Replies({ shoot, frames }: { shoot: Shoot; frames: Frames }) {
  const { setup: key, job, list, large } = shoot.replies;
  const x = shoot.setups.find((y) => y.key === key)!;
  const post = x.posts[job]!;
  const alt = x.alt["abc".indexOf(x.cover)];
  const [chose, setChose] = useState<Answer[]>(list.map((r) => r.best));
  const [open, setOpen] = useState(false);
  return (
      <div className={`${o.wrap} ${s.repliesGrid}`} data-open={open || undefined}>
        <figure>
          <span className={s.pinned} style={{ aspectRatio: "4 / 5" }} data-large={large ? "" : undefined}>
            <span className={s.whole} style={{ aspectRatio: "4 / 5" }}>
              {large ? (
                <picture>
                  <source type="image/avif" srcSet={`/services/social/${large}.avif`} />
                  <img className={s.large} src={`/services/social/${large}.webp`} alt={alt} width={1200} height={1500} loading="lazy" decoding="async" />
                </picture>
              ) : (
                <Crop shoot={shoot.id} setup={key} take={x.cover} at={fit(frames, key, x.cover, PLACES.feed!)} alt={alt} />
              )}
            </span>
          </span>
          <figcaption>
            <b>{post.hook}</b> {post.caption}
          </figcaption>
        </figure>
        <div>
          <Behind id="replies-title" title="Then people answer back" className={o.headline} open={open} onTurn={() => setOpen(!open)} />
          <p className={`${o.lede} ${s.sub}`}>Three comments under one post, and what each way of handling them does.</p>
          <ol className={s.thread} role="list">
            {list.map((r, i) => (
              <li key={r.text}>
                <blockquote>{r.text}</blockquote>
                <p className={s.who}>{r.from}</p>
                <fieldset className={`${c.segments} ${s.ways}`} style={{ "--n": WAYS.length, "--at": WAYS.findIndex(([k]) => k === chose[i]) } as CSSProperties} data-js="">
                  <legend className="sr-only">How to handle this comment</legend>
                  {WAYS.map(([k, name]) => (
                    <label key={k} className={c.segment}>
                      <input type="radio" name={`reply-${i}`} value={k} checked={chose[i] === k} onChange={() => setChose((v) => v.map((o, j) => (j === i ? k : o)))} />
                      <span>{name}</span>
                    </label>
                  ))}
                </fieldset>
                <p className={s.then} role="status" key={chose[i]} data-best={chose[i] === r.best || undefined}>
                  {chose[i] === r.best && <b>What we would do. </b>}
                  {r.then[chose[i]!]}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
  );
}
