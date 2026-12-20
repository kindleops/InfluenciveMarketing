import { BEATS, NODES, TREE, MEMBERS, linksOf, type BeatKey, type Layout, type NodeId } from "./model";
import type { OrganicSite } from "./types";

/*
 * The graph's motion and its edges. Nodes are HTML (buttons, server
 * rendered); their place is four custom properties (--px, --py: shares of
 * the graph's box; --po: presence; --ps: the glyph's scale), which the
 * stylesheet turns into a transform and an opacity. The engine eases those
 * between one stage's layout and the next, and draws the edges on a canvas
 * under the nodes: only while something moves (a stage change, the crawl,
 * the attribution's flow at 30 frames a second), only on screen, never in a
 * hidden tab. With reduced motion every change is instant.
 */

export type EdgeKind = "link" | "tree" | "member" | "path";
export type EdgeTone = "base" | "bad" | "warn" | "new" | "accent" | "q0" | "q1" | "q2" | "q3";
export type EdgeSpec = { a: NodeId; b: NodeId; kind: EdgeKind; w: number; o: number; tone: EdgeTone; dash?: boolean };

type P = { x: number; y: number; o: number; s: number };
type Live = EdgeSpec & { cur: number; from: number; key: string };

const DUR = 1050;
const EDGE_DUR = 520;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Edge colours on the dark ground, as rgb triplets. */
const TONES: Record<EdgeTone, string> = {
  base: "196 214 240",
  bad: "240 138 122",
  warn: "232 190 120",
  new: "132 214 178",
  accent: "168 200 255",
  q0: "150 182 240",
  q1: "160 210 186",
  q2: "232 204 160",
  q3: "196 186 236",
};

export class Engine {
  private graph: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private els = new Map<NodeId, HTMLElement>();
  private cur = new Map<NodeId, P>();
  private from = new Map<NodeId, P>();
  private to = new Map<NodeId, P>();
  private delay = new Map<NodeId, number>();
  private edges = new Map<string, Live>();
  private t0 = 0;
  private e0 = 0;
  private moving = false;
  private raf = 0;
  private visible = false;
  private w = 1;
  private h = 1;
  private dpr = 1;
  private lastDraw = 0;
  private last = 0;
  private flow = 0;
  private flowing = false;
  private focus: NodeId | null = null;
  /** Hairline ellipses on the ground (the crawl's depth rings), in shares of the box. */
  private rings: { cx: number; cy: number; rx: number; ry: number }[] = [];
  private ringO = 0;
  private ringFrom = 0;
  private ringTo = 0;
  /** The crawl: when each node is reached (ms into the crawl), and how far it has run. */
  private crawl: { at: Map<NodeId, number>; from: Map<NodeId, NodeId | null>; t: number; end: number; on: boolean } | null = null;
  onCrawl: ((reached: number) => void) | null = null;
  readonly still: boolean;

  constructor(graph: HTMLElement, canvas: HTMLCanvasElement, still: boolean) {
    this.graph = graph;
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.still = still;
    for (const id of NODES) {
      const el = graph.querySelector<HTMLElement>(`[data-node="${id}"]`);
      if (el) this.els.set(id, el);
    }
  }

  setVisible(v: boolean) {
    this.visible = v;
    if (v) this.kick();
    else this.stop();
  }

  resize() {
    const r = this.graph.getBoundingClientRect();
    this.w = Math.max(1, r.width);
    this.h = Math.max(1, r.height);
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.draw(performance.now());
  }

  /** Moves every node to a layout; `instant` places them there at once. */
  layout(l: Layout, instant = false) {
    const now = performance.now();
    let i = 0;
    for (const id of NODES) {
      const s = l[id];
      const target: P = { x: s.x, y: s.y, o: s.o, s: s.s };
      const c = this.cur.get(id);
      this.to.set(id, target);
      if (!c || instant || this.still) {
        this.cur.set(id, { ...target });
        this.from.set(id, { ...target });
        this.write(id, target);
      } else {
        this.from.set(id, { ...c });
        // A light stagger, so the graph flows into place rather than jumping as one.
        this.delay.set(id, (i % 9) * 14 + Math.floor(i / 9) * 22);
      }
      i++;
    }
    if (instant || this.still) {
      this.moving = false;
      this.graph.removeAttribute("data-moving");
      this.draw(now);
      return;
    }
    this.t0 = now;
    this.moving = true;
    this.graph.setAttribute("data-moving", "");
    this.kick();
  }

  /** Sets the edges a stage draws; they fade in and out by key. */
  setEdges(specs: EdgeSpec[], instant = false) {
    const now = performance.now();
    const seen = new Set<string>();
    for (const sp of specs) {
      const key = `${sp.kind}:${sp.a}>${sp.b}`;
      seen.add(key);
      const e = this.edges.get(key);
      if (e) Object.assign(e, sp, { from: e.cur });
      else this.edges.set(key, { ...sp, key, cur: instant || this.still ? sp.o : 0, from: 0 });
    }
    for (const [key, e] of this.edges) {
      if (!seen.has(key)) {
        e.from = e.cur;
        e.o = 0;
      }
      if (instant || this.still) e.cur = e.o;
    }
    this.e0 = now;
    this.kick();
  }

  setRings(r: { cx: number; cy: number; rx: number; ry: number }[]) {
    if (r.length) this.rings = r;
    this.ringFrom = this.ringO;
    this.ringTo = r.length ? 1 : 0;
    if (this.still) this.ringO = this.ringTo;
    this.kick();
  }

  setFocus(id: NodeId | null) {
    this.focus = id;
    this.kick();
  }

  setFlow(on: boolean) {
    this.flowing = on && !this.still;
    this.kick();
  }

  /** Runs the crawl from the home page. */
  startCrawl(order: { id: NodeId; from: NodeId | null }[], total = 4600) {
    const at = new Map<NodeId, number>();
    const from = new Map<NodeId, NodeId | null>();
    const step = total / order.length;
    order.forEach((o, i) => {
      at.set(o.id, i * step);
      from.set(o.id, o.from);
    });
    this.crawl = { at, from, t: 0, end: total, on: !this.still };
    if (this.still) {
      this.crawl.t = total;
      this.onCrawl?.(order.length);
    } else this.onCrawl?.(1);
    this.kick();
  }
  finishCrawl() {
    if (!this.crawl) return;
    this.crawl.t = this.crawl.end + 1;
    this.crawl.on = false;
    this.onCrawl?.(this.crawl.at.size);
    this.draw(performance.now());
  }
  clearCrawl() {
    this.crawl = null;
    this.draw(performance.now());
  }

  private kick() {
    if (this.raf || !this.visible || document.hidden) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  dispose() {
    this.stop();
    this.onCrawl = null;
  }

  private write(id: NodeId, p: P) {
    const el = this.els.get(id);
    if (!el) return;
    el.style.setProperty("--px", p.x.toFixed(4));
    el.style.setProperty("--py", p.y.toFixed(4));
    el.style.setProperty("--po", p.o.toFixed(3));
    el.style.setProperty("--ps", p.s.toFixed(3));
  }

  private frame = (now: number) => {
    this.raf = 0;
    const dt = this.last ? Math.min(now - this.last, 50) : 16;
    this.last = now;
    let busy = false;

    if (this.moving) {
      let done = true;
      for (const id of NODES) {
        const f = this.from.get(id)!;
        const t = this.to.get(id)!;
        const k = Math.max(0, Math.min(1, (now - this.t0 - (this.delay.get(id) ?? 0)) / DUR));
        if (k < 1) done = false;
        const e = ease(k);
        const p = { x: lerp(f.x, t.x, e), y: lerp(f.y, t.y, e), o: lerp(f.o, t.o, e), s: lerp(f.s, t.s, e) };
        this.cur.set(id, p);
        this.write(id, p);
      }
      if (done) {
        this.moving = false;
        this.graph.removeAttribute("data-moving");
      } else busy = true;
    }

    const ek = Math.min(1, (now - this.e0) / EDGE_DUR);
    this.ringO = lerp(this.ringFrom, this.ringTo, ease(ek));
    for (const [key, e] of this.edges) {
      e.cur = lerp(e.from, e.o, ease(ek));
      if (ek >= 1 && e.o === 0) this.edges.delete(key);
    }
    if (ek < 1) busy = true;

    if (this.crawl?.on) {
      const before = this.reached();
      this.crawl.t += dt;
      const after = this.reached();
      if (after !== before) this.onCrawl?.(after);
      if (this.crawl.t > this.crawl.end + 400) this.crawl.on = false;
      busy = true;
    }

    let draw = busy;
    if (this.flowing) {
      this.flow += dt / 1000;
      // The flow alone is ambient: about 30 frames a second is enough.
      if (now - this.lastDraw >= 32) draw = true;
    }
    if (draw || busy) this.draw(now);
    if ((busy || this.flowing) && this.visible && !document.hidden) this.raf = requestAnimationFrame(this.frame);
  };

  private reached() {
    if (!this.crawl) return NODES.length;
    let n = 0;
    for (const t of this.crawl.at.values()) if (t <= this.crawl.t) n++;
    return n;
  }

  private pt(id: NodeId) {
    const p = this.cur.get(id);
    return p ? { x: p.x * this.w, y: p.y * this.h, o: p.o } : { x: 0, y: 0, o: 0 };
  }

  draw(now: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    this.lastDraw = now;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (this.ringO > 0.01) {
      ctx.setLineDash([2, 5]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgb(196 214 240 / ${(0.16 * this.ringO).toFixed(3)})`;
      for (const r of this.rings) {
        ctx.beginPath();
        ctx.ellipse(r.cx * this.w, r.cy * this.h, r.rx * this.w, r.ry * this.h, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    const crawl = this.crawl;
    for (const e of this.edges.values()) {
      if (e.cur < 0.01) continue;
      const A = this.pt(e.a);
      const B = this.pt(e.b);
      let alpha = e.cur * Math.min(A.o, B.o, 1);
      if (alpha < 0.01) continue;
      if (this.focus) alpha *= e.a === this.focus || e.b === this.focus ? 1.9 : 0.45;
      // In the crawl, a link lights once the page it leads to is reached through it.
      let lit = 1;
      let pulse = -1;
      if (crawl && e.kind === "link") {
        const tb = crawl.at.get(e.b) ?? 0;
        const viaThis = crawl.from.get(e.b) === e.a;
        const reachedA = (crawl.at.get(e.a) ?? 0) <= crawl.t;
        if (!reachedA) lit = 0;
        else if (crawl.t < tb) {
          lit = viaThis ? 0.18 : 0.12;
          if (viaThis && tb - crawl.t < 380) pulse = 1 - (tb - crawl.t) / 380;
        } else lit = 1;
      }
      alpha *= lit;
      const rgb = TONES[e.tone];
      ctx.strokeStyle = `rgb(${rgb} / ${Math.min(1, alpha).toFixed(3)})`;
      ctx.lineWidth = e.kind === "path" ? 1.6 : e.kind === "link" ? 0.7 + (e.w - 1) * 0.55 : 1;
      ctx.setLineDash(e.dash ? [3, 4] : []);
      ctx.beginPath();
      this.path(ctx, e, A, B);
      ctx.stroke();
      if (pulse >= 0) this.dot(ctx, e, A, B, pulse, "220 232 255", 1);
      if (e.kind === "path" && this.flowing) {
        for (let k = 0; k < 3; k++) {
          const t = (this.flow * 0.42 + k / 3 + (e.a.length % 3) * 0.11) % 1;
          this.dot(ctx, e, A, B, t, rgb, alpha * Math.sin(Math.PI * t));
        }
      }
    }
    ctx.setLineDash([]);
  }

  /** The curve an edge follows, by kind. */
  private path(ctx: CanvasRenderingContext2D, e: Live, A: { x: number; y: number }, B: { x: number; y: number }) {
    if (e.kind === "tree" || e.kind === "member") {
      // A file-tree elbow: down from the parent, then across, rounded at the turn.
      const r = 8;
      if (Math.abs(B.x - A.x) < 70 && B.y > A.y) {
        const x = A.x;
        ctx.moveTo(x, A.y + 7);
        ctx.lineTo(x, B.y - r);
        ctx.quadraticCurveTo(x, B.y, x + Math.min(r, B.x - x), B.y);
        ctx.lineTo(B.x - 7, B.y);
      } else {
        const my = A.y + (B.y - A.y) * 0.5;
        const dir = Math.sign(B.x - A.x) || 1;
        ctx.moveTo(A.x, A.y + 7);
        ctx.lineTo(A.x, my - r);
        ctx.quadraticCurveTo(A.x, my, A.x + dir * r, my);
        ctx.lineTo(B.x - dir * r, my);
        ctx.quadraticCurveTo(B.x, my, B.x, my + r);
        ctx.lineTo(B.x, B.y - 7);
      }
      return;
    }
    const c = this.ctrl(e, A, B);
    ctx.moveTo(A.x, A.y);
    ctx.quadraticCurveTo(c.x, c.y, B.x, B.y);
  }
  private ctrl(e: Live, A: { x: number; y: number }, B: { x: number; y: number }) {
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const bend = e.kind === "path" ? 0.08 : 0.1;
    return { x: (A.x + B.x) / 2 - dy * bend, y: (A.y + B.y) / 2 + dx * bend };
  }
  private dot(ctx: CanvasRenderingContext2D, e: Live, A: { x: number; y: number }, B: { x: number; y: number }, t: number, rgb: string, a: number) {
    if (e.kind === "tree" || e.kind === "member") return;
    const c = this.ctrl(e, A, B);
    const u = 1 - t;
    const x = u * u * A.x + 2 * u * t * c.x + t * t * B.x;
    const y = u * u * A.y + 2 * u * t * c.y + t * t * B.y;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 6);
    g.addColorStop(0, `rgb(${rgb} / ${Math.min(1, a).toFixed(3)})`);
    g.addColorStop(1, `rgb(${rgb} / 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The edges a stage draws. */
export function edgesFor(beat: BeatKey, s: OrganicSite, st: { fixed: boolean; cluster: number; path: number }): EdgeSpec[] {
  const out: EdgeSpec[] = [];
  const links = linksOf(st.fixed);
  const added = (a: NodeId, b: NodeId) => st.fixed && !linksOf(false).some((e) => e.a === a && e.b === b);
  const linkTone = (a: NodeId, b: NodeId): EdgeTone => (b === "gone" ? "bad" : b === "redirect" ? "warn" : added(a, b) ? "new" : "base");
  const tree = (o: number) => TREE.forEach(([a, b]) => out.push({ a, b, kind: "tree", w: 1, o: b === "orphan" ? o * 0.8 : o, tone: "base", dash: b === "orphan" && !st.fixed }));
  switch (beat) {
    case "crawl":
      for (const e of links) out.push({ ...e, kind: "link", o: 0.5, tone: linkTone(e.a, e.b), dash: e.b === "gone" });
      break;
    case "intent":
      MEMBERS.forEach((m, i) =>
        m.forEach((id) => out.push({ a: `q${i}` as NodeId, b: id, kind: "member", w: 1, o: i === st.cluster ? 0.7 : 0.22, tone: `q${i}` as EdgeTone })),
      );
      break;
    case "architecture":
      tree(0.55);
      break;
    case "links":
      for (const e of links) out.push({ ...e, kind: "link", o: 0.55, tone: linkTone(e.a, e.b), dash: e.b === "gone" });
      break;
    case "schema":
      tree(0.22);
      break;
    case "result":
    case "revision":
      tree(0.3);
      break;
    case "attribution": {
      const via = s.attribution.via;
      const onPath = new Set<NodeId>([via, ...s.attribution.paths.map((p) => p.landing)]);
      TREE.forEach(([a, b]) => {
        if (!onPath.has(a) && !onPath.has(b)) out.push({ a, b, kind: "tree", w: 1, o: 0.16, tone: "base" });
      });
      s.attribution.paths.forEach((p, i) => {
        const on = i === st.path;
        const tone: EdgeTone = on ? "accent" : "base";
        out.push({ a: `q${p.cluster}` as NodeId, b: p.landing, kind: "path", w: 1, o: on ? 0.95 : 0.26, tone });
        out.push({ a: p.landing, b: via, kind: "path", w: 1, o: on ? 0.95 : 0.26, tone });
      });
      out.push({ a: via, b: "goal", kind: "path", w: 1, o: 0.95, tone: "accent" });
      break;
    }
    case "index":
      break;
  }
  return out;
}

export const BEAT_INDEX = Object.fromEntries(BEATS.map((b, i) => [b.key, i])) as Record<BeatKey, number>;
