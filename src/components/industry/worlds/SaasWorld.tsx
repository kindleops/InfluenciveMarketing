"use client";

import { useState, type CSSProperties } from "react";
import { Switch } from "@/components/optic/controls";
import { useFilm, type Act } from "@/components/optic/film";
import { Keys } from "@/components/optic/industry/Keys";
import o from "@/components/optic/optic.module.css";
import { Button } from "@/components/ui/Button";
import { FOLLOWED, KEYS, OUT, READ, TRAIL } from "./saas";
import s from "./saas.module.css";

/*
 * 180 trial accounts as the keys of one board. A change to an invented
 * product is let out in waves, and a key lights when its account has it;
 * beside them, what it did. At the end one key is followed, from its first
 * visit to the signed deal. The switch takes the change back at any time.
 * All counts are in ./saas.ts.
 */
const STEPS = [
  "Switched off",
  "Ten accounts",
  "Twenty-five accounts",
  "All but nine",
  "One account",
];
const LAST = STEPS.length - 1;
const HOLD = [3600, 4600, 5000, 5000];
const ACT: Act[] = [
  { key: "release", label: "One release", beats: LAST, delay: (b) => HOLD[b] },
];
const NEXT = [
  "Let it out to 10 accounts",
  "Go on to 25 accounts",
  "Go on to all but nine",
  "Follow one account",
];
const FROM = { w1: 1, w2: 2, w3: 3, hold: 9 };

const TOLD = [
  {
    title: "Shipped, and switched off",
    text: "212 tests and 18 full runs passed, and the team’s own 14 people used it first. For 180 trial accounts nothing has changed yet.",
  },
  {
    title: "Ten accounts have the new setup checklist",
    text: `An early read: ${READ[0].users} trial users are a small sample, so the next wave has to confirm it.`,
  },
  {
    title: "Fifteen more, and it holds",
    text: "94 trial users now, and the time has come down again. Support hears less from the accounts that have it.",
  },
  {
    title: "Everybody but nine",
    text: "Those nine stay without it, so there is always something to compare with.",
  },
  {
    title: `${FOLLOWED} signs on day 41`,
    text: "Every stage carries where it came from, so the deal still knows the page it began on.",
  },
];

export function Experience() {
  const film = useFilm("release", ACT, { opening: "finished", starts: 0.45 });
  const [taken, setTaken] = useState<number>();
  const at = film.beat;
  const back = taken === at && !film.playing;
  const read = READ[Math.min(at, 3) - 1];
  const go = (to: number) => (film.still ? film.seek(to) : film.run(0, to, to));
  const count = back || at === 0 ? 0 : OUT[Math.min(at, 3) - 1];

  return (
    <div
      {...film.rootProps}
      className={s.world}
      data-demo=""
      data-following={at === LAST && !back ? "" : undefined}
      aria-label="A change to an invented product, let out to its trial accounts in waves"
    >
      <p className="sr-only">
        <span>
          {count} of {KEYS.length} trial accounts have the change.
        </span>
      </p>
      <div className={s.board}>
        {KEYS.map((k, i) => {
          const on = !back && at >= FROM[k.wave];
          const look = {
            "data-on": on ? "" : undefined,
            "data-new": on && at === FROM[k.wave] ? "" : undefined,
            style: {
              "--w": k.wave === "w3" ? k.rank * 5 : k.rank * 55,
            } as CSSProperties,
          };
          return k.wave === "w1" && k.rank === 0 ? (
            <i
              key={i}
              className={`${s.key} ${s.one}`}
              aria-hidden="true"
              {...look}
            >
              <span>
                Kestrel<em> Labs</em>
              </span>
            </i>
          ) : (
            <i key={i} className={s.key} aria-hidden="true" {...look} />
          );
        })}
      </div>

      <div className={s.under}>
        <div className={s.left}>
          <div
            className={s.read}
            data-shown={at < LAST ? "" : undefined}
            aria-hidden={at === LAST || undefined}
          >
            <p className={s.pair}>
              <span>
                <b>{(read ?? READ[0]).off}</b>
                <small>without the change</small>
              </span>
              <span data-shown={read ? "" : undefined}>
                <b>{(read ?? READ[0]).on}</b>
                <small>with it</small>
              </span>
            </p>
            <p className={o.small}>
              Minutes from the first visit to a finished setup, for the trial
              user in the middle
            </p>
          </div>
          <ol
            className={s.trail}
            role="list"
            data-shown={at === LAST ? "" : undefined}
            aria-hidden={at < LAST || undefined}
            aria-label={`${FOLLOWED}, from the first visit to the signed deal`}
          >
            {TRAIL.map((t, i) => (
              <li key={t.day} style={{ "--i": i } as CSSProperties}>
                <b>Day {t.day}</b>
                <span>{t.what}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className={s.told}>
          {[
            ...TOLD,
            {
              title: "Taken back, for every account at once",
              text: "One switch, and no new release. What was measured until now stays measured.",
            },
          ].map((t, i) => {
            const on = back ? i === TOLD.length : i === at;
            return (
              <div
                key={t.title}
                className={s.tell}
                data-on={on ? "" : undefined}
                aria-hidden={!on}
              >
                <h3 className={o.title}>{t.title}</h3>
                <p className={o.body}>{t.text}</p>
              </div>
            );
          })}
          <div className={s.go}>
            {at < LAST ? (
              <Button onClick={() => go(at + 1)}>{NEXT[at]}</Button>
            ) : (
              <Button variant="secondary" onClick={() => go(0)}>
                Begin again
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className={s.way}>
        <div className={s.keys}>
          <Keys
            film={film}
            steps={STEPS}
            replay={() => {
              setTaken(undefined);
              if (film.still) film.seek(0);
              else film.run(0, 0, LAST);
            }}
          />
        </div>
        <Switch
          checked={at > 0 && !back}
          disabled={at === 0}
          onChange={(e) => {
            film.seek(at);
            setTaken(e.target.checked ? undefined : at);
          }}
        >
          The new checklist
        </Switch>
      </div>
    </div>
  );
}
