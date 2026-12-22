"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { measure, spoken, stopsOf, type Measured } from "./measure";
import { ACCENTS, MAX, MIN, PRESETS, SHEETS, SLOW, START, band, inks, served, shown, type Accent, type Data, type Hand, type Lang, type Net, type Screen as Model, type SheetKey } from "./model";
import { Screen } from "./Screen";
import s from "./frontend.module.css";

/*
 * The workbench: one working screen on a pale table. It comes apart into the
 * sheets it is made of and goes back together, and it keeps working either
 * way, because a sheet is the same screen drawn with one concern left on it.
 *
 * The conditions are a sentence whose words can be changed; the width is the
 * screen's own edge; the tokens are drawn on the parts that use them; and
 * the checks are read from the screen's own layout after every change.
 *
 * The server renders the screen whole, at the size it will have. Once on
 * screen it comes apart by itself, shows two sheets, closes and rests; any touch
 * takes over for good, and it can be paused. Reduced motion: it stays whole
 * until asked, and nothing travels.
 */

type Opt<T> = [T, string];
const DATA: Opt<Data>[] = [["ready", "with results"], ["loading", "while loading"], ["empty", "with nothing found"], ["error", "after an error"]];
const LANG: Opt<Lang>[] = [["en", "English"], ["de", "German"], ["ar", "Arabic"]];
const TEXT: Opt<Model["text"]>[] = [[1, "at normal size"], [1.5, "half as large again"], [2, "at twice the size"]];
const NET: Opt<Net>[] = [["fast", "fast"], ["slow", "slow"]];
const HAND: Opt<Hand>[] = [["pointer", "pointer"], ["keyboard", "keyboard"]];
const PLATES = ["live", ...SHEETS.map((x) => x.key)] as const;
const H = 660;
const TOUR: [number, { apart?: boolean; pick?: SheetKey | null }][] = [
  [900, { apart: true }],
  [4600, { pick: "focus" }],
  [8000, { pick: "script" }],
  [11_400, { pick: null }],
  [13_400, { apart: false }],
];
type Tokens = { r: number; s: number; accent: Accent; derive: boolean };
type Token = "radius" | "space" | "accent";

export function Workbench({ head }: { head: ReactNode }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [m, setM] = useState<Model>(START);
  /** null until the browser has said how wide it is: the stylesheet decides, a laptop or a phone. */
  const [w, setW] = useState<number | null>(null);
  const [tk, setTk] = useState<Tokens>({ r: 14, s: 8, accent: "pine", derive: true });
  const [apart, setApart] = useState(0);
  const [pick, setPick] = useState<SheetKey | null>(null);
  const [net, setNet] = useState<Net>("fast");
  const [loads, setLoads] = useState(0);
  const [hand, setHand] = useState<Hand>("pointer");
  const [say, setSay] = useState<{ n: number; name: string; rest: string } | null>(null);
  const [load, setLoad] = useState<string | null>(null);
  const [lit, setLit] = useState<Token | null>(null);
  const [got, setGot] = useState<Measured | null>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const [drag, setDrag] = useState<"edge" | "pull" | null>(null);
  const [tour, setTour] = useState<"wait" | "on" | "off">("wait");
  const [near, setNear] = useState(false);
  /** Once the screen has been used it scrolls inside itself; before that the wheel and the thumb belong to the page. */
  const [mine, setMine] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const seen = useRef(false);

  const take = useCallback(() => {
    touched.current = true;
    setMine(true);
    setTour("off");
  }, []);
  const set = (patch: Partial<Model>) => {
    take();
    setM((p) => ({ ...p, ...patch }));
  };

  /* Asking for dates again: the results go, and come back. */
  const asking = useRef(0);
  useEffect(() => () => window.clearTimeout(asking.current), []);
  const check = () => {
    set({ data: "loading" });
    window.clearTimeout(asking.current);
    asking.current = window.setTimeout(() => setM((p) => ({ ...p, data: p.data === "loading" ? "ready" : p.data })), 1100);
  };

  /* The sheets lie where the screen has been scrolled to. */
  const follow = useCallback(() => {
    const wins = stack.current?.querySelectorAll<HTMLElement>("[data-window]");
    wins?.forEach((x) => { if (x !== wins[0]) x.scrollTop = wins[0].scrollTop; });
  }, []);

  /* The stage's size, and the width to start from. */
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const read = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    read();
    setW(el.clientWidth < 700 ? 375 : el.clientWidth <= 1100 ? 768 : MAX);
    const ro = new ResizeObserver(read);
    ro.observe(el);
    // The sheets are drawn once the section is close: the server sends the screen once.
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: "700px 0px" });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  /* Measured after every change, from the screen itself. */
  const width = w ?? MAX;
  useEffect(follow, [follow, near, apart, pick, m, width]);
  useEffect(() => {
    const el = page.current;
    if (!el || !box) return;
    const id = requestAnimationFrame(() => setGot(measure(el)));
    return () => cancelAnimationFrame(id);
  }, [m, width, tk, box]);

  /* The tour. */
  useEffect(() => {
    const el = stage.current;
    if (!el || tour === "off") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (tour === "wait") {
      const io = new IntersectionObserver(
        ([e]) => {
          if (e?.isIntersecting && !touched.current) setTour("on");
        },
        { threshold: 0.55 },
      );
      io.observe(el);
      return () => io.disconnect();
    }
    let t = 0;
    let k = 0;
    let last = performance.now();
    const io = new IntersectionObserver(([e]) => { seen.current = !!e?.isIntersecting; });
    io.observe(el);
    const id = window.setInterval(() => {
      const now = performance.now();
      if (seen.current && !document.hidden) t += Math.min(300, now - last);
      last = now;
      while (k < TOUR.length && TOUR[k][0] <= t) {
        const x = TOUR[k++][1];
        if (x.apart !== undefined) setApart(x.apart ? 1 : 0);
        if (x.pick !== undefined) setPick(x.pick);
      }
      if (k === TOUR.length) setTour("off");
    }, 120);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, [tour]);

  /* A slow load: the screen arrives in the order a browser gets it. */
  useEffect(() => {
    if (net !== "slow") return;
    const timers: number[] = [];
    let y0 = 0;
    const lastCard = () => {
      const c = page.current?.querySelectorAll<HTMLElement>("[data-card]");
      return c?.length ? c[c.length - 1].offsetTop : 0;
    };
    SLOW.forEach((at, i) => {
      timers.push(
        window.setTimeout(() => {
          setM((p) => ({ ...p, arrived: i }));
          const t = (at / 1000).toFixed(1);
          if (i === 0) setLoad("Nothing yet. The request is on its way.");
          else if (i === 1) {
            requestAnimationFrame(() => { y0 = lastCard(); });
            setLoad(`${t} s. The words are here, and the page can be read.`);
          } else if (i < 6) setLoad(`${t} s. Photos arrive into the space kept for them.`);
          else
            requestAnimationFrame(() => {
              const moved = Math.abs(lastCard() - y0);
              setLoad(`${t} s. The buttons answer. Nothing else moved: ${moved} px.`);
            });
        }, at),
      );
    });
    return () => timers.forEach(clearTimeout);
  }, [net, loads]);

  /* The keyboard: focus walks the screen once, and each stop is spoken. */
  useEffect(() => {
    const el = page.current;
    if (hand !== "keyboard" || !el) return;
    let i = -1;
    const clear = () => el.querySelectorAll("[data-walk]").forEach((x) => x.removeAttribute("data-walk"));
    const step = () => {
      const list = stopsOf(el);
      i++;
      if (i >= list.length) {
        window.clearInterval(id);
        return;
      }
      clear();
      list[i].setAttribute("data-walk", "");
      reveal(list[i], el);
      setSay({ n: i + 1, ...spoken(list[i]) });
    };
    const id = window.setInterval(step, 1150);
    const first = window.setTimeout(step, 150);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(first);
      clear();
    };
  }, [hand, m.lang, m.data, m.text]);
  const onFocus = (e: FocusEvent<HTMLElement>) => {
    const el = page.current;
    const t = e.target as HTMLElement;
    if (!el || !t.hasAttribute("data-f") || !t.matches(":focus-visible")) return;
    take();
    if (hand === "keyboard") setHand("pointer");
    setSay({ n: stopsOf(el).indexOf(t) + 1, ...spoken(t) });
  };

  /* ---- Where each sheet stands ------------------------------------------------------- */
  const tall = box ? box.w < 700 : false;
  const plates = useMemo(() => {
    if (!box) return null;
    const pad = tall ? 16 : 56;
    const whole = Math.min(1, (box.w - pad * 2) / width, (box.h - (tall ? 24 : 40)) / H);
    const at = pick ? PLATES.indexOf(pick) : -1;
    return PLATES.map((key, i) => {
      if (tall) {
        // Lying in a pile, seen from the front.
        const a = 60;
        const g = whole * 0.96;
        const lay = H * g * Math.cos((a * Math.PI) / 180);
        const sp = Math.min(62, (box.h * 0.9 - lay) / 6);
        if (at >= 0) return { key, x: 0, y: i === at ? 0 : (i - at) * 60, z: i === at ? 0 : -200, rx: i === at ? 0 : a, ry: 0, k: whole, o: i === at ? 1 : 0 };
        return { key, x: 0, y: apart * ((i - 3) * sp - 22), z: -i * 2, rx: apart * a, ry: 0, k: whole + (g - whole) * apart, o: 1 };
      }
      // Standing side by side, like prints in a rack: as large as the names between them allow.
      const a = box.w > 1100 ? -46 : -54;
      const cos = Math.cos((a * Math.PI) / 180);
      const room = box.w > 1100 ? 0.92 : 0.88;
      const gap = box.w > 1100 ? 100 : 58;
      const g = Math.min(whole, width > 900 ? 0.82 : 0.9, (box.w * room - gap * 6) / (width * cos), (box.h * 0.79) / H);
      const face = width * cos * g;
      // Perspective widens the near edges: a little room is kept for it.
      const sp = Math.min(face * 0.6 + 30, (box.w * room - face) / 6);
      if (at >= 0) {
        const k = Math.min(whole, (box.w * 0.74) / width, (box.h - 92) / H);
        if (i === at) return { key, x: 0, y: 20, z: 0, rx: 0, ry: 0, k, o: 1 };
        const d = i - at;
        const edge = (width * k) / 2 + face * 0.3;
        return { key, x: Math.sign(d) * (edge + (Math.abs(d) - 1) * 74), y: 0, z: -320 - Math.abs(d) * 50, rx: 0, ry: d < 0 ? -a : a, k: g * 0.95, o: 1 };
      }
      return { key, x: apart * ((i - 3) * sp - box.w * 0.028), y: apart * 18, z: -i * 2 * apart, rx: 0, ry: apart * a, k: whole + (g - whole) * apart, o: 1 };
    });
  }, [box, tall, width, apart, pick]);
  const together = apart < 0.02 && !pick;

  /* ---- Hands on the screen --------------------------------------------------------------- */
  const grip = useRef<{ x: number; from: number; k: number; moved: boolean } | null>(null);
  const edgeDown = (e: PointerEvent<HTMLSpanElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { x: e.clientX, from: width, k: plates?.[0].k ?? 1, moved: true };
    take();
    setDrag("edge");
  };
  const edgeMove = (e: PointerEvent<HTMLSpanElement>) => {
    const g = grip.current;
    if (!g || drag !== "edge") return;
    // The screen is centred, so its edge moves half as far as it grows.
    setW(Math.max(MIN, Math.min(MAX, Math.round(g.from + ((e.clientX - g.x) * 2) / g.k))));
  };
  const pullDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button, a, input, label, [data-edge]")) return;
    grip.current = { x: tall ? e.clientY : e.clientX, from: apart, k: 1, moved: false };
  };
  const pullMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = grip.current;
    if (!g || drag === "edge" || !box || tall) return;
    const d = e.clientX - g.x;
    if (!g.moved && Math.abs(d) > 8) {
      g.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      take();
      setPick(null);
      setDrag("pull");
    }
    if (g.moved) setApart(Math.max(0, Math.min(1, g.from + d / (box.w * 0.45))));
  };
  const letGo = () => {
    if (drag === "pull") setApart((v) => (v > 0.4 ? 1 : 0));
    grip.current = null;
    setDrag(null);
  };
  const sheetClick = (key: string) => {
    if (grip.current?.moved || drag) return;
    take();
    setPick(key === "live" || key === pick ? null : (key as SheetKey));
    setApart(1);
  };

  const go = (view: "whole" | "apart" | SheetKey) => {
    take();
    setPick(view === "whole" || view === "apart" ? null : view);
    setApart(view === "whole" ? 0 : 1);
  };
  const view = pick ?? (apart > 0.5 ? "apart" : "whole");
  const about = SHEETS.find((x) => x.key === pick);
  const litTimer = useRef(0);
  const token = (patch: Partial<Tokens>, t: Token) => {
    take();
    setTk((p) => ({ ...p, ...patch }));
    setLit(t);
    window.clearTimeout(litTimer.current);
    litTimer.current = window.setTimeout(() => setLit(null), 1100);
  };
  const ink = inks(tk.accent, tk.derive);
  const vars = { "--tk-r": tk.r, "--tk-s": tk.s, "--tk-a": ACCENTS[tk.accent].hex, "--tk-on": ink.on, "--tk-as": ink.as } as CSSProperties;
  const caption = load && net === "slow" ? { n: null, name: load, rest: "" } : say;
  const uses = got?.uses;

  return (
    <div className={s.bench} data-lit={lit ?? undefined}>
      {head}

      <p className={s.sentence} data-testid="conditions">
        Show it <Slot label="State of the data" value={m.data === "ready" && !shown(m).length ? "empty" : m.data} options={DATA} onPick={(v) => set({ data: v, tags: v === "empty" ? ["pets", "tub", "stove"] : [] })} after="," /> in{" "}
        <Slot label="Language" value={m.lang} options={LANG} onPick={(v) => set({ lang: v })} after="," /> with text <Slot label="Text size" value={m.text} options={TEXT} onPick={(v) => set({ text: v })} after="," /> on a{" "}
        <Slot
          label="Connection" value={net} options={NET}
          onPick={(v) => {
            take();
            setNet(v);
            setSay(null);
            if (v === "slow") setM((p) => ({ ...p, data: "ready" }));
            else {
              setLoad(null);
              setM((p) => ({ ...p, arrived: 6 }));
            }
          }}
        />{" "}
        connection, used by{" "}
        <Slot
          label="Used by" value={hand} options={HAND}
          onPick={(v) => {
            take();
            setHand(v);
            setSay(null);
          }}
          after="."
        />
      </p>

      <div className={s.rail}>
        <div className={s.views} role="group" aria-label="How to look at it">
          <button type="button" className={s.view} data-main="" aria-pressed={view === "whole"} onClick={() => go(view === "whole" ? "apart" : "whole")}>
            {view === "whole" ? "Take it apart" : "Put it back"}
          </button>
          {SHEETS.map((x) => (
            <button key={x.key} type="button" className={s.view} aria-pressed={pick === x.key} onClick={() => go(pick === x.key ? "apart" : x.key)}>
              {x.name}
            </button>
          ))}
        </div>
        <p className={s.about} aria-live="polite">
          {about
            ? `${about.line}${pick === "focus" && got ? ` ${got.stops.length} stops here.` : ""}`
            : view === "apart"
              ? "Six sheets behind one screen. Choose one to turn it to face you."
              : "The whole screen, working. Use it, change its width, or take it apart."}
        </p>
        {tour === "on" && (
          <button type="button" className={s.pause} onClick={take}>
            <i aria-hidden="true" />
            Pause
          </button>
        )}
        {net === "slow" && (
          <button type="button" className={s.pause} onClick={() => setLoads((n) => n + 1)}>
            Load it again
          </button>
        )}
      </div>

      <div
        ref={stage} className={s.stage} data-drag={drag ?? undefined} data-together={together ? "" : undefined} data-named={apart > 0.5 ? "" : undefined} data-pick={pick ?? undefined} data-tall={tall ? "" : undefined} data-mine={mine ? "" : undefined}
        onPointerDown={pullDown} onPointerMove={pullMove} onPointerUp={letGo} onPointerCancel={letGo}
      >
        <div className={s.light} aria-hidden="true" />
        <div className={s.scene}>
          <div ref={stack} className={s.stack} data-auto={w === null ? "" : undefined} style={w === null ? undefined : ({ "--w": width } as CSSProperties)}>
            {PLATES.map((key, i) => {
              const p = plates?.[i];
              const live = key === "live";
              if (!live && !near) return null;
              const style = {
                ...vars,
                ...(p && { transform: `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, ${p.z.toFixed(1)}px) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) scale(${p.k.toFixed(4)})`, opacity: p.o }),
              } as CSSProperties;
              return (
                <div
                  key={key} className={live ? s.live : s.sheet} data-plate={key} data-front={pick === key ? "" : undefined} style={style}
                  aria-hidden={live ? undefined : true} inert={!live} onFocus={live ? onFocus : undefined} onClick={live ? take : undefined}
                >
                  <div className={s.window} data-window="" onScroll={live ? follow : undefined}>
                    <Screen m={m} sheet={live ? undefined : (key as SheetKey)} act={live ? { set, check } : undefined} innerRef={live ? page : undefined} />
                    {key === "focus" && got && <Stops stops={got.stops} />}
                  </div>
                  {!live && (
                    <span className={s.tab}>
                      <b>{SHEETS[i - 1].name}</b>
                    </span>
                  )}
                  {live && (
                    <span className={s.edge} data-edge="" aria-hidden="true" onPointerDown={edgeDown} onPointerMove={edgeMove} onPointerUp={letGo} onPointerCancel={letGo} />
                  )}
                </div>
              );
            })}
          </div>
          {/* The sheets are drawings; the hands that pick them are here, one strip for each. */}
          {!together && plates && !drag && (
            <div className={s.hits} aria-hidden="true">
              {PLATES.map((key, i) => {
                const p = plates[i];
                if (key === pick || (tall && pick)) return null;
                return <span key={key} onClick={() => sheetClick(key)} style={tall ? { top: `calc(50% + ${p.y + (i ? 112 : -60)}px)`, left: "8%", right: "8%", height: i ? 54 : 180 } : { left: `calc(50% + ${p.x + (pick ? -30 : 20)}px)`, width: pick ? 60 : 90, top: "14%", bottom: "14%" }} />;
              })}
            </div>
          )}
        </div>
        <p className={s.caption} data-on={caption ? "" : undefined} aria-live="polite" data-testid="spoken">
          {caption && (
            <>
              {caption.n !== null && <i>{caption.n}</i>}
              <b dir="auto">{caption.name}</b>
              {caption.rest && <span>{caption.rest}</span>}
            </>
          )}
        </p>
      </div>

      <div className={s.tools}>
        <section className={s.tool} aria-labelledby={`${uid}-w`}>
          <h3 id={`${uid}-w`}>Width</h3>
          <Range id={`${uid}-width`} label="Window width" value={width} min={MIN} max={MAX} step={1} format={(v) => `${v} px`} onChange={(v) => { take(); setW(v); }} />
          <div className={s.presets} role="group" aria-label="Common widths">
            {PRESETS.map((p) => (
              <button key={p.w} type="button" aria-pressed={width === p.w} onClick={() => { take(); setW(p.w); }}>
                {p.name} <span>{p.w}</span>
              </button>
            ))}
          </div>
          <dl className={s.facts} data-testid="facts">
            <div>
              <dt>Shown as</dt>
              <dd>{band(width)}</dd>
            </div>
            <div>
              <dt>Columns</dt>
              <dd data-testid="cols">{got?.cols ?? 4}</dd>
            </div>
            <div>
              <dt>Filters</dt>
              <dd>{(got?.side ?? true) ? "Beside the results" : "Behind a button"}</dd>
            </div>
            <div>
              <dt>Photo sent</dt>
              <dd>{got?.card ? `${served(got.card)} px for a ${got.card} px card` : m.data === "ready" && !got ? "480 px for a 234 px card" : "None on this screen"}</dd>
            </div>
          </dl>
        </section>

        <section className={s.tool} aria-labelledby={`${uid}-t`}>
          <h3 id={`${uid}-t`}>Tokens</h3>
          <Range id={`${uid}-r`} label="Corner" value={tk.r} min={0} max={28} step={1} format={(v) => `${v} px`} onChange={(v) => token({ r: v }, "radius")} />
          <Range id={`${uid}-s`} label="Spacing step" value={tk.s} min={4} max={14} step={1} format={(v) => `${v} px`} onChange={(v) => token({ s: v }, "space")} />
          <fieldset className={s.colors}>
            <legend>
              Accent <span>{ACCENTS[tk.accent].name}</span>
            </legend>
            {(Object.keys(ACCENTS) as Accent[]).map((a) => (
              <label key={a}>
                <input type="radio" name={`${uid}-accent`} checked={tk.accent === a} onChange={() => token({ accent: a }, "accent")} />
                <i style={{ background: ACCENTS[a].hex }} aria-hidden="true" />
                <span className={s.sr}>{ACCENTS[a].name}</span>
              </label>
            ))}
          </fieldset>
          <label className={s.derive}>
            <input type="checkbox" checked={tk.derive} onChange={(e) => token({ derive: e.target.checked }, "accent")} />
            <i aria-hidden="true" />
            <span>Work out readable inks from the accent</span>
          </label>
          <p className={s.uses}>{uses ? `On this screen: corner on ${uses.radius} parts, spacing on ${uses.space}, accent on ${uses.accent}.` : "Every part of the screen reads its corner, spacing and accent from here."}</p>
        </section>

        <section className={s.tool} aria-labelledby={`${uid}-c`}>
          <h3 id={`${uid}-c`}>Checks</h3>
          <dl className={s.checks} data-testid="checks">
            <Check name="Sideways scroll" ok={!got || got.sideways === 0} value={`${got?.sideways ?? 0} px`} rule="none" />
            <Check name="Words cut off" ok={!got || got.cut === 0} value={String(got?.cut ?? 0)} rule="none" />
            <Check name="Smallest target" ok={!got || got.target >= 44} value={`${got?.target ?? 44} px`} rule="44 px or more" />
            <Check name="Lowest contrast" ok={!got || got.contrast >= 4.5} value={`${(Math.floor((got?.contrast ?? 6.7) * 10) / 10).toFixed(1)} to 1`} rule={got && got.contrast < 4.5 ? `“${got.contrastName}” needs 4.5` : "4.5 or more"} />
            <Check name="Tab stops, in reading order" ok={!got || got.named} value={String(got?.stops.length ?? 13)} rule={!got || got.named ? "all named" : "one has no name"} />
          </dl>
          {got && got.contrast < 4.5 ? (
            <button type="button" className={s.fix} onClick={() => token({ derive: true }, "accent")}>
              Fix it: work out a readable ink
            </button>
          ) : (
            <p className={s.uses}>Read from the screen above after every change.</p>
          )}
        </section>
      </div>
      <p className={s.fine}>Pinemark is an example product. The slow connection and its timings are simulated; the layout, the checks and the controls are real. German and Arabic wording is for demonstration.</p>
    </div>
  );
}

/** Scrolls a stop into view inside its own window, never the page. */
function reveal(el: HTMLElement, page: HTMLElement) {
  const win = page.parentElement;
  if (!win) return;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== page; e = e.offsetParent as HTMLElement | null) y += e.offsetTop;
  if (y < win.scrollTop + 20 || y + el.offsetHeight > win.scrollTop + win.clientHeight - 20) win.scrollTop = Math.max(0, y - win.clientHeight / 2);
}

/** The way focus travels: each stop's number, the line between them, and the words a picture button is announced by. */
function Stops({ stops }: { stops: Measured["stops"] }) {
  return (
    <div className={s.stops}>
      <svg aria-hidden="true">
        <polyline points={stops.map((p) => `${p.x.toFixed(0)},${p.y.toFixed(0)}`).join(" ")} />
      </svg>
      {stops.map((p, i) => (
        <span key={i} data-at={p.at} data-up={p.up ? "" : undefined} style={{ left: p.x, top: p.y }}>
          <i>{i + 1}</i>
          {p.icon && <em dir="auto">{p.icon}</em>}
        </span>
      ))}
    </div>
  );
}

/** A word in the sentence that can be changed: a native select laid over it. */
function Slot<T extends string | number>({ label, value, options, onPick, after }: { label: string; value: T; options: Opt<T>[]; onPick: (v: T) => void; after?: string }) {
  return (
    <span className={s.keep}>
    <span className={s.slot}>
      <span aria-hidden="true">{options.find((o) => o[0] === value)?.[1]}</span>
      <select aria-label={label} value={String(value)} onChange={(e) => onPick(options.find((o) => String(o[0]) === e.target.value)![0])}>
        {options.map(([v, t]) => (
          <option key={String(v)} value={String(v)}>
            {t}
          </option>
        ))}
      </select>
    </span>
    {after}
    </span>
  );
}

function Range({ id, label, value, min, max, step, format, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; format: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <div className={s.range}>
      <div>
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{format(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={format(value)} onChange={(e) => onChange(Number(e.target.value))} style={{ "--at": `${((value - min) / (max - min)) * 100}%` } as CSSProperties} />
    </div>
  );
}

function Check({ name, value, rule, ok }: { name: string; value: string; rule: string; ok: boolean }) {
  return (
    <div data-ok={ok ? "" : undefined}>
      <dt>
        <i aria-hidden="true" />
        {name}
      </dt>
      <dd>
        <b>{value}</b>
        <span>{rule}</span>
      </dd>
    </div>
  );
}
