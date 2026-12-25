"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FocusEvent, type MouseEvent, type PointerEvent } from "react";
import { BUDGET, CROPS, JOBS, LIMIT, TALL, blocked, changed, compose, draftPage, keeps, moved, open, position, readHead, size, start, step, take, tokensOf, weigh, type State } from "./model";
import { Page } from "./Page";
import { glide } from "./glide";
import type { JobKey, Site } from "./types";
import s from "./web.module.css";

/*
 * The wall: every page of one example site, hung side by side, and the five
 * requests its editor has this week. Opening a request takes the camera to
 * the block it is about, with the request beside it as the tool that does
 * the job. Sending it for review and having it signed takes the camera back,
 * and every page that came out different is lit: the pages are composed
 * before and after and compared (model.ts), so the light is the truth.
 *
 * The camera is one transform on the wall. On a phone the wall is wider than
 * the screen and is walked along by swiping, and the pages are drawn as
 * phone pages. Anywhere wider, going up to a page or into a request gives
 * the stage the whole screen: the line of text above it goes, and the
 * waiting requests fold down to their names.
 *
 * On screen for the first time it does the first request by itself, once.
 * Anything the visitor does ends that for good, and it can be paused. The
 * server renders the wall whole. Reduced motion: nothing plays, and the
 * camera cuts.
 */

type View = { at: "wall" } | { at: "page"; id: string; y: number } | { at: "job"; job: JobKey };
type Lens = "pages" | "act" | "weight";
/** What was last done: `up` when it put a new page on the site, `signed` the words it was signed with while it is taken back. */
type Log = { job: JobKey; pages: string[]; up: boolean; keys: string[]; say: string; then: string; from: State; signed?: { say: string; then: string } };
const LENSES: [Lens, string][] = [["pages", "The pages"], ["act", "The one action"], ["weight", "The weight"]];
const TOUR: [number, "open" | "choose" | "send"][] = [[1100, "open"], [4200, "choose"], [7400, "send"]];
const count = (n: number, one: string, many: string) => `${n === 1 ? "One" : (["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"][n] ?? n)} ${n === 1 ? one : many}`;
/** Where the stage stops under the site's header on a phone, px: the document's scroll padding. */
const UNDER = 90;
/** Room at the head of the stage for the site's header, which comes down when the page is scrolled back, px. */
const OVER = 68;
const lower = (x: string) => x[0].toLowerCase() + x.slice(1);
/** What a change reaches, in words: said before it is sent, once it is signed and when it is taken back, so the three agree. */
function reach(list: string[], up: boolean, when: "ahead" | "done" | "back") {
  const pages = list.filter((x) => x !== "search" && !(up && x === "new")).length;
  if (up) {
    const others = lower(count(pages, "other page", "other pages"));
    return { ahead: `The page goes up, and ${others} will link to it.`, done: `The page is up, and ${others} now link to it.`, back: `The page is down, and ${others} no longer link to it.` }[when];
  }
  const listing = list.includes("search");
  const what = `${count(pages, "page", "pages")}${listing ? " and the search listing" : ""}`;
  return { ahead: `${what} will change.`, done: `${what} changed.`, back: `${what} ${pages === 1 && !listing ? "is as it was" : "are as they were"}.` }[when];
}

export function Wall({ site }: { site: Site }) {
  const uid = useId();
  const [live, setLive] = useState<State>(() => start(site));
  const [draft, setDraft] = useState<State | null>(null);
  const [view, setView] = useState<View>({ at: "wall" });
  const [lens, setLens] = useState<Lens>("pages");
  const [phone, setPhone] = useState(false);
  const [small, setSmall] = useState(false);
  const [sent, setSent] = useState(false);
  const [log, setLog] = useState<Log | null>(null);
  const [done, setDone] = useState<JobKey[]>([]);
  const [cam, setCam] = useState<string | null>(null);
  /** The sheet the camera is at. */
  const [at, setAt] = useState<string | null>(null);
  const [tour, setTour] = useState<"wait" | "on" | "held" | "off">("wait");
  const [head, setHead] = useState<{ lines: number } | null>(null);

  /** How far a phone had walked along the wall when it went up to a page, px. */
  const [walked, setWalked] = useState(0);
  /** The wall's own height, kept while the stage inside it changes size, px. */
  const [keep, setKeep] = useState<number | null>(null);

  const inner = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const said = useRef<HTMLParagraphElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const leave = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  /** What the page may do by itself, as it stands now. */
  const act = useRef<(a: "open" | "choose" | "send" | "back") => void>(() => {});
  /** The tour's own time, and how far it has got. */
  const clock = useRef(0);
  const beat = useRef(0);

  const job = view.at === "job" ? view.job : null;
  const st = draft && job ? draft : live;
  const pages = useMemo(() => {
    const list = compose(site, st);
    // The page being made hangs in its place before it is published.
    return list.some((p) => p.id === "new") ? list : [...list, null];
  }, [site, st]);
  const tk = useMemo(() => tokensOf(site, st), [site, st]);
  const touches = useMemo(() => (draft && job ? changed(site, live, draft) : []), [site, live, draft, job]);
  const hot = useMemo(() => new Set(job && draft ? moved(site, live, draft) : view.at === "wall" && log ? [...log.keys, ...(log.job === "page" ? ["menu"] : [])] : []), [site, live, draft, job, view.at, log]);
  const lit = view.at === "wall" && log && lens === "pages" ? log.pages : null;
  const asPhone = phone || small;

  /* ---- The camera ---------------------------------------------------------------------- */
  const aim = useCallback(() => {
    const el = stage.current;
    const w = world.current;
    if (!el || !w) return;
    if (view.at === "wall") {
      setCam(null);
      return;
    }
    const target = view.at === "page" ? w.querySelector<HTMLElement>(`[data-sheet="${view.id}"]`) : spot(w, site, view.job, live, el.clientWidth < 700);
    if (!target) return;
    setAt(target.closest<HTMLElement>("[data-sheet]")?.dataset.sheet ?? null);
    const wr = w.getBoundingClientRect();
    const k0 = wr.width / w.offsetWidth;
    const r = target.getBoundingClientRect();
    const x = (r.left - wr.left) / k0;
    const y = (r.top - wr.top) / k0;
    const tw = r.width / k0;
    // A page being built is watched where its blocks land; its foot can wait.
    const th = (r.height / k0) * (view.at === "job" && view.job === "page" && !asPhone ? 0.8 : 1);
    const W = el.clientWidth;
    const H = el.clientHeight;
    const tight = W < 700;
    let box: { x: number; y: number; w: number; h: number };
    if (view.at === "page") box = tight ? { x: 14, y: 14, w: W - 28, h: H - 28 } : { x: Math.max(24, (W - 900) / 2), y: OVER, w: Math.min(900, W - 48), h: H - OVER - 20 };
    else if (tight) box = { x: 14, y: 14, w: W - 28, h: Math.max(180, innerHeight - UNDER - (note.current?.offsetHeight ?? 340) - 36) };
    else {
      const left = Math.max(24, (W - 1320) / 2) + (note.current?.offsetWidth ?? 380) + 44;
      box = { x: left, y: OVER, w: W - left - Math.max(24, (W - 1320) / 2), h: H - OVER - 20 };
    }
    let k: number;
    let tx: number;
    let ty: number;
    if (view.at === "page") {
      k = box.w / tw;
      tx = box.x - x * k;
      // A page opens at its title; a point chosen in its lower part comes to the middle instead.
      const top = box.y - y * k;
      const end = box.y + box.h - (y + th) * k;
      ty = th * k <= box.h || view.y < 0.6 ? top : Math.min(top, Math.max(end, el.clientHeight / 2 - (y + th * view.y) * k));
    } else {
      // On a phone a block taller than its room is shown from its top, at a size that can be read.
      k = Math.min(box.w / tw, tight ? 9 : box.h / th);
      tx = box.x + (box.w - tw * k) / 2 - x * k;
      // A page being built is followed down as blocks are added.
      ty = (th * k <= box.h ? box.y + (box.h - th * k) / 2 : tight && view.job === "page" ? box.y + box.h - th * k : box.y) - y * k;
    }
    setCam(`translate(${Math.round(tx + el.scrollLeft)}px, ${Math.round(ty)}px) scale(${k.toFixed(4)})`);
  }, [view, site, live, asPhone]);
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSmall(el.clientWidth < 700);
      aim();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [aim]);
  // The wall hangs below the line of text over it, however many lines that takes.
  useLayoutEffect(() => {
    const text = said.current?.parentElement;
    if (!text) return;
    const ro = new ResizeObserver(() => inner.current?.style.setProperty("--said", `${text.offsetHeight}px`));
    ro.observe(text);
    return () => ro.disconnect();
  }, []);
  // The phone pages stand elsewhere than the wide ones: aim again once they are drawn.
  useEffect(() => {
    const id = requestAnimationFrame(aim);
    return () => cancelAnimationFrame(id);
  }, [asPhone, aim, draft?.page]);
  useEffect(() => {
    if (view.at === "page") leave.current?.focus({ preventScroll: true });
  }, [view]);
  /* ---- Requests ------------------------------------------------------------------------- */
  const hush = () => setTour((t) => (t === "off" ? t : "off"));
  /** A keyboard at work on the wall has it to itself, except on the one control that stops the show. */
  const onFocus = (e: FocusEvent) => {
    if (e.target.matches(":focus-visible") && !e.target.hasAttribute("data-pause")) hush();
  };
  const hold = () => {
    if (view.at === "wall") setKeep(inner.current?.offsetHeight ?? null);
  };
  /** Brings the whole stage into the screen. */
  const land = () => requestAnimationFrame(() => glide(innerWidth < 700 ? stage.current : inner.current));
  /** Back at the wall, what happened is read above it: clear of the site's header. */
  const read = () =>
    requestAnimationFrame(() => {
      if (innerWidth >= 700 && Math.abs(inner.current?.getBoundingClientRect().top ?? innerHeight) < 90) land();
    });
  const begin = (j: JobKey) => {
    hold();
    window.clearTimeout(timer.current);
    setSent(false);
    setLens("pages");
    setDraft(open(site, live, j));
    setView({ at: "job", job: j });
  };
  const back = () => {
    window.clearTimeout(timer.current);
    setSent(false);
    setDraft(null);
    setView({ at: "wall" });
    opener.current?.focus({ preventScroll: true });
  };
  const send = () => {
    if (!job || !draft || sent || blocked(site, job, draft, live)) return;
    window.clearTimeout(timer.current);
    setSent(true);
    timer.current = window.setTimeout(() => {
      const list = changed(site, live, draft);
      const keys = moved(site, live, draft);
      const j = site.jobs[job];
      const up = job === "page" && !live.page.on;
      const say = `${j.by} signed it. ${reach(list, up, "done")} Nobody opened them one by one.`;
      const then =
        job === "fact" || job === "back"
          ? site.jobs[job].then
          : job === "head"
            ? draft.head.length > 60
              ? "Search shows the first sixty characters, so the important words come first."
              : "It fits the page, the phone and the search listing without being cut."
            : job === "photo"
              ? `One picture, one point to keep, ${lower(count(CROPS.length, "shape", "shapes"))}. The camera's ${site.jobs.photo.weight} never reach a visitor.`
              : `It is in the menu and the sitemap, and it comes down on ${site.jobs.page.until[draft.page.until]} by itself. The heaviest page is still ${size(Math.max(...compose(site, draft).map(weigh)))}.`;
      setLog({ job, pages: list, up, keys, say, then, from: live });
      setLive(draft);
      setDraft(null);
      setSent(false);
      setDone((d) => (d.includes(job) ? d : [...d, job]));
      setView({ at: "wall" });
      if (note.current?.contains(document.activeElement)) said.current?.focus({ preventScroll: true });
      if (tour === "off") read();
    }, 1300);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const undo = () => {
    if (!log) return;
    hush();
    setLive((v) => take(v, log.from, log.job));
    if (log.signed) {
      setDone((d) => [...d, log.job]);
      return setLog({ ...log, ...log.signed, signed: undefined, from: live });
    }
    setDone((d) => d.filter((x) => x !== log.job));
    setLog({ ...log, signed: { say: log.say, then: log.then }, say: `Taken back. ${reach(log.pages, log.up, "back")}`, then: "Every version is kept, with who changed it and when.", from: live });
  };
  const edit = (patch: Partial<State>) => {
    hush();
    setDraft((d) => (d ? { ...d, ...patch } : d));
  };
  const openJob = (j: JobKey) => (e: MouseEvent<HTMLButtonElement>) => {
    hush();
    opener.current = e.currentTarget;
    begin(j);
    requestAnimationFrame(() => note.current?.focus({ preventScroll: true }));
    land();
  };

  // A request open on a phone lies over the screen's foot: scrolling away from the wall puts it back.
  useEffect(() => {
    const el = stage.current;
    if (!el || !job || !small) return;
    let seen = false;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) seen = true;
      else if (seen) act.current("back");
    });
    io.observe(el);
    return () => io.disconnect();
  }, [job, small]);

  /* ---- The first request, done once by itself ---------------------------------------------- */
  useEffect(() => {
    act.current = (a) => {
      if (a === "open") begin("fact");
      if (a === "choose") setDraft((d) => (d ? { ...d, fact: 1 } : d));
      if (a === "send") send();
      if (a === "back") back();
    };
  });
  useEffect(() => {
    const el = stage.current;
    if (!el || tour === "off" || tour === "held") return;
    if (matchMedia("(prefers-reduced-motion: reduce), (max-width: 43.6875em)").matches) return;
    if (tour === "wait") {
      const io = new IntersectionObserver(([e]) => e?.isIntersecting && setTour((t) => (t === "wait" ? "on" : t)), { threshold: 0.6 });
      io.observe(el);
      return () => io.disconnect();
    }
    let seen = false;
    const io = new IntersectionObserver(([e]) => (seen = !!e?.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      if (seen && !document.hidden) clock.current += Math.min(300, now - last);
      last = now;
      while (beat.current < TOUR.length && TOUR[beat.current][0] <= clock.current) act.current(TOUR[beat.current++][1]);
      if (beat.current === TOUR.length) setTour("off");
    }, 100);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, [tour]);
  /* The headline as the template set it: its lines are read from the page. */
  useEffect(() => {
    if (job !== "head") return;
    const id = requestAnimationFrame(() => {
      const t = world.current?.querySelector<HTMLElement>('[data-sheet="home"] [data-title]');
      if (t) setHead({ lines: Math.round(t.offsetHeight / parseFloat(getComputedStyle(t).lineHeight)) });
    });
    return () => cancelAnimationFrame(id);
  }, [job, draft?.head, asPhone]);

  const why = job && draft ? blocked(site, job, draft, live) : null;
  const heavy = Math.max(...pages.map((p) => (p ? weigh(p) : 0)));
  const total = pages.filter((p) => p && p.kind !== "search").length;
  const idle = done.length === 0 ? "Five requests are waiting. Open any of them, or go up to a page." : done.length === JOBS.length ? "That was the week." : `${count(done.length, "request is", "requests are")} done.`;
  const line = lens === "act" ? { say: "Every page asks for one thing.", then: "One button to a page, where a thumb expects it, and nothing else is dressed like a button." } : lens === "weight" ? { say: `${count(total, "page", "pages")}, and the heaviest is ${size(heavy)}.`, then: `The limit is ${BUDGET} KB. It is checked when a page is sent for review, so a new page cannot make the site slower.` } : log ? log : { say: idle, then: "A page is made of records. Change the record and every page that uses it follows." };

  return (
    <div className={s.wall} data-view={view.at} data-lens={lens} onFocus={onFocus} onKeyDown={(e) => e.key === "Escape" && view.at !== "wall" && !sent && (hush(), back())}>
      <div ref={inner} className={s.inner} data-up={view.at !== "wall" || undefined} style={keep && view.at !== "wall" ? { minHeight: keep } : undefined}>
      <div className={s.top}>
        <div className={s.said}>
          <p ref={said} tabIndex={-1} aria-live="polite" data-testid="said">
            {line.say}
          </p>
          <span>{line.then}</span>
          {log && lens === "pages" && view.at === "wall" ? (
            <button type="button" onClick={undo}>
              {log.signed ? "Put it on again" : "Take it back"}
            </button>
          ) : null}
        </div>
        <div className={s.look}>
        <div className={s.lenses} role="group" aria-label="Look at" inert={view.at !== "wall" || undefined}>
          {LENSES.map(([k, label]) => (
            <button key={k} type="button" aria-pressed={lens === k} onClick={() => { hush(); setLens(k); if (view.at !== "wall") back(); }}>
              {label}
            </button>
          ))}
          <button type="button" className={s.asPhone} aria-pressed={phone} onClick={() => { hush(); setPhone((v) => !v); }}>
            As phones
          </button>
        </div>
        {tour === "on" || tour === "held" ? (
          <button type="button" className={s.pause} data-pause="" onClick={() => setTour((t) => (t === "on" ? "held" : "on"))}>
            {tour === "on" ? "Pause" : "Play"}
          </button>
        ) : null}
        </div>
      </div>

      <div ref={stage} className={s.stage} data-testid="wall" onPointerDown={hush}>
        <div ref={world} className={s.world} style={cam ? { transform: cam } : undefined} data-lit={lit ? "" : undefined}>
          {pages.map((p, i) => {
            const id = p?.id ?? "new";
            const on = view.at !== "wall" && at === id;
            return (
              <div key={id} className={s.sheet} data-sheet={id} data-kind={p?.kind ?? "empty"} data-on={lit?.includes(id) || undefined} data-near={touches.includes(id) || undefined} data-target={(job && at === id) || undefined} style={{ "--i": i } as CSSProperties}>
                {p ? (
                  <>
                    <div className={s.face} aria-hidden={!on || undefined}>
                      <Page page={p} site={site} tk={tk} hot={hot} phone={asPhone} />
                    </div>
                    <button
                      type="button"
                      className={s.enter}
                      tabIndex={view.at === "wall" ? 0 : -1}
                      aria-label={`Go up to ${p.name}, ${p.path}`}
                      onClick={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        opener.current = e.currentTarget;
                        hush();
                        hold();
                        land();
                        setWalked(stage.current?.scrollLeft ?? 0);
                        setView({ at: "page", id, y: e.detail ? (e.clientY - r.top) / r.height : 0 });
                      }}
                    />
                    <span className={s.tag} aria-hidden="true" style={lens === "weight" ? ({ "--v": weigh(p) / BUDGET } as CSSProperties) : undefined}>
                      <b>{p.name}</b>
                      {lens === "weight" && p.kind !== "search" ? <i>{size(weigh(p))}</i> : null}
                    </span>
                  </>
                ) : (
                  <span className={s.empty} aria-hidden="true">
                    <b>Space for a new page</b>
                    Hung here once it is made
                  </span>
                )}
              </div>
            );
          })}
          <div className={`${s.sheet} ${s.pocket}`} data-kind="pocket" data-on={lit?.includes("home") || undefined} aria-hidden="true">
            <div className={s.face}>
              <Page page={pages[0]!} site={site} tk={tk} hot={hot} phone />
            </div>
            <span className={s.tag}>
              <b>Home, on a phone</b>
            </span>
          </div>
        </div>
        {view.at === "page" ? (
          <div className={s.bar} style={{ marginLeft: walked }}>
            <button ref={leave} type="button" onClick={() => { hush(); back(); }}>
              Step back
            </button>
            <span>
              {pages.find((p) => p?.id === view.id)?.path}
              <i>{size(weigh(pages.find((p) => p?.id === view.id)!))}</i>
            </span>
          </div>
        ) : null}
        {job && draft ? (
          <div ref={note} className={s.note} tabIndex={-1} role="group" aria-labelledby={`${uid}n`} data-job={job}>
            <p className={s.from}>
              {site.jobs[job].from}, {site.jobs[job].day}
            </p>
            <p className={s.ask} id={`${uid}n`}>
              {site.jobs[job].note}
            </p>
            <div className={s.tool} inert={sent || undefined}>
              <Tool site={site} job={job} d={draft} live={live} edit={edit} lines={head?.lines ?? null} touches={touches} phone={asPhone} />
            </div>
            <div className={s.end}>
            <div className={s.sign}>
              <button type="button" className={s.send} aria-disabled={!!why || sent} onClick={() => { hush(); send(); }}>
                {sent ? `With the ${lower(site.jobs[job].by)}` : "Send for review"}
              </button>
              <button type="button" className={s.close} onClick={() => { hush(); back(); }}>
                Leave it
              </button>
            </div>
            <p className={s.why} role="status">
              {sent ? "Checking it on the page, as it will look." : (why ?? reach(touches, job === "page" && !live.page.on, "ahead"))}
            </p>
            </div>
          </div>
        ) : null}
      </div>

        <ul className={s.asks} role="list" data-testid="requests">
          {JOBS.map((j) => (
            <li key={j}>
              <button type="button" onClick={openJob(j)} aria-pressed={job === j} data-done={done.includes(j) || undefined}>
                <span className={s.who}>
                  {site.jobs[j].from}
                  <i>{done.includes(j) ? "Live" : site.jobs[j].day}</i>
                </span>
                <span className={s.wish}>{site.jobs[j].note}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The block a request is about: where the camera goes. */
function spot(w: HTMLElement, site: Site, job: JobKey, live: State, tight: boolean): HTMLElement | null {
  const sheet = (id: string) => w.querySelector<HTMLElement>(`[data-sheet="${id}"]`);
  const block = (id: string, b: string) => sheet(id)?.querySelector<HTMLElement>(`[data-block="${b}"]`) ?? null;
  if (job === "head") return tight ? (sheet("home")?.querySelector<HTMLElement>("[data-title]")?.parentElement ?? null) : block("home", "hero");
  if (job === "photo") return block(site.list.entries[0].id, "shot");
  if (job === "page") return tight ? block("new", "parts") : sheet("new");
  const keys = Object.keys(job === "fact" ? site.jobs.fact.options[live.fact === 0 ? 1 : live.fact].set : site.jobs.back.versions[1].set);
  const order = job === "fact" ? [...site.list.entries.map((e) => e.id), "visit"] : ["visit", site.list.entries[0].id, "who", "home"];
  for (const id of order)
    for (const k of keys) {
      const v = sheet(id)?.querySelector<HTMLElement>(`[data-block="${job === "fact" ? "main" : "form"}"] [data-k="${k}"]`) ?? (job === "back" ? sheet(id)?.querySelector<HTMLElement>(`[data-k="${k}"]`) : null);
      const b = v?.closest<HTMLElement>("[data-block]");
      if (b) return b;
    }
  return sheet("home");
}

type ToolProps = { site: Site; job: JobKey; d: State; live: State; edit: (p: Partial<State>) => void; lines: number | null; touches: string[]; phone: boolean };
function Tool({ site, job, d, live, edit, lines, phone }: ToolProps) {
  const name = useId();
  if (job === "fact") {
    const f = site.jobs.fact;
    return (
      <fieldset className={s.pick}>
        <legend>{f.record}</legend>
        {f.options.map((o, i) => (
          <label key={o.label}>
            <input type="radio" name={name} checked={d.fact === i} onChange={() => edit({ fact: i })} />
            <span>
              {o.label}
              {i === live.fact ? <i>Now</i> : null}
            </span>
          </label>
        ))}
      </fieldset>
    );
  }
  if (job === "back") {
    const b = site.jobs.back;
    return (
      <fieldset className={s.pick}>
        <legend>{b.record}, earlier versions</legend>
        {b.versions.map((v, i) => (
          <label key={v.when}>
            <input type="radio" name={name} checked={d.back === i} onChange={() => edit({ back: i })} />
            <span>
              {v.val}
              <i>
                {v.when}, {lower(v.who)}
              </i>
            </span>
          </label>
        ))}
      </fieldset>
    );
  }
  if (job === "head") {
    const h = site.jobs.head;
    const r = readHead(site, d.head);
    return (
      <div className={s.words}>
        <label htmlFor={name}>Headline, home page</label>
        <textarea id={name} rows={4} maxLength={180} value={d.head} onChange={(e) => edit({ head: e.target.value.replace(/\n/g, " ") })} />
        <div className={s.pastes}>
          <button type="button" onClick={() => edit({ head: h.long })}>
            Their line
          </button>
          <button type="button" onClick={() => edit({ head: h.risky })}>
            Their second try
          </button>
          <button type="button" onClick={() => edit({ head: h.fix })}>
            The editor&rsquo;s
          </button>
        </div>
        <dl className={s.facts}>
          <div data-bad={r.over > 0 || undefined}>
            <dt>Length</dt>
            <dd>
              {d.head.length} of {LIMIT}
            </dd>
          </div>
          <div>
            <dt>Set in</dt>
            <dd>
              {["the largest size", "the middle size", "the smallest size"][step(d.head) - 1]}
              {lines ? `, ${lower(count(lines, "line", "lines"))}` : ""}
            </dd>
          </div>
          <div>
            <dt>In search</dt>
            <dd>{r.cut ? "Cut after 60 characters" : "Whole"}</dd>
          </div>
        </dl>
        {r.flagged ? <p className={s.flag}>{r.why}</p> : null}
      </div>
    );
  }
  if (job === "photo") return <PhotoTool site={site} d={d} edit={edit} phone={phone} />;

  const p = site.jobs.page;
  const kb = weigh(draftPage(site, d));
  return (
    <div className={s.build}>
      <fieldset>
        <legend>Blocks on the page</legend>
        {p.blocks.map((b, i) => (
          <label key={b.name}>
            <input type="checkbox" checked={d.page.blocks[i]} onChange={() => edit({ page: { ...d.page, blocks: d.page.blocks.map((v, k) => (k === i ? !v : v)) } })} />
            <span>{b.name}</span>
          </label>
        ))}
        <label className={s.wideRow}>
          <input type="checkbox" checked={d.page.film !== "no"} onChange={() => edit({ page: { ...d.page, film: d.page.film === "no" ? "plays" : "no" } })} />
          <span>Film: {lower(p.film)}</span>
        </label>
      </fieldset>
      {d.page.film !== "no" ? (
        <label className={s.tap}>
          <input type="checkbox" checked={d.page.film === "tap"} onChange={() => edit({ page: { ...d.page, film: d.page.film === "tap" ? "plays" : "tap" } })} />
          <span>Show a still until somebody taps it</span>
        </label>
      ) : null}
      <div className={s.scale} data-over={kb > BUDGET || undefined}>
        <span>Weight</span>
        <i style={{ "--v": Math.min(1, kb / BUDGET) } as CSSProperties} />
        <b>
          {size(kb)} of {BUDGET} KB
        </b>
      </div>
      <label className={s.until}>
        <span>Comes down</span>
        <select value={d.page.until} onChange={(e) => edit({ page: { ...d.page, until: Number(e.target.value) } })}>
          {p.until.map((u, i) => (
            <option key={u} value={i}>
              {u}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

/** The tall photograph with the point to keep, and what each slot makes of it. */
function PhotoTool({ site, d, edit, phone }: { site: Site; d: State; edit: (p: Partial<State>) => void; phone: boolean }) {
  const name = useId();
  const j = site.jobs.photo;
  const at = d.photo.at;
  const src = `/services/web/${site.img.tall}.webp`;
  const held = useRef(false);
  const to = (x: number, y: number) => edit({ photo: { ...d.photo, at: { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) } } });
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointerdown") {
      held.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!held.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    to((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };
  return (
    <div className={s.photo}>
      <div className={s.frame} onPointerDown={move} onPointerMove={move} onPointerUp={() => (held.current = false)} onPointerCancel={() => (held.current = false)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" draggable={false} />
        <span style={{ left: `${at.x * 100}%`, top: `${at.y * 100}%` }} />
      </div>
      <div className={s.crops}>
        {CROPS.map((c) => {
          const box = c.key === "page" && phone ? 4 / 3 : c.box;
          const ok = keeps(site, c.box, at) >= 0.8;
          return (
            <figure key={c.key} data-cut={!ok || undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" draggable={false} style={{ aspectRatio: String(box), objectPosition: position(TALL, box, at) }} />
              <figcaption>
                {c.name}
                <i>{ok ? `Keeps ${j.what}` : `Cuts ${j.what}`}</i>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <div className={s.axes}>
        <label>
          <span>Across</span>
          <input type="range" min={0} max={100} value={Math.round(at.x * 100)} onChange={(e) => to(Number(e.target.value) / 100, at.y)} />
        </label>
        <label>
          <span>Down</span>
          <input type="range" min={0} max={100} value={Math.round(at.y * 100)} onChange={(e) => to(at.x, Number(e.target.value) / 100)} />
        </label>
      </div>
      <div className={s.alt}>
        <label htmlFor={name}>For people who cannot see it</label>
        <textarea id={name} rows={2} maxLength={140} value={d.photo.alt} onChange={(e) => edit({ photo: { ...d.photo, alt: e.target.value } })} />
        {d.photo.alt ? null : (
          <button type="button" onClick={() => edit({ photo: { ...d.photo, alt: j.alt } })}>
            Use the photographer&rsquo;s words
          </button>
        )}
      </div>
      <p className={s.credit}>
        {j.credit}. {j.weight} from the camera, 48 KB on the page.
      </p>
    </div>
  );
}
