"use client";

import { useState } from "react";
import env from "../../material/environments.module.css";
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
  const { setup: key, job, list } = shoot.replies;
  const x = shoot.setups.find((y) => y.key === key)!;
  const post = x.posts[job]!;
  const [chose, setChose] = useState<Answer[]>(list.map((r) => r.best));
  return (
    <div className={`${env.porcelain} ${s.replies}`} id="replies">
      <div className={`${s.wrap} ${s.repliesGrid}`}>
        <figure>
          <span className={s.pinned} style={{ aspectRatio: "4 / 5" }}>
            <Crop shoot={shoot.id} setup={key} take={x.cover} at={fit(frames, key, x.cover, PLACES.feed!)} alt={x.alt["abc".indexOf(x.cover)]} />
          </span>
          <figcaption>
            <b>{post.hook}</b> {post.caption}
          </figcaption>
        </figure>
        <div>
          <h3 className={s.h3}>Then people answer back</h3>
          <p className={s.sub}>Posting is half the job. Here is the other half. Choose how to handle each one.</p>
          <ol className={s.thread} role="list">
            {list.map((r, i) => (
              <li key={r.text}>
                <blockquote>{r.text}</blockquote>
                <p className={s.who}>{r.from}</p>
                <fieldset className={s.ways} data-js="">
                  <legend className="sr-only">How to handle this comment</legend>
                  {WAYS.map(([k, name]) => (
                    <label key={k}>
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
    </div>
  );
}
