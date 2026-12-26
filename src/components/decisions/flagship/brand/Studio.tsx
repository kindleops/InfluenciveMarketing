"use client";

import { memo, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent as Pointer } from "react";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { LiquidGlass } from "../../chapters/LiquidGlass";
import { Gradient } from "../../gradient/Gradient";
import { Glass } from "../../material/Glass";
import env from "../../material/environments.module.css";
import { ink, paper } from "./common";
import { Draft } from "./Draft";
import { still, useEarlyChoice, useNear, useRaster, useTween } from "./hooks";
import { IDENTITIES, colorOf, identityOf, ratio, type Identity, type Position } from "./identities";
import { draw, finest, type Cut, type HawserShape, type Shape, type StringShape, type TilesShape } from "./marks";
import { Mk, badOn, voice, type Rule, type Thing, type View } from "./parts";
import { Field } from "./saggar";
import { SETS } from "./sets";
import s from "./brand.module.css";

/*
 * The studio table. One mark at a time runs through the whole of it: chosen
 * as a sheet, drawn from a sentence, cut again for each size, given a voice
 * and colours, and put to work. The identity and its position are the only
 * two things held here; everything on screen is drawn from them (./marks,
 * ./identities), so a decision shows everywhere at once.
 *
 * Nothing plays on its own. The drawing travels between two positions when
 * the visitor changes one (half a second, only what is on screen), and the
 * motion principle plays when asked.
 */

type Id = Identity["id"];
const DISCLOSURE = "Invented companies, example work";

/* ---- Pieces -------------------------------------------------------------- */

const Scene = memo(function Scene({ thing, v, set, view, className }: { thing: Thing; v: View; set?: boolean; view?: string; className?: string }) {
  return (
    <svg viewBox={view ?? `0 0 ${thing.w} ${thing.h}`} preserveAspectRatio={set ? `${thing.crop ?? "xMidYMid"} slice` : "xMidYMid meet"} className={className} role="img" aria-label={`${v.b.name} ${v.b.trade}, example. ${thing.about}.`}>
      {set && thing.set(v)}
      {thing.art(v)}
      {set && thing.over?.(v)}
    </svg>
  );
});

function MarkSvg({ b, shape, cut = "master", fix = 1, className, fill = "currentColor", style }: { b: Identity; shape: Shape; cut?: Cut; fix?: number; className?: string; fill?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill={fill} aria-hidden="true" style={style}>
      {draw(b.kind, shape, cut, fix).map((p, i) => (
        <path key={i} d={p.d} transform={p.at} />
      ))}
    </svg>
  );
}

/** A row of native radios drawn as one control. */
function Choice<T extends string>({ label, value, set, items, className, name }: { label: string; value: T; set: (v: T) => void; items: { id: T; text: string }[]; className?: string; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEarlyChoice(ref, value, set as (v: string) => void);
  return (
    <div ref={ref} role="radiogroup" aria-label={label} className={`${s.choice} ${className ?? ""}`} data-js="">
      {items.map((x) => (
        <label key={x.id}>
          <input type="radio" name={name} value={x.id} checked={value === x.id} onChange={() => set(x.id)} />
          <span>{x.text}</span>
        </label>
      ))}
    </div>
  );
}

const vars = (b: Identity) => ({ "--b-ground": colorOf(b, b.ground), "--b-ink": colorOf(b, b.ink) }) as CSSProperties;
const size = (mm: number) => (mm <= 4.2 ? "16 px" : mm < 1000 ? `${Math.round(mm)} mm` : `${(mm / 1000).toFixed(1)} m`);

/** Whether a value has changed since the page came. What hangs on it may then arrive with a movement, and never while the page loads out of sight. */
function useTurned(value: string) {
  const [first] = useState(value);
  const [turned, setTurned] = useState(false);
  const now = turned || value !== first;
  if (now !== turned) setTurned(now);
  return now ? "" : undefined;
}

/* ---- The studio ----------------------------------------------------------- */

export function Studio({ intro }: { intro: React.ReactNode }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [id, setId] = useState<Id>("harbeck");
  const [at, setAt] = useState<Record<Id, string>>({ harbeck: "steady", saggar: "hand", sordino: "quiet" });
  const b = identityOf(id);
  const p = b.positions.find((x) => x.id === at[id])!;
  const setPosition = (v: string) => setAt((a) => ({ ...a, [id]: v }));
  const props = { b, p, uid };
  const sheets = useRef<HTMLDivElement>(null);
  useEarlyChoice(sheets, id, (v) => setId(v as Id));

  return (
    <>
      <div className={`${env.dusk} ${s.open}`} data-board="sheets">
        <Gradient seed={0.32} className={s.sky} cap={0.3} />
        <div className={s.wrap}>
          {intro}
          <div ref={sheets} role="radiogroup" aria-label="Choose a company" className={s.sheets}>
            {IDENTITIES.map((x) => (
              <Sheet key={x.id} b={x} p={x.positions.find((q) => q.id === at[x.id])!} on={x.id === id} pick={() => setId(x.id)} uid={uid} />
            ))}
          </div>
        </div>
      </div>
      <div className={`${env.porcelain} ${s.room}`}>
        <Table {...props} setPosition={setPosition} />
        <Sizes {...props} />
        <Voice {...props} />
        <Work {...props} />
        <Docket {...props} pick={setId} setPosition={setPosition} />
      </div>
    </>
  );
}

type Props = { b: Identity; p: Position; uid: string };

/* ---- 1. Three sheets ------------------------------------------------------ */

function Sheet({ b, p, on, pick, uid }: { b: Identity; p: Position; on: boolean; pick: () => void; uid: string }) {
  const v = useMemo<View>(() => ({ b, p, shape: p.shape, rule: "none", uid: `${uid}s${b.id}` }), [b, p, uid]);
  return (
    <label className={s.sheet} data-id={b.id} data-on={on ? "" : undefined} style={vars(b)}>
      <input type="radio" name={`${uid}-company`} value={b.id} checked={on} onChange={pick} />
      <svg className={s.sheetArt} viewBox="0 0 420 560" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        {b.id === "harbeck" && <Mk v={v} x={12} y={184} s={396} fill="var(--b-ink)" on="#000000" cut="large" />}
        {b.id === "saggar" && (
          <>
            <g data-tiles="">
              <Field v={v} id="sh" x={0} y={420} cols={6} rows={2} t={70} />
            </g>
            <Mk v={v} x={105} y={160} s={210} fill="var(--b-ink)" on="#000000" />
          </>
        )}
        {b.id === "sordino" && <Mk v={v} x={-14} y={116} s={450} fill="var(--b-ink)" on="#000000" cut="large" />}
      </svg>
      <span className={s.sheetWords}>
        <b style={voice(b, p)}>
          {b.name} {b.trade}
        </b>
        <span>{b.what}</span>
      </span>
      <span className={s.sheetTick} aria-hidden="true">
        <svg viewBox="0 0 16 16" width="14" height="14">
          <path d="M3.2 8.4l3.1 3.1 6.5-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </label>
  );
}

/* ---- 2. The drawing table -------------------------------------------------- */

/** The sheet: this much above the mark, and this tall in all. Its width follows the screen (--sx), with the mark in the middle. */
const TOP = 16;
const TALL = 125;
const WIDE = 170;
/** The lens shows this many units across. */
const LENS = 34 / 2.6;

function Table({ b, p, uid, setPosition }: Props & { setPosition: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  const shape = useTween(p.shape, b.id, near);
  const [eye, setEye] = useState<"eye" | "measure">("eye");
  const { fix } = useTween({ fix: eye === "eye" ? 1 : 0 }, "fix", near);
  const [spot, setSpot] = useState<{ b: Id; i: number; at: [number, number] }>({ b: b.id, i: 0, at: b.fixes[0].at });
  // Another company on the table: the loupe goes to that drawing's first correction.
  const here = spot.b === b.id ? spot : { b: b.id, i: 0, at: b.fixes[0].at };
  const v = useMemo<View>(() => ({ b, p, shape, rule: "none", uid: `${uid}t` }), [b, p, shape, uid]);
  const lines = useRef<HTMLDivElement>(null);
  useEarlyChoice(lines, p.id, setPosition);
  const beside = SETS[b.id].beside;
  const turned = useTurned(b.id);
  const card = SETS[b.id].sizes[1].thing;

  const board = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  const drag = (e: Pointer<HTMLDivElement>) => {
    const r = board.current?.getBoundingClientRect();
    if (!r) return;
    const u = TALL / r.height;
    const clamp = (x: number) => Math.min(112, Math.max(-12, x));
    setSpot({ b: b.id, i: -1, at: [clamp((e.clientX - r.left - r.width / 2) * u + 50), Math.min(104, clamp((e.clientY - r.top) * u - TOP))] });
  };
  const [lx, ly] = here.at;
  const w = LENS;
  const ground = paper(v);
  const line = ink(v);

  return (
    <div className={`${s.wrap} ${s.table}`} ref={ref} style={vars(b)} data-board="table">
      <div className={s.say}>
        <h3 className={s.h3}>Start with a sentence</h3>
        <p className={s.note}>A position is one line, and what the company gives up to be able to say it. Change it and the mark, the type and the words all move.</p>
        <div ref={lines} role="radiogroup" aria-label={`Positions for ${b.name}`} className={s.lines}>
          {b.positions.map((x) => (
            <label key={x.id} className={s.line} data-on={x.id === p.id ? "" : undefined}>
              <input type="radio" name={`${uid}-line`} value={x.id} checked={x.id === p.id} onChange={() => setPosition(x.id)} />
              <span className={s.lineText} style={voice(b, x)}>
                <span style={{ fontSize: `${x.type.size}em` }}>{x.line}</span>
              </span>
              <span className={s.gives}>
                <b>Gives up</b> {x.gives}
              </span>
              <span className={s.drawn}>{x.drawn}</span>
            </label>
          ))}
        </div>
      </div>

      <div className={s.paper} style={{ "--paper": ground, "--line": line } as CSSProperties}>
        <div className={s.board} ref={board}>
          <svg viewBox={`${50 - WIDE / 2} ${-TOP} ${WIDE} ${TALL}`} preserveAspectRatio="xMidYMid slice" className={s.drawing} role="img" aria-label={`The ${b.name} mark on its construction lines, example. ${b.idea}`}>
            <Draft kind={b.kind} shape={shape} />
            <g fill={line}>
              {draw(b.kind, shape, "master", fix).map((q, i) => (
                <path key={i} d={q.d} transform={q.at} />
              ))}
            </g>
          </svg>
          <LiquidGlass
            className={s.loupe}
            contentClassName={s.loupeIn}
            bevel={18}
            scale={46}
            aria-hidden="true"
            data-held={held ? "" : undefined}
            style={{ left: `calc(50% + ${+(lx - 50).toFixed(2)} / var(--sx) * 100%)`, top: `${(((ly + TOP) / TALL) * 100).toFixed(2)}%` }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setHeld(true);
              drag(e);
            }}
            onPointerMove={(e) => held && drag(e)}
            onPointerUp={() => setHeld(false)}
            onPointerCancel={() => setHeld(false)}
          >
            <svg viewBox={`${lx - w / 2} ${ly - w / 2} ${w} ${w}`}>
              <rect x={lx - w} y={ly - w} width={w * 2} height={w * 2} fill={ground} />
              <Draft kind={b.kind} shape={shape} plain />
              <g fill={line}>
                {draw(b.kind, shape, "master", fix).map((q, i) => (
                  <path key={i} d={q.d} transform={q.at} />
                ))}
              </g>
              <g className={s.ghost}>
                {draw(b.kind, shape, "master", eye === "eye" ? 0 : 1).map((q, i) => (
                  <path key={i} d={q.d} transform={q.at} />
                ))}
              </g>
            </svg>
          </LiquidGlass>
        </div>
        <div className={s.legend}>
          <Choice
            name={`${uid}-eye`}
            label="Show the drawing"
            value={eye}
            set={setEye}
            items={[
              { id: "eye", text: "Corrected by eye" },
              { id: "measure", text: "As measured" },
            ]}
          />
          <p>
            <i aria-hidden="true" /> In the loupe, the dashed line is {eye === "eye" ? "the drawing as measured" : "the corrected drawing"}.
          </p>
        </div>
        <ol className={s.fixes}>
          {b.fixes.map((x, i) => (
            <li key={x.title}>
              <button type="button" aria-pressed={here.i === i} onClick={() => setSpot({ b: b.id, i, at: x.at })}>
                <b>{x.title}</b>
                <span>{x.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.beside} key={b.id} data-turned={turned}>
        <Scene thing={card} v={v} />
        <Scene thing={beside.thing} v={v} view={beside.view} className={s.besideThing} />
      </div>
    </div>
  );
}

/* ---- 3. Sizes ---------------------------------------------------------------- */

const CUTS: Record<Cut, string> = { micro: "The 16 pixel cut", small: "The small print cut", master: "The master", large: "The wall cut" };
const WHY: Record<Identity["kind"], Record<Cut, string>> = {
  hawser: {
    micro: "The gaps close and the level edges sit on whole pixels. There are none to spare.",
    small: "The gaps open by half again, so ink cannot fill them.",
    master: "The drawing every other cut is made from.",
    large: "The gaps narrow by a third. On a wall they would read as stripes.",
  },
  tiles: {
    micro: "The joint opens to two whole pixels. As measured, four tiles run into one blot.",
    small: "The joint widens, so four tiles stay four tiles.",
    master: "The drawing every other cut is made from.",
    large: "The joint narrows by a third. At this size it looks wide on its own.",
  },
  string: {
    micro: "The whole swing as one solid stroke, the same for all three positions. Separate lines turn to gray.",
    small: "Half the lines, each of them heavier.",
    master: "The drawing every other cut is made from.",
    large: "Half as many lines again, each finer. There is room for them now.",
  },
};
const cutAt = (mm: number): Cut => (mm <= 6 ? "micro" : mm <= 40 ? "small" : mm >= 650 ? "large" : "master");

function Sizes({ b, p, uid }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  const shape = useTween(p.shape, b.id, near);
  const [pos, setPos] = useState(2);
  const sizes = SETS[b.id].sizes;
  const i = Math.round(pos);
  const lo = Math.floor(pos);
  const hi = Math.min(sizes.length - 1, lo + 1);
  const mm = Math.exp(Math.log(sizes[lo].thing.mm) * (1 - (pos - lo)) + Math.log(sizes[hi].thing.mm) * (pos - lo));
  const cut = cutAt(mm);
  // Where the mark is on the stage: each thing rests centered, and the view pans from one to the next.
  const rest = (k: number) => {
    const { thing: t, px } = sizes[k];
    const u = px / t.mark[2];
    return [(t.mark[0] + t.mark[2] / 2 - t.w / 2) * u, (t.mark[1] + t.mark[2] / 2 - t.h / 2) * u];
  };
  const [p0, p1] = [rest(lo), rest(hi)];
  const focus = [0, 1].map((n) => p0[n] + (p1[n] - p0[n]) * (pos - lo));
  const plain = "#fbfaf8";
  const probe = { b, p, shape: p.shape, rule: "none" as Rule, uid: "" };
  const fav = useRaster(b.kind, shape, "micro", ink(probe), plain, near);
  const favMaster = useRaster(b.kind, shape, "master", ink(probe), plain, near);
  const v = useMemo<View>(() => ({ b, p, shape, rule: "none", uid: `${uid}z`, raster: fav }), [b, p, shape, uid, fav]);
  const gap = (c: Cut) => {
    const g = finest(b.kind, shape, c);
    if (g <= 0.01) return "none";
    return mm <= 4.2 ? `${((g * 16) / 100).toFixed(1)} px` : (g * mm) / 100 < 10 ? `${((g * mm) / 100).toFixed(1)} mm` : `${Math.round((g * mm) / 100)} mm`;
  };
  // Glide to a size chosen from the ruler.
  const raf = useRef(0);
  // While the size is changing each drawing is one picture being scaled; once it rests it is drawn sharp again.
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    if (!moving) return;
    const rest = setTimeout(() => setMoving(false), 180);
    return () => clearTimeout(rest);
  }, [moving, pos]);
  const go = (to: number) => {
    cancelAnimationFrame(raf.current);
    if (still()) return setPos(to);
    setMoving(true);
    const from = pos;
    const t0 = performance.now();
    const ms = 320 + Math.abs(to - from) * 180;
    const tick = (t: number) => {
      const u = Math.min(1, Math.max(0, (t - t0) / ms));
      const e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
      setPos(from + (to - from) * e);
      if (u < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <div className={s.sizes} ref={ref} style={vars(b)} data-board="sizes">
      <div className={`${s.wrap} ${s.sizesHead}`}>
        <h3 className={s.h3}>Drawn again for every size</h3>
        <p>
          <output htmlFor={`${uid}-size`}>{size(mm)}</output>
          <span>{sizes[i].thing.name}</span>
        </p>
      </div>
      <div className={`${env.daybreak} ${s.stage}`}>
        <Gradient seed={0.7} className={s.sky} cap={0.42} />
        <div className={s.world} data-moving={moving ? "" : undefined}>
          {sizes.map(({ thing, px }, k) => {
            const d = Math.abs(k - pos);
            const o = Math.min(1, Math.max(0, (0.64 - d) / 0.26));
            if (o <= 0) return null;
            const [mx, my, ms] = thing.mark;
            const w = (thing.w / ms) * px;
            return (
              <div
                key={`${b.id}${thing.id}`}
                className={s.object}
                style={
                  {
                    opacity: o,
                    zIndex: k === i ? 2 : 1,
                    "--w": +w.toFixed(1),
                    "--ox": +(((mx + ms / 2) / thing.w) * w).toFixed(1),
                    "--oy": +(((my + ms / 2) / thing.w) * w).toFixed(1),
                    "--dx": +focus[0].toFixed(1),
                    "--dy": +focus[1].toFixed(1),
                    "--z": +((thing.mm / mm) ** 0.4).toFixed(4),
                  } as CSSProperties
                }
              >
                <Scene thing={thing} v={v} />
              </div>
            );
          })}
        </div>
        <div className={`${s.wrap} ${s.sizesIn}`}>
          <Glass tier="frost" className={s.cut} radius={20}>
            <h4>{CUTS[cut]}</h4>
            <p>{WHY[b.kind][cut]}</p>
            <div className={s.pair}>
              <figure>
                <span>{mm <= 4.2 && fav ? <i style={{ backgroundImage: `url(${fav})` }} /> : <MarkSvg b={b} shape={shape} cut={cut} fill={ink(probe)} />}</span>
                <figcaption>
                  This cut
                  <b>{gap(cut)}</b>
                </figcaption>
              </figure>
              <figure>
                <span>{mm <= 4.2 && favMaster ? <i style={{ backgroundImage: `url(${favMaster})` }} /> : <MarkSvg b={b} shape={shape} fill={ink(probe)} />}</span>
                <figcaption>
                  Master, scaled
                  <b>{gap("master")}</b>
                </figcaption>
              </figure>
            </div>
            <p className={s.cutNote}>The figure is the narrowest gap in the drawing at this size.</p>
          </Glass>
        </div>
      </div>
      <div className={s.wrap}>
        <div className={s.ruler} data-js="">
          <input
            id={`${uid}-size`}
            type="range"
            min={0}
            max={sizes.length - 1}
            step={0.02}
            value={pos}
            aria-label="Size of the mark"
            aria-valuetext={`${sizes[i].thing.name}, ${size(mm)}`}
            onChange={(e) => {
              cancelAnimationFrame(raf.current);
              setMoving(true);
              setPos(+e.target.value);
            }}
            onKeyDown={(e) => {
              const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
              if (!step) return;
              e.preventDefault();
              go(Math.min(sizes.length - 1, Math.max(0, i + step)));
            }}
            style={{ "--at": pos / (sizes.length - 1) } as CSSProperties}
          />
          <div className={s.stops}>
            {sizes.map((x, k) => (
              <button key={x.word} type="button" aria-pressed={i === k} onClick={() => go(k)}>
                {x.word}
                <span>{size(x.thing.mm)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---- 4. Voice, colour, motion ------------------------------------------------- */

type Moment = keyof Position["says"];
const MOMENTS: { id: Moment; text: string }[] = [
  { id: "news", text: "Good news" },
  { id: "delay", text: "Bad news" },
  { id: "door", text: "A sign" },
];
const GRID: Record<Id, string> = {
  harbeck: "Four columns under one heavy line. Everything hangs from the line.",
  saggar: "Square modules. Type starts on a joint, never partway into a tile.",
  sordino: "One center axis and three nodes. The words sit on a node.",
};

function Voice({ b, p, uid }: Props) {
  const [say, setSay] = useState<Moment>("news");
  const [grid, setGrid] = useState(false);
  const text = p.says[say];
  const key = `${b.id}${p.id}${say}`;
  const turned = useTurned(key);
  return (
    <div style={vars(b)} data-board="voice">
      <div className={s.band} data-id={b.id} data-grid={grid ? "" : undefined}>
        <span className={s.bandGrid} aria-hidden="true">
          {b.id === "harbeck" && Array.from({ length: 4 }, (_, i) => <i key={i} />)}
          {b.id === "saggar" && (
            <>
              <b />
              {Array.from({ length: 13 }, (_, i) => (
                <i key={i} style={{ "--i": i } as CSSProperties} />
              ))}
            </>
          )}
        </span>
        <div className={`${s.wrap} ${s.bandIn}`}>
          <div className={s.bandTop}>
            <h3 className={s.bandH}>The same news, in the company’s own voice</h3>
            <Choice name={`${uid}-say`} label="What it has to say" value={say} set={setSay} items={MOMENTS} className={s.onBrand} />
          </div>
          <p className={s.speech} style={voice(b, p)} aria-live="polite">
            <span key={key} data-turned={turned} style={{ fontSize: `${p.type.size * (say === "door" ? 1.5 : 1)}em` }}>
              {text}
            </span>
          </p>
          <div className={s.bandFoot}>
            <span>{p.type.spec}</span>
            <span className={s.gridNote}>{GRID[b.id]}</span>
            <button type="button" aria-pressed={grid} onClick={() => setGrid((g) => !g)} data-js="">
              {grid ? "Hide the grid" : "Show the grid"}
            </button>
          </div>
        </div>
      </div>
      <div className={`${s.wrap} ${s.colorRow}`} data-board="color">
        <Colors b={b} p={p} uid={uid} key={b.id} />
        <Motion b={b} p={p} />
      </div>
    </div>
  );
}

/** A ratio in words, to one decimal, and never rounded up to a limit it misses. */
const toOne = (r: number) => {
  const t = r.toFixed(1);
  return [3, 4.5].some((need) => +t >= need && r < need) ? r.toFixed(2) : t;
};

function Colors({ b, p, uid }: Props) {
  const [on, setOn] = useState(b.ground);
  const [fg, setFg] = useState(b.ink);
  const G = colorOf(b, on);
  const F = colorOf(b, fg);
  const r = ratio(G, F);
  const same = on === fg;
  const tests = [
    { t: "Reading text", need: 4.5 },
    { t: "Large type and the mark", need: 3 },
  ];
  const row = (label: string, value: string, set: (v: string) => void, name: string) => (
    <div role="radiogroup" aria-label={label} className={s.dots}>
      <span aria-hidden="true">{label}</span>
      {b.colors.map((c) => (
        <label key={c.id} style={{ "--c": c.hex } as CSSProperties}>
          <input type="radio" name={`${uid}-${name}`} checked={value === c.id} onChange={() => set(c.id)} aria-label={c.name} />
          <i aria-hidden="true" />
        </label>
      ))}
    </div>
  );
  return (
    <div className={s.colors}>
      <h3 className={s.h3}>Color with a job</h3>
      <ul className={s.palette} role="list">
        {b.colors.map((c) => (
          <li key={c.id} style={{ "--c": c.hex, "--share": c.share } as CSSProperties}>
            <i aria-hidden="true" />
            <b>{c.name}</b>
            <span>{c.role}</span>
          </li>
        ))}
      </ul>
      <div className={s.test} data-js="">
        <div className={s.sample} style={{ background: G, color: F }} aria-hidden="true">
          <MarkSvg b={b} shape={p.shape} cut="small" />
          <b style={voice(b, p)}>
            {b.name} {b.trade}
          </b>
        </div>
        <div className={s.testSide}>
          {row("Ground", on, setOn, "on")}
          {row("Ink", fg, setFg, "fg")}
          <div className={s.verdict} role="status">
            <p>
              <b>{toOne(r)}</b> to 1
            </p>
            {tests.map((x) => (
              <p key={x.t} data-ok={!same && r >= x.need ? "" : undefined}>
                {x.t}: {!same && r >= x.need ? "passes" : "fails"} (needs {x.need})
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Motion({ b, p }: { b: Identity; p: Position }) {
  const [shape, setShape] = useState<Shape | null>(null);
  const raf = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const play = () => {
    cancelAnimationFrame(raf.current);
    if (still()) return;
    const base = p.shape;
    const t0 = performance.now();
    const ms = b.kind === "string" ? 2600 : b.kind === "tiles" ? 2200 : 1500;
    const tick = (t: number) => {
      const u = Math.min(1, Math.max(0, (t - t0) / ms));
      const el = box.current?.getBoundingClientRect();
      if (u >= 1 || document.hidden || !el || el.bottom < 0 || el.top > innerHeight) return setShape(null);
      if (b.kind === "string") {
        const a = 1 - (1 - Math.cos(u * 34)) * 0.5 * 1.7 * (1 - u) ** 1.8;
        setShape({ ...(base as StringShape), amp: a });
      } else if (b.kind === "tiles") {
        const q = u * 4;
        const k = Math.floor(q);
        const e = Math.min(1, (q - k) / 0.62);
        setShape({ ...(base as TilesShape), turn: k + (e < 0.5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2) });
      } else {
        const h = base as HawserShape;
        const slack = u < 0.22 ? u / 0.22 : 1 - Math.min(1, (u - 0.22) / 0.5);
        const e = slack * slack * (3 - 2 * slack);
        setShape({ ...h, sag: h.sag + e * 9 });
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return (
    <div className={s.motion} ref={box}>
      <h3 className={s.h3}>One way to move</h3>
      <div className={s.motionStage}>
        <MarkSvg b={b} shape={shape ?? p.shape} />
        <button type="button" className={s.play} onClick={play} data-js="" data-motion="">
          Play it
        </button>
      </div>
      <p>
        <b>{b.motion.title}.</b> {b.motion.text}
      </p>
    </div>
  );
}

/* ---- 5. At work ---------------------------------------------------------------- */

const RULES: { id: Rule; text: string }[] = [
  { id: "none", text: "As drawn" },
  { id: "stretch", text: "Stretch it" },
  { id: "crowd", text: "Crowd it" },
  { id: "pair", text: "Wrong pair" },
  { id: "cut", text: "Wrong cut" },
];

function verdict(b: Identity, shape: Shape, rule: Rule): string {
  const G = colorOf(b, b.ground);
  const big = SETS[b.id].sizes[5];
  if (rule === "stretch") return `Pulled to fit a wide space, every upright is now ${(1.42 / 0.8).toFixed(1)} times as heavy against the horizontals as it was drawn. The corrections no longer correct anything.`;
  if (rule === "crowd") return "The rule is a third of the mark’s width kept clear on every side. With the space gone, name and mark compete and neither is read first.";
  if (rule === "pair") {
    const bad = b.colors.find((c) => c.hex === badOn(b, G))!;
    return `Every color here is from the palette. ${bad.name} on ${b.colors.find((c) => c.id === b.ground)!.name.toLowerCase()} is ${toOne(ratio(bad.hex, G))} to 1, and a mark needs 3 to 1 to be seen.`;
  }
  if (rule === "cut") {
    const mm = big.thing.mm;
    const g = (c: Cut) => Math.round((finest(b.kind, shape, c) * mm) / 100);
    if (b.kind === "hawser") return `The icon’s cut, used everywhere. On the ${big.word.toLowerCase()} the ${g("large")} mm gaps are gone, and with them the idea: a line made fast over two posts.`;
    if (b.kind === "tiles") return `The icon’s cut, used everywhere. On the ${big.word.toLowerCase()} the joint grows from ${g("large")} mm to ${g("micro")} mm, and the S falls into four pieces.`;
    return `The icon’s cut, used everywhere. One stroke stands in for ${b.positions[0] && Math.round((shape as StringShape).lines) + Math.max(2, Math.floor((shape as StringShape).lines / 2))} lines on the ${big.word.toLowerCase()}, and nothing swings.`;
  }
  return "Each company gets the things it needs, and each is laid out by its own rules. Break one and see what goes.";
}

/** Where the applications stand in one row that slides (brand.module.css asks the same). */
const RAIL = "(max-width: 40em), (max-width: 60em) and (max-height: 30em)";

function Work({ b, p, uid }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  // A row that slides is a stop for the keyboard; the arrows move it. A grid is not.
  const slides = useMediaQuery(RAIL) ? { role: "group", "aria-label": `${b.name} ${b.trade} at work`, tabIndex: 0 } : {};
  const shape = useTween(p.shape, b.id, near);
  const [rule, setRule] = useState<Rule>("none");
  const row = useRef<HTMLDivElement>(null);
  const turned = useTurned(b.id);
  // In the row one piece is seen at a time. If the mark stands on it alone, there is nothing to crowd: the nearest piece with a name comes up.
  useEffect(() => {
    const el = row.current;
    if (rule !== "crowd" || !el || !matchMedia(RAIL).matches) return;
    const things = SETS[b.id].spread.map((x) => x.thing);
    const pieces = [...el.children] as HTMLElement[];
    const here = pieces.findIndex((x) => x.offsetLeft + x.offsetWidth / 2 > el.scrollLeft);
    if (!things[here]?.alone) return;
    const at = things.flatMap((t, i) => (t.alone ? [] : [i])).sort((x, y) => Math.abs(x - here) - Math.abs(y - here))[0];
    el.scrollTo({ left: pieces[at].offsetLeft, behavior: still() ? "instant" : "smooth" });
  }, [rule, b.id]);
  return (
    <div className={s.work} ref={ref} style={vars(b)} data-board="work" data-rule={rule}>
      <div className={`${s.wrap} ${s.workHead}`}>
        <h3 className={s.h3}>Then it goes to work</h3>
        <div>
          <Choice name={`${uid}-rule`} label="Break a rule" value={rule} set={setRule} items={RULES} className={s.rules} />
          <p className={s.verdictLine} role="status">
            {verdict(b, p.shape, rule)}
          </p>
        </div>
      </div>
      <div ref={row} className={s.spread} data-id={b.id} key={b.id} data-board="spread" data-turned={turned} {...slides}>
        {SETS[b.id].spread.map(({ thing, at }) => (
          <Panel key={thing.id} thing={thing} at={at} b={b} p={p} shape={shape} rule={rule} uid={uid} />
        ))}
      </div>
    </div>
  );
}

const Panel = memo(function Panel({ thing, at, b, p, shape, rule, uid }: Props & { thing: Thing; at: string; shape: Shape; rule: Rule }) {
  const v: View = { b, p, shape, rule, uid: `${uid}w${thing.id}` };
  return (
    <figure className={s.panel} data-at={at} data-thing={thing.id} style={{ "--h": (thing.h / thing.w).toFixed(4) } as CSSProperties}>
      <Scene thing={thing} v={v} set />
      <figcaption>{thing.name}</figcaption>
    </figure>
  );
});

/* ---- The docket ------------------------------------------------------------------ */

/**
 * The company and the position, always in reach while the table is on screen.
 * It is the table's own edge: a solid strip with a height of its own, so
 * nothing is read through it, and it ends where the table ends.
 */
function Docket({ b, p, uid, pick, setPosition }: Props & { pick: (id: Id) => void; setPosition: (v: string) => void }) {
  return (
    <div className={`${env.dusk} ${s.docket}`} data-js="" data-board="docket">
      <div className={`${s.wrap} ${s.docketIn}`}>
        <div role="radiogroup" aria-label="Company on the table" className={s.docketMarks}>
          {IDENTITIES.map((x) => (
            <label key={x.id} style={vars(x)}>
              <input type="radio" name={`${uid}-docket`} value={x.id} checked={x.id === b.id} onChange={() => pick(x.id)} aria-label={`${x.name} ${x.trade}`} />
              <span>
                <MarkSvg b={x} shape={x.positions[0].shape} cut="micro" />
              </span>
            </label>
          ))}
        </div>
        <p className={s.docketName}>
          <b>
            {b.name} {b.trade}
          </b>
          <span>{DISCLOSURE}</span>
        </p>
        <Choice name={`${uid}-word`} label="Position" value={p.id} set={setPosition} items={b.positions.map((x) => ({ id: x.id, text: x.word }))} className={s.docketWords} />
      </div>
    </div>
  );
}
