/*
 * The editor engine shared by the engineering demos.
 *
 * `plan(before, after)` diffs two versions of a file line by line and turns
 * the difference into a typing script: which lines are inserted, which are
 * edited in the middle (only the changed characters are typed), which are
 * deleted, and which imports the editor adds on its own. `typed(plan, q)`
 * renders that script at typing progress q (0..1), so a demo stays a pure
 * function of its timeline. `Line` paints one line with syntax colour, an
 * optional caret and an optional selection.
 */
import { memo, type ReactNode } from "react";
import s from "./code.module.css";

export type Lang = "tsx" | "sql" | "css" | "json" | "text";

/* ---- Diff ---------------------------------------------------------------- */

type Op = { k: "same" | "ins" | "del"; a: string };

function lcs(a: string[], b: string[]): Op[] {
  const n = a.length;
  const m = b.length;
  const t: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out: Op[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ k: "same", a: a[i] });
      i++;
      j++;
    } else if (t[i + 1][j] >= t[i][j + 1]) out.push({ k: "del", a: a[i++] });
    else out.push({ k: "ins", a: b[j++] });
  }
  while (i < n) out.push({ k: "del", a: a[i++] });
  while (j < m) out.push({ k: "ins", a: b[j++] });
  return out;
}

function affix(x: string, y: string) {
  let p = 0;
  while (p < x.length && p < y.length && x[p] === y[p]) p++;
  let q = 0;
  while (q < x.length - p && q < y.length - p && x[x.length - 1 - q] === y[y.length - 1 - q]) q++;
  return { p, q };
}

export type Row = {
  kind: "same" | "ins" | "mod" | "del" | "auto";
  /** Final text (or, for a deleted row, the text that goes away). */
  text: string;
  /** For "mod": the unchanged head and tail, the old middle and the new middle. */
  pre?: string;
  old?: string;
  mid?: string;
  suf?: string;
  /** Character offset in the typing sequence where this row starts. */
  at: number;
};

export type Plan = { rows: Row[]; total: number };

export function plan(before: readonly string[], after: readonly string[]): Plan {
  const ops = lcs([...before], [...after]);
  const rows: Row[] = [];
  let k = 0;
  while (k < ops.length) {
    if (ops[k].k === "same") {
      rows.push({ kind: "same", text: ops[k].a, at: 0 });
      k++;
      continue;
    }
    const dels: string[] = [];
    const inss: string[] = [];
    while (k < ops.length && ops[k].k !== "same") {
      if (ops[k].k === "del") dels.push(ops[k].a);
      else inss.push(ops[k].a);
      k++;
    }
    // Pair a deleted line with a similar inserted line: that is an edit in place.
    let j = 0;
    for (const d of dels) {
      let hit = -1;
      for (let x = j; x < inss.length; x++) {
        const { p, q } = affix(d, inss[x]);
        if ((p + q) / Math.max(d.length, inss[x].length, 1) >= 0.5) {
          hit = x;
          break;
        }
      }
      if (hit < 0) {
        rows.push({ kind: "del", text: d, at: 0 });
        continue;
      }
      while (j < hit) rows.push({ kind: "ins", text: inss[j++], at: 0 });
      const n = inss[j++];
      const { p, q } = affix(d, n);
      rows.push({ kind: "mod", text: n, pre: n.slice(0, p), old: d.slice(p, d.length - q), mid: n.slice(p, n.length - q), suf: n.slice(n.length - q), at: 0 });
    }
    while (j < inss.length) rows.push({ kind: "ins", text: inss[j++], at: 0 });
  }
  // Imports are added by the editor (auto-import), not typed.
  let at = 0;
  for (const r of rows) {
    if ((r.kind === "ins" || r.kind === "mod") && r.text.startsWith("import ")) {
      r.kind = "auto";
      continue;
    }
    r.at = at;
    if (r.kind === "ins") at += r.text.length + 1;
    else if (r.kind === "mod") at += (r.mid ?? "").length;
  }
  return { rows, total: at };
}

/* ---- Rendering a plan at a moment --------------------------------------- */

export type View = {
  text: string;
  caret?: number;
  sel?: [number, number];
  /** Freshly added by the editor or just completed. */
  flash?: boolean;
  /** Executing line marker (back end trace), or the line linked to a component (front end). */
  mark?: "run" | "ok" | "err" | "link";
};

/**
 * The visible lines at typing progress q (0..1). `sel` true shows what is
 * about to be replaced as a selection; `autoIn` adds the auto-imports.
 */
export function typed(pl: Plan, q: number, o: { sel?: boolean; autoIn?: boolean; caret?: boolean } = {}): { lines: View[]; caretLine: number } {
  const n = Math.round(Math.max(0, Math.min(1, q)) * pl.total);
  const lines: View[] = [];
  let caretLine = -1;
  let firstEdit = -1;
  for (const r of pl.rows) {
    if (r.kind === "same") {
      lines.push({ text: r.text });
      continue;
    }
    if (r.kind === "auto") {
      if (o.autoIn) lines.push({ text: r.text, flash: true });
      continue;
    }
    if (r.kind === "del") {
      if (n > r.at || (n === r.at && n > 0 && q > 0)) continue;
      if (firstEdit < 0) firstEdit = lines.length;
      lines.push({ text: r.text, sel: o.sel ? [r.text.search(/\S/), r.text.length] : undefined });
      continue;
    }
    if (r.kind === "ins") {
      const len = r.text.length;
      if (n <= r.at) continue;
      const k = Math.min(len, n - r.at);
      if (firstEdit < 0) firstEdit = lines.length;
      lines.push({ text: r.text.slice(0, k), caret: k <= len && n - r.at <= len ? k : undefined, flash: n - r.at > len });
      if (n - r.at <= len) caretLine = lines.length - 1;
      continue;
    }
    // mod
    const mid = r.mid ?? "";
    const pre = r.pre ?? "";
    const suf = r.suf ?? "";
    if (firstEdit < 0) firstEdit = lines.length;
    if (n <= r.at && !(n === r.at && n > 0 && mid.length === 0)) {
      const old = r.old ?? "";
      lines.push({ text: pre + old + suf, sel: o.sel && old.length ? [pre.length, pre.length + old.length] : undefined, caret: o.sel && !old.length && caretLine < 0 && n === 0 ? pre.length : undefined });
      if (o.sel && n === 0 && caretLine < 0) caretLine = lines.length - 1;
      continue;
    }
    const k = Math.min(mid.length, n - r.at);
    lines.push({ text: pre + mid.slice(0, k) + suf, caret: n - r.at <= mid.length ? pre.length + k : undefined, flash: n - r.at > mid.length });
    if (n - r.at <= mid.length) caretLine = lines.length - 1;
  }
  if (caretLine < 0) {
    // Not typing: park the caret at the end of the last edited line.
    let last = -1;
    lines.forEach((l, i) => {
      if (l.flash && !l.text.startsWith("import ")) last = i;
    });
    if (last < 0) last = firstEdit >= 0 ? firstEdit : Math.max(0, lines.length - 1);
    caretLine = last;
    if (o.caret !== false && lines[last] && lines[last].caret === undefined && !lines[last].sel) lines[last] = { ...lines[last], caret: lines[last].text.length };
  }
  if (o.caret === false) for (let i = 0; i < lines.length; i++) if (lines[i].caret !== undefined) lines[i] = { ...lines[i], caret: undefined };
  return { lines, caretLine };
}

/** Static lines (no typing). */
export const still = (src: readonly string[]): View[] => src.map((text) => ({ text }));

/* ---- Syntax colour --------------------------------------------------------- */

type Tok = { t: string; c?: string };

const RX: Record<Exclude<Lang, "text">, RegExp> = {
  tsx: /(\/\/.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(<\/?)([A-Za-z][\w.]*)|\b(import|from|export|const|let|async|await|function|return|if|new|default|type|true|false|null|undefined)\b|\b(\d[\d_]*(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?==[^=>])|([A-Za-z_$][\w$]*)(?=\()|\b([A-Z][\w$]*)\b/g,
  sql: /(--.*$)|('(?:[^'\\]|\\.)*'?)|\b(begin|commit|select|from|where|and|for|update|insert|into|values|returning|set|alter|table|add|column|text|not|null|default|check|in|on|lock|rollback|now)\b|\b(\d+(?:\.\d+)?)\b/gi,
  css: /(\/\*.*?\*\/)|(@[\w-]+)|(\.[A-Za-z][\w-]*)|([a-z-]+)(?=\s*:)|(\b\d+(?:\.\d+)?(?:px|rem|fr|ms|s)?\b)|(var|calc|min|max)(?=\()/g,
  json: /("(?:[^"\\]|\\.)*"?)(\s*:)?|\b(true|false|null)\b|(-?\b\d+(?:\.\d+)?\b)/g,
};

function tokens(line: string, lang: Lang): Tok[] {
  if (lang === "text") return [{ t: line }];
  const out: Tok[] = [];
  const rx = new RegExp(RX[lang].source, RX[lang].flags);
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = rx.exec(line))) {
    if (m[0].length === 0) {
      rx.lastIndex++;
      continue;
    }
    if (m.index > last) out.push({ t: line.slice(last, m.index) });
    if (lang === "tsx") {
      if (m[3]) {
        out.push({ t: m[3], c: s.p });
        out.push({ t: m[4], c: s.tag });
      } else out.push({ t: m[0], c: m[1] ? s.com : m[2] ? s.str : m[5] ? s.key : m[6] ? s.num : m[7] ? s.attr : m[8] ? s.fn : m[9] ? s.type : undefined });
    } else if (lang === "sql") out.push({ t: m[0], c: m[1] ? s.com : m[2] ? s.str : m[3] ? s.key : m[4] ? s.num : undefined });
    else if (lang === "css") out.push({ t: m[0], c: m[1] ? s.com : m[2] ? s.key : m[3] ? s.tag : m[4] ? s.attr : m[5] ? s.num : m[6] ? s.fn : undefined });
    else {
      if (m[1]) {
        out.push({ t: m[1], c: m[2] ? s.attr : s.str });
        if (m[2]) out.push({ t: m[2] });
      } else out.push({ t: m[0], c: s.num });
    }
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ t: line.slice(last) });
  return out;
}

/** One line with syntax colour, caret and selection. */
export function Paint({ v, lang }: { v: View; lang: Lang }) {
  const toks = tokens(v.text, lang);
  const cuts = new Set<number>();
  if (v.caret !== undefined) cuts.add(v.caret);
  if (v.sel) {
    cuts.add(v.sel[0]);
    cuts.add(v.sel[1]);
  }
  const out: ReactNode[] = [];
  let pos = 0;
  let key = 0;
  const caretAt = (x: number) => {
    if (v.caret === x) out.push(<span key={`c${key++}`} className={s.caret} aria-hidden="true" />);
  };
  caretAt(0);
  for (const tk of toks) {
    let a = 0;
    const pieces: [number, number][] = [];
    for (let i = 1; i < tk.t.length; i++) if (cuts.has(pos + i)) {
      pieces.push([a, i]);
      a = i;
    }
    pieces.push([a, tk.t.length]);
    for (const [x, y] of pieces) {
      const from = pos + x;
      const inSel = v.sel && from >= v.sel[0] && from < v.sel[1];
      out.push(
        <span key={key++} className={`${tk.c ?? ""} ${inSel ? s.sel : ""}`}>
          {tk.t.slice(x, y)}
        </span>,
      );
      caretAt(pos + y);
    }
    pos += tk.t.length;
  }
  return <>{out}</>;
}

const sameView = (a: View, b: View) =>
  a === b ||
  (a.text === b.text && a.caret === b.caret && a.flash === b.flash && a.mark === b.mark && a.sel?.[0] === b.sel?.[0] && a.sel?.[1] === b.sel?.[1]);

/** One gutter line. Memoised: while typing, only the line being typed re-renders. */
const Line = memo(
  function Line({ v, lang, n, cur }: { v: View; lang: Lang; n: number; cur: boolean }) {
    return (
      <div className={s.line} data-cur={cur || undefined} data-flash={v.flash || undefined} data-mark={v.mark} data-linkline={v.mark === "link" || undefined}>
        <span className={s.ln} aria-hidden="true">
          {n}
        </span>
        <span className={s.lt}>
          <Paint v={v} lang={lang} />
          {v.text.length === 0 && v.caret === undefined ? "​" : null}
        </span>
      </div>
    );
  },
  (a, b) => a.lang === b.lang && a.n === b.n && a.cur === b.cur && sameView(a.v, b.v),
);

type LinesProps = { lines: View[]; lang: Lang; caretLine?: number; className?: string };

/** A block of lines with a gutter. `follow` keeps the caret line in view on short panels. */
export const CodeLines = memo(
  function CodeLines({ lines, lang, caretLine = -1, className }: LinesProps) {
    return (
      <div className={`${s.lines} ${className ?? ""}`} style={{ ["--cl" as string]: Math.max(0, caretLine), ["--n" as string]: lines.length }}>
        {lines.map((l, i) => (
          <Line key={i} v={l} lang={lang} n={i + 1} cur={i === caretLine} />
        ))}
      </div>
    );
  },
  (a: LinesProps, b: LinesProps) =>
    a.lang === b.lang && a.caretLine === b.caretLine && a.className === b.className && a.lines.length === b.lines.length && a.lines.every((l, i) => sameView(l, b.lines[i])),
);
