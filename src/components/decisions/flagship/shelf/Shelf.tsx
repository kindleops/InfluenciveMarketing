"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Segments } from "@/components/optic/controls";
import { DOCS, PEOPLE, QUESTIONS, type Doc, type Passage, type Who } from "./library";
import { answer, docOf, known, words } from "./model";
import s from "./shelf.module.css";

/*
 * The shelf, worked. Every document is one element whatever its state: a
 * spine, an open page, a closed one, or the gap it left. When the answer
 * changes the pages take their new places by transform, so nothing below
 * the shelf moves. A clause of the answer and the passage it rests on carry
 * the same number, and either one lights the other.
 */
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;
const EASE = "cubic-bezier(0.2, 0.9, 0.25, 1)";

/** Lines of the page nobody asked about: their real lengths, not their words. */
function Rest({ text, seed }: { text: string; seed: number }) {
  const n = Math.max(2, Math.round(text.length / 46));
  return (
    <span className={s.rest} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ width: i === n - 1 ? `${28 + ((seed * 37 + i * 13) % 40)}%` : `${90 + ((seed * 17 + i * 29) % 10)}%` }} />
      ))}
    </span>
  );
}

function Marked({ text, asked }: { text: string; asked: Set<string> | null }) {
  if (!asked) return <>{text}</>;
  return (
    <>
      {text.split(/(\s+)/).map((w, i) => (words(w).some((x) => asked.has(x)) ? <b key={i}>{w}</b> : w))}
    </>
  );
}

export function Shelf() {
  const id = useId();
  const [who, setWho] = useState<Who>("tech");
  const [ask, setAsk] = useState(QUESTIONS[0].ask);
  /** The last question taken from the list: the list always shows the others. */
  const [last, setLast] = useState(QUESTIONS[0].ask);
  const [typed, setTyped] = useState(QUESTIONS[0].ask);
  const [out, setOut] = useState<string[]>([]);
  const [peek, setPeek] = useState<string | null>(null);
  const [lit, setLit] = useState<string | null>(null);
  /** On a phone one page is read at a time; the other open ones show their heading. */
  const [front, setFront] = useState<string | null>(null);
  const [wait, setWait] = useState(false);
  const a = useMemo(() => answer(ask, who, out), [ask, who, out]);
  /** The same question from the first person whose rights give another answer. */
  const b = useMemo(() => {
    const text = (x: ReturnType<typeof answer>) => x.said.map((c) => c.text).join(" ");
    const others = PEOPLE.filter((p) => p.id !== who).map((p) => ({ name: p.name.replace("A", "a"), ...answer(ask, p.id, out) }));
    return others.find((x) => text(x) !== text(a)) ?? others[0];
  }, [a, ask, who, out]);
  const own = !known(ask);
  const asked = useMemo(() => (own ? new Set(words(ask)) : null), [own, ask]);
  const person = PEOPLE.find((p) => p.id === who)!.name.replace("A", "a");

  const pose = (q: string) => {
    const t = q.trim().slice(0, 90);
    if (!t) return;
    setAsk(t);
    if (known(t)) setLast(known(t)!.ask);
    setTyped(t);
    setFront(null);
    setPeek(null);
    setLit(null);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    pose(typed);
  };

  /** What each open page shows: what it is cited for, or the nearest thing in it. */
  const shown = (d: Doc): Passage[] => {
    const cited = d.passages.filter((p) => a.cited.has(p.id));
    if (cited.length) return cited;
    const near = d.passages.filter((p) => a.near.includes(p.id));
    return near.length ? near : d.passages.slice(0, 1);
  };
  /** The page is open at the place that matters: a neighbour either side, the rest is further on. */
  const inView = (d: Doc): Passage[] => {
    const at = shown(d).map((p) => d.passages.indexOf(p));
    return d.passages.slice(Math.max(0, Math.min(...at) - 1), Math.max(...at) + 2);
  };
  const state = (d: Doc): "closed" | "out" | "open" | "spine" => {
    if (!d.open.includes(who)) return "closed";
    if (out.includes(d.id)) return "out";
    if (wait) return "spine";
    return peek === d.id || d.passages.some((p) => a.cited.has(p.id) || a.near.includes(p.id)) ? "open" : "spine";
  };
  const opened = DOCS.filter((d) => state(d) === "open");
  const first = [...a.cited.keys(), ...a.near].map((p) => docOf(p).id).find((d) => opened.some((o) => o.id === d));
  const read = [front, peek, first].find((d) => d && opened.some((o) => o.id === d)) ?? opened[0]?.id;
  const states = DOCS.map((d) => `${d.id}:${state(d)}:${shown(d).length}`).join();

  /* ---- Taking places ----------------------------------------------------- */
  const shelf = useRef<HTMLUListElement>(null);
  const places = useRef(new Map<string, { x: number; w: number }>());
  useBefore(() => {
    const el = shelf.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(max-width: 1100px)").matches;
    for (const b of el.querySelectorAll<HTMLElement>("[data-doc]")) {
      const key = b.dataset.doc!;
      const r = { x: b.offsetLeft, w: b.offsetWidth };
      const was = places.current.get(key);
      places.current.set(key, r);
      if (still || !was || (was.x === r.x && was.w === r.w)) continue;
      const grows = r.w > was.w;
      b.animate(
        [
          { transform: `translateX(${was.x - r.x}px)`, clipPath: grows ? `inset(-60px ${r.w - was.w}px -40px 0)` : "inset(-60px 0 -40px 0)" },
          { transform: "none", clipPath: "inset(-60px 0 -40px 0)" },
        ],
        { duration: 620, easing: EASE },
      );
    }
  }, [states]);
  useEffect(() => {
    const measure = () => {
      for (const b of (shelf.current?.querySelectorAll<HTMLElement>("[data-doc]") ?? [])) places.current.set(b.dataset.doc!, { x: b.offsetLeft, w: b.offsetWidth });
    };
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, []);

  /* The books stand closed until they are seen, then the answer opens them. Once. */
  useEffect(() => {
    const el = shelf.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(max-width: 1100px)").matches || el.getBoundingClientRect().top < innerHeight) return;
    const raf = requestAnimationFrame(() => setWait(true));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        // Seen before the frame that would have made it wait: that frame must not come.
        cancelAnimationFrame(raf);
        io.disconnect();
        setWait(false);
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const show = (p: string) => {
    setLit(p);
    setFront(docOf(p).id);
    // Stacked, the page may be under the fold: just far enough to read it.
    if (matchMedia("(max-width: 1100px)").matches)
      requestAnimationFrame(() => document.getElementById(`${id}-${p}`)?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  const none = a.said.length === 0;

  return (
    <div className={s.stage}>
      <div className={s.desk}>
        <form className={s.ask} onSubmit={submit} role="search" aria-label="Ask the documents">
          <textarea
            rows={1}
            value={typed}
            maxLength={90}
            autoComplete="off"
            enterKeyHint="search"
            aria-label="Your question"
            onChange={(e) => setTyped(e.target.value.replace(/\n/g, " "))}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault();
              pose(typed);
            }}
          />
          <button type="submit">Ask</button>
        </form>
        <ul className={s.try} role="list" aria-label="Questions to try">
          {QUESTIONS.filter((q) => q.ask !== last).map((q) => (
            <li key={q.id}>
              <button type="button" onClick={() => pose(q.ask)}>
                {q.ask}
              </button>
            </li>
          ))}
        </ul>
        <div className={s.answers}>
          <div>
            <div className={s.who} data-at={PEOPLE.findIndex((p) => p.id === who)}>
              <Segments
                label="Asked by"
                options={PEOPLE.map((p) => ({ key: p.id, label: p.name }))}
                value={who}
                onChange={(k) => {
                  setWho(k);
                  setFront(null);
                  setPeek(null);
                  setLit(null);
                }}
              />
            </div>
            <div className={s.reply} role="status" data-testid="answer" data-none={none ? "" : undefined}>
              {none ? (
                <p>That isn’t in the documents I can read. The service desk will know: 800‑555‑0142.</p>
              ) : (
                <p>
                  {a.said.map((c) => (
                    <button key={c.from.join()} type="button" className={s.clause} data-lit={lit && c.from.includes(lit) ? "" : undefined} onClick={() => show(c.from[0])} onPointerEnter={() => setLit(c.from[0])} onPointerLeave={() => setLit(null)}>
                      {c.quote ? `“${c.text}”` : c.text}
                      <sup>{c.from.map((p) => a.cited.get(p)).join(", ")}</sup>{" "}
                    </button>
                  ))}
                </p>
              )}
              <p className={s.note}>
                {a.note ??
                  (none
                    ? a.near.length
                      ? "The nearest pages are open below. They share a word with the question and don’t answer it, so it says no."
                      : a.closed.length
                        ? `The answer is on this shelf, in a document ${person} may not open. The assistant doesn’t say so. Only you can see it.`
                        : "No page comes near it. An assistant that says no here is one you can trust elsewhere."
                    : own
                      ? "Your question was matched word by word, on this page, and answered with quotes. A finished assistant reads for meaning."
                      : a.closed.length
                        ? `Something on this shelf would add to that, and ${person} may not open it.`
                        : "Take one of the open documents off the shelf and see what is left.")}
              </p>
            </div>
          </div>
          <div className={s.second}>
            <p className={s.by}>The same question from {b.name}</p>
            <p className={s.said}>{b.said.length ? b.said.map((c) => (c.quote ? `“${c.text}”` : c.text)).join(" ") : "That isn’t in the documents I can read."}</p>
          </div>
        </div>
      </div>

      <ul ref={shelf} className={s.shelf} role="list" aria-label="The shelf" data-testid="shelf" data-any={opened.length ? "" : undefined} style={{ "--spines": Math.max(1, DOCS.length - opened.length) } as CSSProperties}>
        {DOCS.map((d, i) => {
          const st = state(d);
          const useful = a.closed.includes(d.id);
          return (
            <li key={d.id} data-doc={d.id} data-state={st} data-fold={st === "open" && d.id !== read ? "" : undefined} data-kind={d.kind} data-useful={useful ? "" : undefined} data-lit={lit && docOf(lit).id === d.id ? "" : undefined} style={{ "--h": `${86 + ((i * 53) % 15)}%`, "--i": i } as CSSProperties}>
              {st === "open" ? (
                <article className={s.page}>
                  <header>
                    <h3 data-n={d.passages.flatMap((p) => a.cited.get(p.id) ?? []).join(", ")}>{d.title}</h3>
                    <p>{d.note}</p>
                    <button type="button" className={s.unfold} onClick={() => setFront(d.id)} aria-label={`Read ${d.title}`} />
                  </header>
                  <div className={s.body}>
                    {inView(d).map((p, k) =>
                      shown(d).includes(p) ? (
                        <p key={p.id} id={`${id}-${p.id}`} className={s.passage} data-cited={a.cited.has(p.id) ? "" : undefined} data-lit={lit === p.id ? "" : undefined} onPointerEnter={() => a.cited.has(p.id) && setLit(p.id)} onPointerLeave={() => setLit(null)}>
                          {a.cited.has(p.id) && <sup>{a.cited.get(p.id)}</sup>}
                          <span className={s.at}>{p.at}</span>
                          <span className={s.text}>
                            <Marked text={p.text} asked={asked} />
                          </span>
                        </p>
                      ) : (
                        <Rest key={p.id} text={p.text} seed={i * 7 + k} />
                      ),
                    )}
                  </div>
                  <button
                    type="button"
                    className={s.take}
                    onClick={() => {
                      setOut((o) => [...o, d.id]);
                      setFront(null);
                      setPeek(null);
                      setLit(null);
                    }}
                    aria-label={`Take ${d.title} off the shelf`}
                  >
                    Take it off the shelf
                  </button>
                </article>
              ) : st === "closed" ? (
                <p className={s.spine}>
                  <span>
                    {d.spine}
                    <small> closed</small>
                  </span>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M5 7V5a3 3 0 0 1 6 0v2M3.5 7h9v6.5h-9z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                  </svg>
                </p>
              ) : (
                <button
                  type="button"
                  className={s.spine}
                  onClick={() => {
                    if (st === "out") setOut((o) => o.filter((x) => x !== d.id));
                    else {
                      setPeek(d.id);
                      setFront(d.id);
                    }
                  }}
                  aria-label={st === "out" ? `Put ${d.title} back` : `Open ${d.title}`}
                >
                  <span>
                    {d.spine}
                    {st === "out" && <small> put back</small>}
                  </span>
                </button>
              )}
            </li>
          );
        })}
        {/* On a phone, where a page would be: the closed one, as the assistant may not say it. */}
        {opened.length === 0 && !wait && (
          <li className={s.nothing}>
            <h3>{a.closed.length ? DOCS.find((d) => d.id === a.closed[0])!.title : "No page opens"}</h3>
            <p>{a.closed.length ? `Closed to ${person}` : "Nothing on the shelf answers this."}</p>
            <span aria-hidden="true" />
          </li>
        )}
      </ul>
      <p className={s.foot}>
        {out.length > 0 ? (
          <button type="button" onClick={() => setOut([])}>
            Put everything back
          </button>
        ) : (
          <span>Dark spines are closed to {person}.</span>
        )}
        <span>What you type stays on this page.</span>
      </p>
    </div>
  );
}
