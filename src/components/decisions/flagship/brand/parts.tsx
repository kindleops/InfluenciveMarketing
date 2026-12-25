import type { CSSProperties, ReactNode } from "react";
import { draw, type Cut, type Shape } from "./marks";
import { ratio, type Identity, type Position } from "./identities";

/*
 * What every application is made of: the mark in the right cut, the lockup
 * with its clear space, the identity's type, and a few props. Breaking a
 * rule is done here, once, so it shows on every object at the same time.
 */

export type Rule = "none" | "stretch" | "crowd" | "pair" | "cut";

export type View = {
  b: Identity;
  p: Position;
  /** The geometry now: between two positions while the drawing moves. */
  shape: Shape;
  rule: Rule;
  /** Unique per drawing, for ids inside an SVG. */
  uid: string;
  /** The mark as a browser draws it at 16 pixels (a data URL), once there is a canvas to ask. */
  raster?: string;
};

export const FACE: Record<Identity["id"], string> = {
  harbeck: "var(--br-archivo), Arial, sans-serif",
  saggar: "var(--br-besley), Georgia, serif",
  sordino: "var(--br-bodoni), Didot, Georgia, serif",
};

/** The identity's voice as CSS, without a size. */
export function voice(b: Identity, p: Position): CSSProperties {
  const t = p.type;
  return {
    fontFamily: FACE[b.id],
    fontWeight: t.weight,
    fontStretch: t.stretch ? `${t.stretch}%` : undefined,
    letterSpacing: `${t.track}em`,
    lineHeight: t.lead,
    textTransform: t.caps ? "uppercase" : undefined,
    fontStyle: t.italic ? "italic" : undefined,
  };
}

/** The palette, and the pair that fails on a ground: always the palette's own colours, wrongly paired. */
export const pal = (v: { b: Identity }) => Object.fromEntries(v.b.colors.map((c) => [c.id, c.hex])) as Record<string, string>;
export function badOn(b: Identity, on: string) {
  const near = b.colors.filter((c) => c.hex !== on && ratio(c.hex, on) < 3).sort((x, y) => ratio(x.hex, on) - ratio(y.hex, on));
  return near.length ? near[0].hex : b.colors.filter((c) => c.hex !== on).sort((x, y) => ratio(x.hex, on) - ratio(y.hex, on))[0].hex;
}

export const inkOn = (v: View, fill: string, on: string) => (v.rule === "pair" ? badOn(v.b, on) : fill);

type MkProps = { v: View; x: number; y: number; s: number; fill: string; on: string; cut?: Cut; opacity?: number; clean?: boolean };

/** The mark, `s` units square with its top left at x, y. */
export function Mk({ v, x, y, s, fill, on, cut = "master", opacity, clean }: MkProps) {
  const rule = clean ? "none" : v.rule;
  const k = s / 100;
  const t = rule === "stretch" ? `translate(${x + s / 2} ${y + s / 2}) scale(${k * 1.42} ${k * 0.8}) translate(-50 -50)` : `translate(${x} ${y}) scale(${k})`;
  return (
    <g transform={t} fill={rule === "pair" ? badOn(v.b, on) : fill} opacity={opacity}>
      {draw(v.b.kind, v.shape, rule === "cut" ? "micro" : cut).map((q, i) => (
        <path key={i} d={q.d} transform={q.at} />
      ))}
    </g>
  );
}

type TProps = { v: View; x: number; y: number; fs: number; fill: string; anchor?: "start" | "middle" | "end"; children: ReactNode; style?: CSSProperties; raw?: boolean };

/** Type in the identity's voice. `raw` keeps the size as given. */
export function T({ v, x, y, fs, fill, anchor, children, style, raw }: TProps) {
  return (
    <text x={x} y={y} fill={fill} textAnchor={anchor} style={{ ...voice(v.b, v.p), fontSize: raw ? fs : fs * v.p.type.size, ...style }}>
      {children}
    </text>
  );
}

/** Small working text: Archivo for the tugs, the house grotesk for the others. */
export function U({ v, x, y, fs, fill, anchor, children, w = 500, o, fine }: Omit<TProps, "raw" | "style"> & { w?: number; o?: number; /** small print, dropped where the drawing is shown too small to read it */ fine?: boolean }) {
  return (
    <text x={x} y={y} fill={fill} textAnchor={anchor} opacity={o} data-fine={fine ? "" : undefined} style={{ fontFamily: v.b.id === "harbeck" ? FACE.harbeck : "var(--font-inter), Arial, sans-serif", fontWeight: w, fontSize: fs, letterSpacing: "0" }}>
      {children}
    </text>
  );
}

/** Lines of type, set solid in the voice's leading. */
export function Lines({ v, x, y, fs, fill, lines, anchor }: { v: View; x: number; y: number; fs: number; fill: string; lines: string[]; anchor?: "start" | "middle" | "end" }) {
  const size = fs * v.p.type.size;
  return (
    <>
      {lines.map((l, i) => (
        <T key={i} v={v} x={x} y={y + i * size * Math.max(1, v.p.type.lead) * 1.02} fs={fs} fill={fill} anchor={anchor}>
          {l}
        </T>
      ))}
    </>
  );
}

/** Break a sentence into lines of at most `n` characters, evenly. */
export function wrap(s: string, n: number): string[] {
  const words = s.split(" ");
  const rows = Math.max(1, Math.ceil(s.length / n));
  const want = s.length / rows;
  const out: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && (next.length > n || (line.length + w.length / 2 > want && out.length < rows - 1))) {
      out.push(line);
      line = w;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/** Mark and name with their clear space: a third of the mark. Crowded, the space goes and the name grows into it. */
export function Lock({ v, x, y, s, fill, name, on, cut, one, ink }: { v: View; x: number; y: number; s: number; fill: string; name?: string; on: string; cut?: Cut; one?: boolean; ink?: string }) {
  const crowd = v.rule === "crowd";
  const slim = v.b.kind === "string" ? 0.86 : 1;
  const gap = crowd ? -s * 0.1 : s * 0.3;
  const fs = (one ? s * 0.62 : s * 0.46) * (crowd ? 1.28 : 1);
  const tx = x + s * slim + gap;
  const col = v.rule === "pair" ? badOn(v.b, on) : ink ?? fill;
  return (
    <g>
      <Mk v={v} x={x} y={y} s={s} fill={fill} on={on} cut={cut} />
      {one ? (
        <T v={v} x={tx} y={y + s * 0.5 + fs * v.p.type.size * 0.35} fs={fs} fill={col}>
          {name ?? `${v.b.name} ${v.b.trade}`}
        </T>
      ) : (
        <>
          <T v={v} x={tx} y={y + s * 0.5 - fs * 0.1} fs={fs} fill={col}>
            {v.b.name}
          </T>
          <T v={v} x={tx} y={y + s * 0.5 + fs * 0.92} fs={fs} fill={col}>
            {v.b.trade}
          </T>
        </>
      )}
    </g>
  );
}

/** A standing figure for scale, `h` units tall, feet at x, y. */
export function Person({ x, y, h, fill = "#2a2740", flip }: { x: number; y: number; h: number; fill?: string; flip?: boolean }) {
  const k = h / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`} fill={fill}>
      <ellipse cx="0" cy="-93" rx="5.6" ry="6.6" />
      <path d="M-3 -86.5C-9 -85 -12 -82 -12.5 -75L-14 -52C-14.2 -49 -10.6 -48.6 -10.2 -51.4L-8.4 -66L-8.8 -46L-8 -2.4C-8 -.4 -7 0 -5.6 0L-2.4 0C-1.4 0 -1 -.6 -1 -1.6L-.2 -40L1.4 -1.6C1.4 -.4 2 0 3 0L7 0C8.4 0 8.6 -1 8.2 -2L6.6 -10L7.6 -46L7.4 -66L10.6 -50C11.2 -47.4 14.4 -48.2 14 -51L11.4 -76C10.8 -82.6 8 -85.4 3 -86.5Z" />
    </g>
  );
}

/** A soft contact shadow. */
export function Shadow({ v, k, cx, cy, rx, ry, o = 0.35 }: { v: View; k: string; cx: number; cy: number; rx: number; ry: number; o?: number }) {
  const id = `${v.uid}-sh${k}`;
  return (
    <>
      <radialGradient id={id}>
        <stop offset="0" stopColor="#1c1838" stopOpacity={o} />
        <stop offset=".55" stopColor="#1c1838" stopOpacity={o * 0.42} />
        <stop offset="1" stopColor="#1c1838" stopOpacity="0" />
      </radialGradient>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} />
    </>
  );
}

/** A sheet's own shadow: soft, square and falling away from the light. */
export function Cast({ x, y, w, h, o = 0.3 }: { x: number; y: number; w: number; h: number; o?: number }) {
  return (
    <g fill="#1c1838">
      {Array.from({ length: 18 }, (_, i) => {
        const g = 1 + i ** 1.45;
        return <rect key={i} x={x - g * 0.46} y={y + g * 0.62} width={w + g * 0.84} height={h + g * 0.95} rx={g} opacity={((o * (19 - i)) / 172).toFixed(4)} />;
      })}
    </g>
  );
}

/** The one light every setting shares: warm from the upper right, indigo in the shade on the left. Two painted rectangles. */
export function Light({ v, w, h, glow = 0.4, shade = 0.34, warm = "#ffdccb" }: { v: View; w: number; h: number; glow?: number; shade?: number; warm?: string }) {
  const id = `${v.uid}-lt`;
  return (
    <>
      <radialGradient id={`${id}g`} cx={w * 0.9} cy={h * 0.14} r={w} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={warm} stopOpacity={glow} />
        <stop offset=".45" stopColor={warm} stopOpacity={glow * 0.36} />
        <stop offset="1" stopColor={warm} stopOpacity="0" />
      </radialGradient>
      <Lin id={`${id}s`} x1={0} y1={1} x2={0.8} y2={0.1} stops={[[0, "#1b1452", shade], [0.45, "#1b1452", shade * 0.36], [1, "#1b1452", 0]]} />
      <rect width={w} height={h} fill={`url(#${id}s)`} />
      <rect width={w} height={h} fill={`url(#${id}g)`} />
    </>
  );
}

/** The soft shadow of any outline: the same path, drawn wider and fainter each time. */
export function Fall({ d, x, y, o = 0.4, n = 14, spread = 4, fill = "#1c1838" }: { d: string; x: number; y: number; o?: number; n?: number; spread?: number; fill?: string }) {
  return (
    <g fill={fill} stroke={fill} strokeLinejoin="round">
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={d} transform={`translate(${+((x * (i + 1)) / n).toFixed(1)} ${+((y * (i + 1)) / n).toFixed(1)})`} strokeWidth={i * spread} opacity={((o * 2.2 * (n - i)) / (n * (n + 1))).toFixed(4)} />
      ))}
    </g>
  );
}

/** 56 by 56 pixels of dust, black and white, tiling. */
const GRAIN =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADgAAAA4AgMAAADV6NONAAAADFBMVEUAAAAAAAD////////F8ns1AAAABHRSTlP/Wlr/YeuRXgAAA1NJREFUeNoBSAO3/AOlGHTV7WlzkjfyNYUBAwQ/74MFBBUI/fhA8/UBTgRBbwJ8wEDchgIAj1hKWgNWFhkZZBTOFEC4270OSAL9/K8QEXaRxj37oUWtXAPg88+aAfYp/kEIuS4ChwEoifRQCWNJVGsB+gbYHgIMuUEDfYbxqwFA8arAMAK0oEMd8BO/2O8/8EAYBgNw3hqipFoA80rAPGwY1wPzSiV+ySfxBRaqL6Pn/gKfw0TsXCz//MxAOQELegNfsT4jXI/H+Q4O+cniYwO4y3eO/hv6gO/GG8RP9gQBI2w+7zQhADVAy//+3QIMzR+U1TDh7tHQNSC8wAMtNjHmx+mG9pdcAPzf0wT//t/zI/yM7zwgbgFYXwPG5yQdOiitd/M6Cak+pwNOAjD/BrUYLh52+wYj/gJRmECsAef644XsMeaA1QG/8PZb5+gLzl2Q6ecvEgMbFv0/6wDlSZpAIPPN7QPN8S9rTw1J6zyr2FRKxwI/DEM87/wwFTzG1sTVggQicNb/IsjqncNNsHDsyALv3yD/1IBBwPmA7aLFiAT2vGD7Ff/M6IwYB4M8DwI1D1D1U5nnXNUBS/b1vQN08wISrBP8ywFXgAJiBgTPC+JjTUOEEP39RCy7IAIMySUF/C0B9xO1cP9TpwIZEc8tiRR/RTHAwOpRAAMpdffbSLsqJuMiwzPgQALp6WLMI7HxFfWLMHioGgNT192oC1yV54ULztAuNgQQwOPAI0UaAKjxVDwc7AO5FzTsrhbEIwZB5vTO4wP/5N1BtPUBqs8IefI77gJDFOEAmPEr1c43FITvrQMg60omCw5OTOrY4NfXNgRPJPASRP073xyUWsYCQQDllCba2v+VRu5B5qpH1gMvymHnN3TSWeHgC0UBrgIv8kMWBvoO//IE7DzPcwP4Cu+x02b3zdQ9Ef1D5QLxVc/LMR0B8ZT091agnwModPk0A9umE/W0KAUepwOtQ+3pHe+oS7XVHRkz5QGk+fPSh2wAsPxFd9r+GQLBzQD4AMAAAEDUrL4JqwI/+xU9FBTYYSdlkTGR+ANkH8dYvQ8Z7k/pPvn1WwK0Nvp17K7/sMEbWsQXAQTXs0JlGPM3G/QQ7bzbhQNFLfA76BgbBSi/LDzCCDG7i39ume+iAAAAAElFTkSuQmCC";

/** The tooth of a painted or cut surface, for the inside of a <g clipPath>. One small tile, no filters. */
export function Grain({ id, x, y, w, h, o, k = 56 }: { id: string; x: number; y: number; w: number; h: number; o: number; k?: number }) {
  return (
    <>
      <pattern id={id} width={k} height={k} patternUnits="userSpaceOnUse">
        <image href={GRAIN} width={k} height={k} />
      </pattern>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} opacity={o} />
    </>
  );
}

/** A linear gradient by id, top to bottom unless turned. */
export function Lin({ id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1 }: { id: string; stops: [number, string, number?][]; x1?: number; y1?: number; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
      {stops.map(([o, c, a], i) => (
        <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
      ))}
    </linearGradient>
  );
}

/** A phone, its screen a 300 by 620 window at the origin. */
export function Phone({ v, x, y, k = 1, ground, children }: { v: View; x: number; y: number; k?: number; ground: string; children: ReactNode }) {
  const id = `${v.uid}-ph`;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <Shadow v={v} k="ph" cx={176} cy={640} rx={230} ry={46} o={0.4} />
      <Shadow v={v} k="ph2" cx={190} cy={330} rx={240} ry={400} o={0.28} />
      <Lin id={id} x2={1} y2={1} stops={[[0, "#5b5870"], [0.3, "#23212e"], [0.7, "#1a1922"], [1, "#4a4350"]]} />
      <rect x="-11" y="-11" width="322" height="642" rx="54" fill={`url(#${id})`} />
      <rect x="-8" y="-8" width="316" height="636" rx="51" fill="#0c0b10" />
      <clipPath id={`${id}c`}>
        <rect width="300" height="620" rx="43" />
      </clipPath>
      <g clipPath={`url(#${id}c)`}>
        <rect width="300" height="620" fill={ground} />
        {children}
      </g>
      <rect x="112" y="14" width="76" height="21" rx="10.5" fill="#0c0b10" />
    </g>
  );
}

/** One application: a drawing in its own units, where its mark sits, and how large that mark is on the real thing. */
export type Thing = {
  id: string;
  name: string;
  /** For assistive tech and the caption. */
  about: string;
  w: number;
  h: number;
  mark: [x: number, y: number, s: number];
  mm: number;
  /** No name stands beside its mark, so there is nothing to crowd. */
  alone?: true;
  /** Which part survives when its panel is wider than the drawing. The middle, unless the foot matters. */
  crop?: "xMidYMax";
  /** The setting: a wall, a sky, a table. Left out when the object is cut out. */
  set: (v: View) => ReactNode;
  art: (v: View) => ReactNode;
  /** What stands in front of it in its setting (water, a shadow). */
  over?: (v: View) => ReactNode;
};
