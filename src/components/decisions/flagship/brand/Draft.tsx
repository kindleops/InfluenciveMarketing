import type { HawserShape, Shape, StringShape, TilesShape } from "./marks";
import { tilesJoint } from "./marks";
import s from "./brand.module.css";

/*
 * The construction under a mark: the lines it was measured on, and a few of
 * its numbers. Drawn in the mark's own 100-unit square and past its edges,
 * as on a drafting sheet.
 */

const Dim = ({ x, y, children, end, mid }: { x: number; y: number; children: string; end?: boolean; mid?: boolean }) => (
  <text x={x} y={y} className={s.dim} textAnchor={end ? "end" : mid ? "middle" : "start"}>
    {children}
  </text>
);
const f = (v: number) => (Math.round(v * 10) / 10).toString();

export function Draft({ kind, shape, plain }: { kind: string; shape: Shape; /** lines only */ plain?: boolean }) {
  if (kind === "hawser") {
    const h = shape as HawserShape;
    const lean = Math.tan((h.lean * Math.PI) / 180);
    const L = 6 + lean * 28;
    const xs = [L, L + h.post, 100 - L - h.post, 100 - L];
    const y = 50 - h.line / 2 - h.sag * 0.5 - 3;
    const at = (x: number, v: number) => x + (50 - v) * lean;
    return (
      <g className={s.draft}>
        {xs.map((x) => (
          <path key={x} d={`M${at(x, -12)} -12L${at(x, 112)} 112`} />
        ))}
        <path d={`M-14 5H114M-14 95H114M-14 ${y}H114M-14 ${y + h.line}H114`} />
        <path d="M-14 50H114" data-mid="" />
        {h.sag > 0 && <path d={`M50 ${y}V${y + h.line + h.sag}`} data-mid="" />}
        {!plain && (
          <>
            <Dim x={at(xs[0] + h.post / 2, -8)} y={-8} mid>
              {f(h.post)}
            </Dim>
            <Dim x={113} y={y + h.line / 2 + 1} end>
              {f(h.line)}
            </Dim>
            {h.sag > 0 && (
              <Dim x={52} y={y - 3}>{`sag ${f(h.sag)}`}</Dim>
            )}
            {h.lean > 0 && (
              <Dim x={at(xs[3], 104) + 3} y={105}>{`${f(h.lean)}°`}</Dim>
            )}
            <Dim x={-13} y={49}>
              middle
            </Dim>
          </>
        )}
      </g>
    );
  }
  if (kind === "tiles") {
    const t = shape as TilesShape;
    const j = tilesJoint(t, "master");
    const u = (90 - j) / 2;
    const far = 5 + u + j;
    const b = u * t.bite;
    return (
      <g className={s.draft}>
        <path d={`M5 -12V112M95 -12V112M-14 5H114M-14 95H114M${5 + u} -12V112M${far} -12V112M-14 ${5 + u}H114M-14 ${far}H114`} />
        <circle cx={5 + u} cy={5 + u} r={u} />
        <circle cx={far} cy={far} r={u} />
        <circle cx={far + u} cy={5 + u} r={b} />
        <circle cx={5} cy={far} r={b} />
        {!plain && (
          <>
            <Dim x={50} y={-8} mid>{`joint ${f(j)}`}</Dim>
            <Dim x={5 + u / 2} y={-8} mid>
              {f(u)}
            </Dim>
            <Dim x={117} y={5 + u - b - 2} end>{`bite ${f(b)}`}</Dim>
          </>
        )}
      </g>
    );
  }
  const q = shape as StringShape;
  const wave = (a: number) => {
    const X = (v: number) => 50 + v * a;
    const h = 45;
    const half = (d: number, y0: number) => `C${50 + 0.5123 * d * a} ${y0 + (h * 0.5123) / Math.PI} ${X(d)} ${y0 + (h * 1.0023) / Math.PI} ${X(d)} ${y0 + h / 2}C${X(d)} ${y0 + (h * (Math.PI - 1.0023)) / Math.PI} ${50 + 0.5123 * d * a} ${y0 + (h * (Math.PI - 0.5123)) / Math.PI} 50 ${y0 + h}`;
    return `M50 5${half(-1, 5)}${half(1, 50)}`;
  };
  return (
    <g className={s.draft}>
      <path d={`M50 -12V112M-14 5H114M-14 50H114M-14 95H114M${50 - q.reach} -12V112M${50 + q.reach} -12V112M-14 27.5H114M-14 72.5H114`} />
      <path d={wave(q.reach)} data-mid="" />
      <path d={wave(-q.reach)} data-mid="" />
      {[5, 50, 95].map((y) => (
        <circle key={y} cx="50" cy={y} r="1.8" />
      ))}
      {!plain && (
        <>
          <Dim x={52} y={-8}>{`swing ${f(q.reach)}`}</Dim>
          <Dim x={-13} y={49}>
            node
          </Dim>
          <Dim x={113} y={26} end>{`${Math.round(q.lines)} lines`}</Dim>
        </>
      )}
    </g>
  );
}
