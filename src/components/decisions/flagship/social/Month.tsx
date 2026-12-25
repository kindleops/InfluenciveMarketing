"use client";

import { useMemo, useState } from "react";
import { Segments } from "@/components/optic/controls";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { allowed, filler, place as fit, PLACES, SLOTS, type Plan } from "./model";
import { Crop, JOB, src, WEEK, when } from "./parts";
import type { Frames, Shoot } from "./types";
import s from "./social.module.css";

const WORDS = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

/** Four weeks as a wall of light: lit where a post has a job, open where one is missing. */
export function Month({ shoot, frames, plan, fresh, onFill, onTake }: { shoot: Shoot; frames: Frames; plan: Plan; fresh: number | null; onFill: (slot: number, setup: string) => void; onTake: (slot: number) => void }) {
  const [every, setEvery] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const extra = useMemo(() => filler(shoot), [shoot]);
  // A post that has just been put in is the one to look at; otherwise the first of the month.
  const [seen, setSeen] = useState(fresh);
  if (fresh !== seen) {
    setSeen(fresh);
    setSel(null);
  }
  const firstSet = SLOTS.findIndex((_, i) => plan[i]);
  const day = sel ?? SLOTS[fresh ?? Math.max(0, firstSet)]!.day;
  const slot = SLOTS.findIndex((x) => x.day === day);
  const good = Object.keys(plan).length;
  const gaps = SLOTS.length - good;
  const setup = shoot.setups.find((x) => x.key === (slot >= 0 ? plan[slot] : extra[day]?.setup));
  const job = slot >= 0 ? SLOTS[slot]!.job : undefined;
  const post = job && setup ? setup.posts[job] : undefined;
  const options = slot >= 0 && !setup ? shoot.setups.filter((x) => allowed(shoot, plan, slot, x.key) === "yes") : [];
  const feed = PLACES.feed!;
  const cutOf = (k: string, t: "a" | "b" | "c") => fit(frames, k, t, PLACES.square!);

  return (
    <Room as="div" tight className={s.month} id="month">
      <div className={`${o.wrap} ${s.monthGrid}`}>
        <header>
          <h3 className={o.headline}>The month it fills</h3>
          <p className={`${o.lede} ${s.sub}`}>Three posts a week, every one chosen for a reason. A setup may come back, but not within ten days.</p>
          <div className={s.pace} data-js="">
            <Segments
              label="How often to post"
              options={[
                { key: "three", label: "Three a week" },
                { key: "every", label: "Every day" },
              ]}
              value={every ? "every" : "three"}
              onChange={(k) => setEvery(k === "every")}
            />
          </div>
          <p className={s.tally} role="status">
            {every ? (
              <>
                {good + 16} posts. <b>{WORDS[good]} have a job.</b> The other sixteen are pictures you already had, posted because it was Wednesday.
              </>
            ) : gaps ? (
              <>
                {WORDS[good]} posts, all with a job. <b>{gaps === 1 ? "One day is" : `${WORDS[gaps]} days are`} still open.</b>
              </>
            ) : (
              <>Twelve posts, twelve jobs, one day of shooting.</>
            )}
          </p>
        </header>

        <div className={s.wall} data-every={every || undefined}>
          <div className={s.weekdays} aria-hidden="true">
            {WEEK.map((w) => (
              <span key={w}>
                {w[0]}
                <i>{w.slice(1, 3)}</i>
              </span>
            ))}
          </div>
          <ol role="list">
            {Array.from({ length: 28 }, (_, d) => {
              const i = SLOTS.findIndex((x) => x.day === d);
              const key = i >= 0 ? plan[i] : undefined;
              const x = shoot.setups.find((y) => y.key === key);
              const f = extra[d];
              if (i < 0)
                return (
                  <li key={d} data-idle="">
                    {every && f ? (
                      <button type="button" aria-pressed={day === d} aria-label={`${when(d)}: ${shoot.setups.find((y) => y.key === f.setup)!.name}, again. No job`} onClick={() => setSel(d)}>
                        <span className={s.pic}>
                          <Crop shoot={shoot.id} setup={f.setup} take={f.take} at={cutOf(f.setup, f.take)} small />
                        </span>
                      </button>
                    ) : (
                      <span aria-hidden="true" />
                    )}
                  </li>
                );
              return (
                <li key={d} data-lit={x ? "" : undefined} data-open={x ? undefined : ""} data-fresh={fresh === i || undefined}>
                  <button type="button" aria-pressed={day === d} aria-label={`${when(d)}: ${x ? `${x.name}, to ${JOB[SLOTS[i]!.job].name.toLowerCase()}` : `open. Needs a post to ${JOB[SLOTS[i]!.job].name.toLowerCase()}`}`} onClick={() => setSel(d)}>
                    {x ? (
                      <span className={s.pic}>
                        <Crop shoot={shoot.id} setup={x.key} take={x.cover} at={cutOf(x.key, x.cover)} small />
                      </span>
                    ) : null}
                    <b aria-hidden="true">{JOB[SLOTS[i]!.job].name}</b>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className={s.detail} key={`${day}-${setup?.key ?? "open"}`}>
          <p className={s.date}>{when(day)}</p>
          {setup && post ? (
            <>
              <span className={s.detailPic} style={{ aspectRatio: String(feed.ratio) }}>
                <span className={s.whole} style={{ aspectRatio: String(feed.ratio) }}>
                  <Crop shoot={shoot.id} setup={setup.key} take={setup.cover} at={fit(frames, setup.key, setup.cover, feed)} alt={setup.alt["abc".indexOf(setup.cover)]} />
                </span>
              </span>
              <div>
                <p className={s.hook}>{post.hook}</p>
                <p>{post.caption}</p>
                <p className={s.because}>
                  {JOB[job!].name}: it {JOB[job!].ask}.{" "}
                  <button type="button" data-js="" onClick={() => onTake(slot)}>
                    Take it out
                  </button>
                </p>
              </div>
            </>
          ) : setup ? (
            <>
              <span className={s.detailPic} style={{ aspectRatio: String(feed.ratio) }}>
                <span className={s.whole} style={{ aspectRatio: String(feed.ratio) }}>
                  <Crop shoot={shoot.id} setup={setup.key} take={extra[day]!.take} at={fit(frames, setup.key, extra[day]!.take, feed)} alt="" />
                </span>
              </span>
              <div>
                <p className={s.hook}>{setup.name}, again.</p>
                <p>It is the same picture from another angle. Nobody asked for it, it answers nothing, and it teaches the people who follow you to scroll past the next one.</p>
              </div>
            </>
          ) : (
            <div className={s.openDay}>
              <p className={s.hook}>Open. This day needs a post that {JOB[job!].ask}.</p>
              {options.length ? (
                <>
                  <p>From the same sheet, rested long enough:</p>
                  <ul role="list" data-js="">
                    {options.slice(0, 4).map((x) => (
                      <li key={x.key}>
                        <button type="button" onClick={() => onFill(slot, x.key)}>
                          <img src={src(shoot.id, x.key, x.cover, true)} alt="" width={420} height={280} loading="lazy" decoding="async" />
                          <span>{x.posts[job!]!.hook}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>Nothing on this sheet can do it without repeating itself. Leave the day empty, or shoot for it next time.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </Room>
  );
}
