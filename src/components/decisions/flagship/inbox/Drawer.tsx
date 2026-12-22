"use client";

import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import { BULK, DAYS, FIRSTS, FOUND, LIMIT, OURS, PACES, READERS, date, done, fixes, month, year, type Choices, type Mail, type Outcome, type Setup } from "./model";
import type { Letter, Year } from "./types";
import s from "./inbox.module.css";

/*
 * The drawer. You stand at one day of the reader's year; every letter she has
 * been sent stands behind it, further off the older it is, in two rows: the
 * inbox and spam. The nearest is whole and can be read. Change what is sent
 * and the whole year is worked out again (./model.ts).
 *
 * It walks the year by itself once, as we found it, and never again after the
 * visitor touches anything. The server renders a day in May, at rest.
 */

const n0 = (x: number) => x.toLocaleString("en-US");
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
const VOLUMES = [500, 1000, 2000, 4000, 5000, 8000, 12000, 20000, 50000, 100000];
const CHECKS: { key: keyof Setup; label: string }[] = [
  { key: "spf", label: "SPF record" },
  { key: "dkim", label: "DKIM signature" },
  { key: "dmarc", label: "DMARC record" },
  { key: "aligned", label: "From address on that domain" },
  { key: "unsub", label: "One-click unsubscribe" },
];
const END = DAYS - 1;
/** Where it stands before anyone has walked: both rows have filled by then. */
const REST = 129;
/** The walk through the year, days a second. */
const WALK = 34;
/** How far off a letter stands: its age, and the letters in front of it, which also take up room. */
const FAR = 34;
const size = (days: number, ahead: number) => 1 / (1 + (days * 0.6 + ahead * 1.6) / FAR);
const same = (a: Choices, b: Choices) => JSON.stringify({ ...a, daily: 0 }) === JSON.stringify({ ...b, daily: 0 });

export function Drawer({ y, guide }: { y: Year; guide?: { href: string; label: string } }) {
  const [c, setC] = useState<Choices>(FOUND);
  const [day, setDay] = useState(REST);
  const [playing, setPlaying] = useState(false);
  const o = useMemo(() => year(y, c), [y, c]);
  const scene = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  const touch = () => {
    touched.current = true;
    setPlaying(false);
  };
  const set = (next: Partial<Choices>) => {
    touch();
    setC({ ...c, ...next });
  };

  /* Walks once when it is first seen; stops off screen and in a hidden tab. */
  const seen = useRef(false);
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      (all) => {
        // A busy page hands over several at once; the last is where it stands.
        const x = all[all.length - 1];
        seen.current = x.isIntersecting;
        if (x.intersectionRatio >= 0.55 && !touched.current && !still) {
          touched.current = true;
          setDay(0);
          setPlaying(true);
        }
      },
      { threshold: [0, 0.55] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = 0;
    let at = -1;
    const step = (ts: number) => {
      raf = requestAnimationFrame(step);
      const dt = last ? Math.min(ts - last, 60) : 0;
      last = ts;
      if (!seen.current) return;
      setDay((d) => {
        if (at < 0 || Math.floor(at) !== d) at = d;
        at = Math.min(END, at + (dt / 1000) * WALK);
        return Math.floor(at);
      });
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  if (playing && day >= END) setPlaying(false);

  /* What has arrived by today, and where today stands. */
  const come = useMemo(() => o.mails.filter((m) => m.day <= day), [o, day]);
  const over = o.door === "refused" ? 0 : o.left?.how === "unsubscribed" ? o.left.day : o.stopped;
  const silent = over != null && day > over;
  const front = silent ? null : come.at(-1);
  const base = silent ? Math.max(over + 12, day) : (front?.day ?? 0);
  const inbox = come.filter((m) => m.fate !== "spam");
  const opened = inbox.filter((m) => m.fate === "opened").length;
  const spam = come.length - inbox.length;
  const acts = done(y, o, day);
  const she = y.she.toLowerCase();

  /* Where each stands, and which of the ones behind have room for their subject line. */
  const { slips, months } = useMemo(() => {
    const nearest: Record<string, number> = {};
    const back = [...come].reverse();
    const lead = front ? 0 : 1;
    const slips = back.map((m, i) => {
      const lane = m.fate === "spam" ? "spam" : "inbox";
      const k = size(base - m.day, i + lead);
      const gap = (nearest[lane] ?? (m === front ? 9 : 1.12)) - k;
      nearest[lane] = k;
      return { m, k: Math.round(k * 1e4) / 1e4, lane, room: k < 0.32 ? 0 : gap > 0.14 ? 2 : gap > 0.06 ? 1 : 0 };
    });
    const spamFrom = come.find((m) => m.fate === "spam")?.day ?? Infinity;
    const spamBack = slips.filter((x) => x.lane === "spam").at(-1)?.k ?? 1;
    const months: { i: number; k: number; left: boolean }[] = [];
    for (let i = FIRSTS.length - 1; i >= 0; i--) {
      const d = FIRSTS[i];
      if (d > base) continue;
      const k = Math.round(size(base - d, back.filter((m) => m.day >= d).length + lead) * 1e4) / 1e4;
      if ((months.at(-1)?.k ?? 1) - k < 0.034 || k > 0.64) continue;
      // Named on the side where nothing stands in front of it, and clear of the top of the furthest spam.
      const left = d >= spamFrom;
      if (!left && k > spamBack * 0.55 - 0.02) continue;
      months.push({ i, k, left });
    }
    return { slips, months };
  }, [come, base, front]);
  const empty = front?.fate === "spam" ? (inbox.length ? `Nothing here since ${date(inbox.at(-1)!.day)}.` : "Nothing reaches the inbox.") : front && !spam ? "Nothing in spam." : null;

  const walk = (e: MouseEvent) => {
    const to = (e.target as HTMLElement).closest<HTMLElement>("[data-day]")?.dataset.day;
    if (to == null) return;
    touch();
    setDay(+to);
  };
  const list = fixes(c, o.worst);
  const [verdict, why] = says(c, o, list);
  const now = date(day);
  const tag = front && (front.fate === "spam" ? "In spam" : front.fate === "opened" ? (front.kind === "need" ? `Opened. ${y.she} ${y.did}.` : "Opened") : "Not opened");

  return (
    <div className={s.stage} style={{ "--brand": y.color } as CSSProperties} data-live="">
      <div className={s.bar}>
        <p className={s.site}>
          <span className={s.logo} aria-hidden="true">
            {y.mark}
          </span>
          <span className={s.name}>{y.name}</span> <span className={s.example}>Example business, simulated reader</span>
        </p>
        <div className={s.switch} role="group" aria-label="What is sent">
          <button type="button" aria-pressed={same(c, FOUND)} onClick={() => set({ ...FOUND, daily: c.daily })}>
            As we found it
          </button>
          <button type="button" aria-pressed={same(c, OURS)} onClick={() => set({ ...OURS, daily: c.daily })}>
            As we would send it
          </button>
        </div>
      </div>

      <div className={s.hall}>
        <div className={s.sum}>
          <p className={s.big}>
            {o.door === "refused" ? (
              <>
                Nothing arrives. <em>Unsigned mail is turned away.</em>
              </>
            ) : (
              <>
                {come.length === 1 ? "1 letter" : `${n0(come.length)} letters`}. <em>{opened === 0 ? `${y.she} opened none.` : `${y.she} opened ${opened === come.length ? (opened === 1 ? "it" : "every one") : n0(opened)}.`}</em>
              </>
            )}
          </p>
          <p className={s.fate}>{fate(y, o, day)}</p>
        </div>
        <div ref={scene} className={s.scene} data-front={front?.fate === "spam" ? "spam" : "inbox"} onClick={walk}>
          <span className={s.floor} aria-hidden="true" />
          <div aria-hidden="true">
            {months.map((m) => (
              <span key={m.i} className={s.month} data-left={m.left || undefined} style={{ "--k": m.k } as CSSProperties}>
                <span>{month(m.i)}</span>
              </span>
            ))}
            {slips.map(({ m, k, lane, room }, i) => (
              <Slip key={m.id} letter={m.letter} day={m.day} k={k} lane={lane} room={room} fate={m.fate} z={slips.length - i} front={m === front} />
            ))}
          </div>
          {front ? (
            <article className={`${s.front} ${s.slip}`} data-lane={front.fate === "spam" ? "spam" : "inbox"} data-fate={front.fate} key={front.id}>
              <p className={s.meta}>
                <span>{date(front.day)}</span>
                <span className={s.tag}>{tag}</span>
              </p>
              <h3 className={s.subject}>{front.letter.subject}</h3>
              <p className={s.body}>{front.letter.body}</p>
              {front.letter.act && <span className={s.act}>{front.letter.act}</span>}
            </article>
          ) : (
            <p className={`${s.front} ${s.slip} ${s.quiet}`} data-lane="inbox">
              {o.door === "refused" ? "No letters. The mailbox provider refused them at the door." : o.stopped != null && !o.left ? `Nothing since ${date(o.stopped)}. You stopped when ${she} did.` : `Nothing since ${date(over!)}. ${y.she} unsubscribed.`}
            </p>
          )}
          {empty && (
            <p className={`${s.slip} ${s.quiet} ${s.beside}`} data-lane={front!.fate === "spam" ? "inbox" : "spam"}>
              {empty}
            </p>
          )}
        </div>
        <p className={s.lanes}>
          <span>
            Inbox <b>{n0(inbox.length)}</b>
          </span>
          <span>
            Spam <b>{n0(spam)}</b>
          </span>
        </p>
        {/* On a phone a letter is half the screen wide: its place is seen above, its words are read here. */}
        <p className={s.reading}>
          {front && (
            <>
              <b>{tag!.replace(/\.$/, "")}.</b> {front.letter.body}
            </>
          )}
        </p>
      </div>

      <div className={s.time}>
        <button
          type="button"
          className={s.play}
          aria-label={playing ? "Pause" : "Play the year"}
          onClick={() => {
            touched.current = true;
            if (!playing && day >= END) setDay(0);
            setPlaying(!playing);
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
            {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}
          </svg>
        </button>
        <div className={s.track}>
          <span className={s.needs} aria-hidden="true">
            {y.needs.map((n) => {
              const got = o.mails.some((m) => m.kind === "need" && m.day === n.day && m.fate === "opened");
              return <i key={n.day} style={{ left: `${(100 * n.day) / END}%` }} data-how={got && !n.anyway ? "letter" : n.anyway ? "anyway" : "missed"} data-due={n.day <= day || undefined} />;
            })}
          </span>
          <input
            type="range"
            min={0}
            max={END}
            value={day}
            aria-label="Day of the year"
            aria-valuetext={now}
            style={{ "--at": `${(100 * day) / END}%` } as CSSProperties}
            onChange={(e) => {
              touch();
              setDay(+e.target.value);
            }}
          />
          <span className={s.months} aria-hidden="true">
            {FIRSTS.map((d, i) => (
              <span key={d} style={{ left: `${(100 * d) / END}%` }}>
                {month(i)[0]}
              </span>
            ))}
          </span>
        </div>
        <p className={s.today} aria-live={playing ? "off" : "polite"}>
          {now}
        </p>
      </div>
      <div className={s.worth}>
        <p>
          <b>
            {acts.all} {acts.all === 1 ? y.act.one : y.act.many}
          </b>
          {acts.all === 0 ? " yet." : `, ${acts.anyway === acts.all ? (acts.all === 1 ? "one" : "all ones") : `${acts.anyway} of them ones`} ${y.act.anyway}.`}
          <span className={s.key} aria-hidden="true">
            <i data-how="anyway" data-due="" /> Anyway <i data-how="letter" data-due="" /> From a letter <i data-how="missed" data-due="" /> Missed
          </span>
        </p>
        <p>
          <b>{n0(o.still)}</b> of {n0(READERS)} readers like {y.her} still open your mail in December.
        </p>
      </div>

      <div className={s.panel}>
        <fieldset className={s.group}>
          <legend className={s.h3}>What do you send?</legend>
          <label className={s.slide}>
            <span>
              Campaigns <b>{PACES[c.pace].label}</b>
            </span>
            <input type="range" min={0} max={PACES.length - 1} value={c.pace} aria-valuetext={PACES[c.pace].label} style={{ "--at": `${(100 * c.pace) / (PACES.length - 1)}%` } as CSSProperties} onChange={(e) => set({ pace: +e.target.value })} />
          </label>
          <Toggle label={y.say.aimed} on={c.aimed} set={(v) => set({ aimed: v })} />
          <Toggle label={y.say.need} on={c.need} set={(v) => set({ need: v })} />
          <Toggle label={`Stop when ${she} stops opening`} on={c.stop} set={(v) => set({ stop: v })} />
        </fieldset>
        <fieldset className={s.group}>
          <legend className={s.h3}>Will Gmail and Yahoo accept your mail?</legend>
          <label className={s.slide}>
            <span>
              Messages a day to Gmail <b>{n0(c.daily)}</b>
            </span>
            <input type="range" min={0} max={VOLUMES.length - 1} value={Math.max(0, VOLUMES.indexOf(c.daily))} aria-valuetext={n0(c.daily)} style={{ "--at": `${(100 * VOLUMES.indexOf(c.daily)) / (VOLUMES.length - 1)}%` } as CSSProperties} onChange={(e) => set({ daily: VOLUMES[+e.target.value] })} />
          </label>
          <div className={s.checks}>
            {CHECKS.map((k) => (
              <Toggle key={k.key} label={k.label} on={c.on[k.key]} set={(v) => set({ on: { ...c.on, [k.key]: v } })} />
            ))}
          </div>
          <div className={s.verdict} aria-live="polite">
            <p>
              <b>{verdict}</b> {why}
            </p>
            {list.length > 0 && (
              <ol>
                {list.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ol>
            )}
          </div>
        </fieldset>
        <YearStrip o={o} day={day} line={o.door === "refused" ? "Nothing arrives." : `${n0(come.length)} ${come.length === 1 ? "letter" : "letters"}, ${n0(opened)} opened`} now={now} inbox={inbox.length} spam={spam} />
      </div>
      <p className={s.foot}>
        An invented business and simulated readers. The sender rules are Gmail’s and Yahoo’s published ones; how readers tire is a simple model. In life a provider turns against a sender by degrees, not on one day.{" "}
        {guide && <Link href={guide.href}>{guide.label}</Link>}
      </p>
    </div>
  );
}

/**
 * The hall in two lines, docked at the foot of a phone's screen while the
 * controls below it are used: every letter of the year in its place, the ones
 * still to come paler. What it says is said above, so it is hidden from
 * assistive technology.
 */
function YearStrip({ o, day, line, now, inbox, spam }: { o: Outcome; day: number; line: string; now: string; inbox: number; spam: number }) {
  const ticks = (fates: Mail["fate"][], come: boolean) =>
    o.mails
      .filter((m) => fates.includes(m.fate) && m.day <= day === come)
      .map((m) => `M${m.day} 0V10`)
      .join("");
  const rows: [string, number, Mail["fate"][]][] = [
    ["Inbox", inbox, ["ignored", "opened"]],
    ["Spam", spam, ["spam"]],
  ];
  return (
    <div className={s.dock} aria-hidden="true">
      <p>
        <b>{line}</b> <span>by {now}</span>
      </p>
      {rows.map(([name, n, fates]) => (
        <div key={name} className={s.lane}>
          <span>
            {name} <b>{n0(n)}</b>
          </span>
          <svg viewBox={`0 0 ${END} 10`} preserveAspectRatio="none">
            {fates.map((f) => (
              <g key={f} data-fate={f}>
                <path d={ticks([f], false)} opacity="0.3" />
                <path d={ticks([f], true)} />
              </g>
            ))}
          </svg>
        </div>
      ))}
      <i style={{ "--at": day / END } as CSSProperties} />
    </div>
  );
}

const Slip = memo(function Slip({ letter, day, k, lane, room, fate, z, front }: { letter: Letter; day: number; k: number; lane: string; room: number; fate: Mail["fate"]; z: number; front: boolean }) {
  return (
    <div className={s.slip} data-lane={lane} data-fate={fate} data-day={day} data-hidden={front || undefined} style={{ "--k": k, zIndex: z } as CSSProperties}>
      {room > 0 && (
        <span className={s.line} data-room={room}>
          {letter.subject}
        </span>
      )}
    </div>
  );
});

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className={s.toggle}>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => set(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

type O = ReturnType<typeof year>;

/** What has become of her by today, in a sentence. */
function fate(y: Year, o: O, day: number) {
  if (o.door === "refused") return `${cap(y.she)} never hears from you.`;
  if (o.door === "spam") return "Every letter is filed as spam before anyone reads it.";
  if (o.left && day >= o.left.day) return o.left.how === "reported" ? `${date(o.left.day)}: ${y.she.toLowerCase()} pressed “report spam”.` : `${date(o.left.day)}: ${y.she.toLowerCase()} unsubscribed.`;
  if (o.flagged != null && day >= o.flagged) return `${date(o.flagged)}: too many readers reported spam. Now everyone’s mail goes there, ${y.her === "her" ? "hers" : "his"} too.`;
  if (o.stopped != null && day >= o.stopped) return `${date(o.stopped)}: sixty days unopened, so you wrote once more and stopped.`;
  return y.who;
}

function says(c: Choices, o: O, list: string[]): [string, string] {
  if (o.door === "refused") return ["No.", "It is turned away at the door."];
  if (o.door === "spam") return ["No.", "It is signed poorly for a bulk sender, so it goes to spam."];
  if (o.flagged != null) return [`Until ${date(o.flagged)}.`, `Then spam reports pass ${LIMIT} in 1,000, the limit.`];
  if (list.length) return ["For now.", "But it breaks a rule for bulk senders."];
  return ["Yes.", c.daily >= BULK ? `Reports peak at ${o.worst.toFixed(1)} in 1,000. The limit is ${LIMIT}.` : `Under ${n0(BULK)} a day fewer rules apply. These still help.`];
}
