"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ENOUGH, MINUTES, START, finished, got, held, left, linesOf, marksOn, minuteOf, nameOf, put, reads, stageOf, type State, type View } from "./model";
import { Figure } from "./Figure";
import type { Gap, Piece } from "./types";
import s from "./content.module.css";

/*
 * The manuscript: one article that is edited in place, from top to bottom,
 * until it can be printed. A competitor's name on the byline shows which
 * lines are anyone's; they are struck. The gaps are filled from twenty
 * minutes of an expert's time, which a poor question wastes. The checker
 * marks what was said wrongly, and somebody named by role signs. Then the
 * page closes up around the lines a reply, a newsletter or a talk needs:
 * they are the same lines, still in their places.
 *
 * The margin on the left says what the editor is looking at and holds what
 * can be done about it; the margin on the right belongs to the lines.
 *
 * On screen for the first time the name changes by itself, once. Anything
 * the visitor does ends that for good, and it can be paused. Reduced motion
 * gets no such start.
 */

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
const lower = (x: string) => x[0].toLowerCase() + x.slice(1);

export function Manuscript({ piece: p }: { piece: Piece }) {
  const [st, setSt] = useState<State>(START);
  const [signing, setSigning] = useState(false);
  const [tour, setTour] = useState<"wait" | "on" | "held" | "off">("wait");
  const root = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLParagraphElement>(null);
  const clock = useRef(0);
  const timer = useRef(0);

  const stage = stageOf(st);
  const name = nameOf(p, st);
  const answers = got(p, st);
  const mins = left(p, st);
  const why = held(p, st);
  const marks = marksOn(p, st);
  const cut = st.view === "piece" ? null : p.cuts.find((c) => c.key === st.view)!;
  const uses = linesOf(p, st, st.view);
  const common = p.draft.filter((d) => !d.own).length;

  /* ---- What can be done ------------------------------------------------------------ */
  const go = (patch: Partial<State>, move = false) => {
    setTour("off");
    setSt((v) => ({ ...v, ...patch }));
    if (!move) return;
    requestAnimationFrame(() => {
      hand.current?.focus({ preventScroll: true });
      const top = root.current?.getBoundingClientRect().top ?? 0;
      const over = root.current?.previousElementSibling?.getBoundingClientRect();
      // The section's heading is either all in view or all out of it, never cut by the screen's top.
      const cut = !!over && over.top < 0 && over.bottom > 0;
      if (cut || top < 0 || top > innerHeight * 0.5) root.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };
  const ask = (key: string) => go({ asked: [...st.asked, key] });
  const sign = () => {
    if (why || signing) return;
    setTour("off");
    setSigning(true);
    timer.current = window.setTimeout(() => {
      setSigning(false);
      go({ signed: true }, true);
    }, 1200);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /* ---- The name changes once by itself --------------------------------------------- */
  useEffect(() => {
    const el = root.current;
    if (!el || tour === "off" || tour === "held") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const io = new IntersectionObserver(
      ([e]) => {
        seen = !!e?.isIntersecting;
        if (seen) setTour((t) => (t === "wait" ? "on" : t));
      },
      { rootMargin: "-35% 0px -35% 0px" },
    );
    io.observe(el);
    if (tour === "wait") return () => io.disconnect();
    const id = window.setInterval(() => {
      if (seen && !document.hidden) clock.current += 100;
      if (clock.current > 2600) {
        setSt((v) => (v.tried ? v : { ...v, name: 1, tried: true }));
        setTour("off");
      }
    }, 100);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, [tour]);

  /* ---- The left margin -------------------------------------------------------------- */
  let head: string;
  let text: ReactNode;
  if (stage === "draft") {
    head = "Nothing here is wrong.";
    text = "It was written from a keyword, and so was everyone else’s. Put a competitor’s name on it and read it again.";
  } else if (stage === "tried") {
    head = st.name ? `${WORDS[common]} of ${lower(WORDS[p.draft.length])} lines are still true.` : `${WORDS[common]} lines passed under another name.`;
    text = "A reader can get those anywhere, so they give nobody a reason to call you. One line could only be yours.";
  } else if (stage === "interview") {
    head = mins === 1 ? "minute left" : "minutes left";
    text = `With the ${p.expert}. There are four gaps and one conversation. Some questions only bring back what everybody knows.`;
  } else if (stage === "check") {
    head = marks.length ? `${WORDS[marks.length]} ${marks.length === 1 ? "thing" : "things"} to put right.` : "Nothing to put right.";
    text = `People say things a little wrong when they talk. Nothing goes out until the ${p.signer} signs it.`;
  } else {
    head = cut ? cut.to : `Signed by the ${p.signer}.`;
    text = cut ? "Every black line is in the article. Only the violet ones are new." : `Written in ${MINUTES - mins} minutes of the ${p.expert}’s time. Now the same lines go where people will read them.`;
  }

  return (
    <div ref={root} className={s.desk} data-stage={stage} data-view={st.view} data-testid="manuscript">
      <div className={s.hand}>
        <div className={s.say}>
          {stage === "interview" ? (
            <p className={s.mins} aria-hidden="true">
              {mins}
            </p>
          ) : null}
          <p ref={hand} tabIndex={-1} className={s.head} aria-live="polite" data-testid="hand">
            {stage === "interview" ? <span className={s.hide}>{mins} </span> : null}
            {head}
          </p>
          {stage === "interview" ? (
            <span className={s.ticks} aria-hidden="true">
              {Array.from({ length: MINUTES }, (_, i) => (
                <i key={i} data-gone={i < MINUTES - mins || undefined} />
              ))}
            </span>
          ) : null}
          <p className={s.text}>{text}</p>
        </div>

        <div className={s.do}>
          {stage === "draft" || stage === "tried" ? (
            <fieldset className={s.names}>
              <legend>On the byline</legend>
              {[p.business, ...p.rivals].map((n, i) => (
                <label key={n}>
                  <input type="radio" name="byline" checked={st.name === i} onChange={() => go({ name: i as State["name"], tried: st.tried || i > 0 })} />
                  <span>{n}</span>
                </label>
              ))}
            </fieldset>
          ) : null}
          {stage === "tried" ? (
            <button type="button" className={s.main} onClick={() => go({ struck: true, name: 0 }, true)}>
              Strike them
            </button>
          ) : null}
          {stage === "interview" ? (
            <button type="button" className={s.main} aria-disabled={!!why} onClick={() => !why && go({ written: true }, true)}>
              Write it up
            </button>
          ) : null}
          {stage === "check" ? (
            <button type="button" className={s.main} aria-disabled={!!why || signing} onClick={sign}>
              {signing ? `With the ${p.signer}` : "Send it to be signed"}
            </button>
          ) : null}
          {(stage === "interview" || stage === "check") && (why || answers.length >= ENOUGH) ? (
            <p className={s.why} role="status">
              {why ?? (stage === "interview" ? (answers.length < 4 ? "You can stop here. The gaps close up." : "Every gap is filled.") : "Nothing is in the way.")}
            </p>
          ) : null}
          {stage === "out" ? (
            <fieldset className={s.names} data-big="">
              <legend>Read it as</legend>
              {[{ key: "piece" as View, name: "The article" }, ...p.cuts].map((c) => (
                <label key={c.key}>
                  <input type="radio" name="view" checked={st.view === c.key} onChange={() => go({ view: c.key })} />
                  <span>{c.name}</span>
                </label>
              ))}
            </fieldset>
          ) : null}
          <p className={s.skip}>
            {stage === "out" ? null : (
              <button type="button" onClick={() => go(finished(p), true)}>
                Skip to the finished piece
              </button>
            )}
            {stage === "draft" ? null : (
              <button type="button" onClick={() => go(START, true)}>
                Start again
              </button>
            )}
            {tour === "on" || tour === "held" ? (
              <button type="button" onClick={() => setTour((t) => (t === "on" ? "held" : "on"))}>
                {tour === "on" ? "Pause" : "Play"}
              </button>
            ) : null}
          </p>
        </div>
      </div>

      <div className={s.sheet} data-testid="sheet">
        <Row show={stage === "out" && (!cut || cut.key === "talk")} keep={false} className={s.plate}>
          <Figure figure={p.figure} />
        </Row>
        <div className={s.top}>
          <p className={s.asked}>{cut ? cut.name : p.asked}</p>
          <h3 className={s.title} key={cut?.key ?? "piece"}>
            {cut ? cut.title : p.title}
          </h3>
          <p className={s.by}>
            {cut ? "From" : "By"} <b key={name}>{name}</b>
            {cut ? <span>, the {p.expert}</span> : stage === "out" ? <span>, with the {p.expert}. {p.checked}.</span> : <span>, {p.kind}</span>}
          </p>
        </div>

        {p.cuts.map((c) => (
          <Row key={c.key} show={cut === c} className={s.new}>
            <p>{c.open}</p>
          </Row>
        ))}
        {p.draft.slice(0, 3).map((d) => (
          <DraftRow key={d.id} text={d.text} name={name} st={st} />
        ))}
        <Row show={uses.includes("own")} note={stage === "draft" ? null : stage === "tried" ? `${st.name ? name : p.rivals[0]} could not write this one. Keep it.` : stage === "out" && !cut ? p.ours : null} mark={stage === "tried"}>
          <p data-line="own">
            <span className={s.own}>{p.draft.find((d) => d.own)!.text}</span>
          </p>
        </Row>
        {p.gaps.map((g, i) => (
          <GapRow key={g.id} p={p} g={g} st={st} n={i} shown={uses.includes(g.id)} ask={ask} mark={(v) => go({ marks: { ...st.marks, [g.id]: v } })} />
        ))}
        {p.draft.slice(4).map((d) => (
          <DraftRow key={d.id} text={d.text} name={name} st={st} />
        ))}
        {p.cuts.map((c) => (
          <Row key={c.key} show={cut === c} className={s.new}>
            <p>{c.close}</p>
          </Row>
        ))}
        <Row show={stage === "out" && !cut} className={s.after}>
          <p>
            <b>Since then.</b> {p.after} It had a part in that. We cannot say it was the cause, and the report does not either.
          </p>
          {p.foot ? <p>{p.foot}</p> : null}
        </Row>
      </div>
    </div>
  );
}

/** A line and its note. A line that is not in this version closes up, and stays where it is. */
function Row({ show, children, note, mark, className, keep = true }: { show: boolean; children: ReactNode; note?: ReactNode; mark?: boolean; className?: string; keep?: boolean }) {
  return (
    <div className={`${s.row} ${className ?? ""}`} data-off={!show || undefined} aria-hidden={!show || undefined} data-print={keep || undefined} inert={!show || undefined}>
      <div className={s.clip}>
        <div className={s.line}>{children}</div>
        {note ? (
          <div className={s.note} data-mark={mark || undefined}>
            {note}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DraftRow({ text, name, st }: { text: string; name: string; st: State }) {
  return (
    <Row show={!st.struck} keep={false}>
      <p data-line="draft">
        {st.tried ? (
          <del className={s.struck}>{put(text, name)}</del>
        ) : (
          <span className={s.struck}>{put(text, name)}</span>
        )}
      </p>
    </Row>
  );
}

function GapRow({ p, g, st, n, shown, ask, mark }: { p: Piece; g: Gap; st: State; n: number; shown: boolean; ask: (key: string) => void; mark: (v: boolean) => void }) {
  const stage = stageOf(st);
  const real = st.asked.includes(`${g.id}.real`);
  const easy = st.asked.includes(`${g.id}.easy`);
  const mins = left(p, st);
  const c = g.real.check;
  const open = stage === "check" && c && real;
  // Which of the two is offered first changes from gap to gap, so the order gives nothing away.
  const both = n % 2 ? (["real", "easy"] as const) : (["easy", "real"] as const);
  let words: ReactNode = reads(g, st);
  if (open) {
    const [a, b] = g.real.gives.split(c.was);
    words = (
      <>
        {a}
        {st.marks[g.id] ? (
          <>
            <del className={s.fix}>{c.was}</del> <ins className={s.ins}>{c.now}</ins>
          </>
        ) : (
          <mark className={s.doubt}>{c.was}</mark>
        )}
        {b}
      </>
    );
  }
  const note = !real ? null : stage === "interview" ? (
    `The ${p.expert}, ${minuteOf(p, st, g.id) === 0 ? "at the start" : `${minuteOf(p, st, g.id)} minutes in`}.`
  ) : open ? (
    <>
      <span>{c.why}</span>
      <span className={s.pair} role="group" aria-label="The checker’s mark">
        <button type="button" aria-pressed={st.marks[g.id] === true} onClick={() => mark(true)}>
          Correct it
        </button>
        <button type="button" aria-pressed={st.marks[g.id] === false} onClick={() => mark(false)}>
          Leave it
        </button>
      </span>
    </>
  ) : st.view === "piece" ? (
    `${c ? "Corrected. " : ""}${g.real.backed}.`
  ) : null;
  return (
    <>
      <Row show={stage === "interview" && !real} keep={false} className={s.gap}>
        {easy ? (
          <p data-line="easy">
            <del className={s.struck} data-now="">
              {g.easy.gives}
            </del>
            <em>True of anyone. {g.easy.min} minutes gone.</em>
          </p>
        ) : (
          <span className={s.blank} aria-hidden="true" />
        )}
        <div className={s.asks} role="group" aria-label={`Gap ${n + 1} of 4`}>
          {both.map((how) =>
            how === "easy" && easy ? null : (
              <button key={how} type="button" aria-disabled={g[how].min > mins} onClick={() => g[how].min <= mins && ask(`${g.id}.${how}`)}>
                <span>{g[how].q}</span>
                <i>{g[how].min > mins ? `needs ${g[how].min} min` : `${g[how].min} min`}</i>
              </button>
            ),
          )}
        </div>
      </Row>
      <Row show={shown && st.struck && real} note={note} mark={!!open}>
        <p data-line={g.id} style={{ "--n": n } as CSSProperties}>
          <span className={stage === "interview" ? s.fresh : undefined}>{words}</span>
        </p>
      </Row>
    </>
  );
}
