import type { ReactNode } from "react";
import s from "./demo.module.css";

/*
 * A small, dependency-free syntax highlighter for the languages the demos
 * show (TypeScript/TSX, SQL, JSON, shell, HTTP). It colours; it does not
 * parse. Text is always rendered in full so the box never changes size —
 * "typing" hides the unrevealed part instead of removing it.
 */

export type Lang = "ts" | "sql" | "json" | "sh" | "http" | "css" | "text";

const KEYWORDS: Record<Lang, string[]> = {
  ts: ["import", "from", "export", "const", "let", "async", "await", "function", "return", "if", "else", "throw", "new", "type", "interface", "extends", "for", "of", "in", "default", "try", "catch", "true", "false", "null", "undefined", "as", "satisfies", "void"],
  sql: ["create", "table", "index", "on", "references", "primary", "key", "not", "null", "default", "unique", "insert", "into", "values", "select", "from", "where", "and", "returning", "alter", "add", "column", "begin", "commit", "foreign", "cascade", "delete", "check", "in", "now", "text", "integer", "bigint", "timestamptz", "uuid", "jsonb", "boolean"],
  json: ["true", "false", "null"],
  sh: ["npm", "npx", "run", "git", "curl", "wrangler", "export"],
  http: ["GET", "POST", "PUT", "PATCH", "DELETE", "HTTP/1.1", "HTTP/2"],
  css: ["var", "calc", "clamp"],
  text: [],
};

const cache = new Map<Lang, RegExp>();
function matcher(lang: Lang) {
  let re = cache.get(lang);
  if (re) return re;
  const kw = KEYWORDS[lang].map((k) => k.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")).join("|");
  const comment = lang === "sql" ? "--.*" : lang === "sh" ? "#.*" : lang === "ts" || lang === "css" ? "\\/\\/.*|\\/\\*.*?\\*\\/" : "(?!)";
  const parts = [
    `(?<c>${comment})`,
    `(?<s>"(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\`)`,
    `(?<n>\\b\\d[\\d_.]*(?:ms|s|px|rem|%)?\\b)`,
    kw ? `(?<k>\\b(?:${kw})\\b)` : "(?!)",
    lang === "json" ? "(?!)" : `(?<t>\\b[A-Z][A-Za-z0-9_]*\\b)`,
    `(?<f>\\b[a-zA-Z_][A-Za-z0-9_]*(?=\\())`,
    lang === "css" ? `(?<v>--[a-z0-9-]+)` : "(?!)",
  ];
  re = new RegExp(parts.join("|"), lang === "sql" ? "gi" : "g");
  cache.set(lang, re);
  return re;
}

export type Token = { text: string; cls?: string };

export function tokenize(line: string, lang: Lang): Token[] {
  if (lang === "text") return [{ text: line }];
  const re = matcher(lang);
  const out: Token[] = [];
  let at = 0;
  re.lastIndex = 0;
  for (let m = re.exec(line); m; m = re.exec(line)) {
    if (m[0] === "") {
      re.lastIndex++;
      continue;
    }
    if (m.index > at) out.push({ text: line.slice(at, m.index) });
    const g = m.groups ?? {};
    const cls = g.c ? s.tC : g.s ? (lang === "json" && line.slice(m.index + m[0].length).trimStart().startsWith(":") ? s.tP : s.tS) : g.n ? s.tN : g.k ? s.tK : g.t ? s.tT : g.f ? s.tF : g.v ? s.tP : undefined;
    out.push({ text: m[0], cls });
    at = m.index + m[0].length;
  }
  if (at < line.length) out.push({ text: line.slice(at) });
  return out;
}

/**
 * A code pane. `reveal` (0..1) types the code in: characters past the
 * reveal point stay in the layout but are invisible, and a caret sits at
 * the reveal point. `mark` highlights whole lines (1-based).
 */
export function CodeView({
  code,
  lang = "ts",
  reveal = 1,
  mark = [],
  numbers = true,
  label,
  wrap = false,
}: {
  code: string;
  lang?: Lang;
  reveal?: number;
  mark?: number[];
  numbers?: boolean;
  label?: string;
  wrap?: boolean;
}) {
  const lines = code.replace(/\n$/, "").split("\n");
  const total = lines.reduce((n, l) => n + l.length + 1, 0);
  let budget = reveal >= 1 ? Infinity : Math.round(total * Math.max(0, reveal));
  const typing = reveal < 1;
  let caretPlaced = false;
  return (
    <pre className={s.code} data-wrap={wrap ? "" : undefined} role={label ? "region" : undefined} aria-label={label} tabIndex={0}>
      <code>
        {lines.map((line, i) => {
          const shown = Math.max(0, Math.min(line.length, budget));
          budget -= line.length + 1;
          const caretHere = typing && !caretPlaced && (shown < line.length || budget < 0);
          if (caretHere) caretPlaced = true;
          return (
            <span key={i} className={s.line} data-mark={mark.includes(i + 1) ? "" : undefined}>
              {numbers && <span className={s.ln} aria-hidden="true">{i + 1}</span>}
              <span className={s.src}>
                {renderTokens(tokenize(line, lang), shown, caretHere)}
                {caretHere && shown === line.length && <i className={s.caret} aria-hidden="true" />}
                {"\n"}
              </span>
            </span>
          );
        })}
      </code>
    </pre>
  );
}

function renderTokens(tokens: Token[], shown: number, caret: boolean): ReactNode[] {
  const out: ReactNode[] = [];
  let left = shown;
  let caretDone = !caret;
  tokens.forEach((t, k) => {
    const vis = Math.max(0, Math.min(t.text.length, left));
    left -= t.text.length;
    if (vis > 0) out.push(<span key={`v${k}`} className={t.cls}>{t.text.slice(0, vis)}</span>);
    if (vis < t.text.length) {
      if (!caretDone) {
        caretDone = true;
        out.push(<i key="caret" className={s.caret} aria-hidden="true" />);
      }
      out.push(
        <span key={`h${k}`} className={`${t.cls ?? ""} ${s.hidden}`} aria-hidden="true">
          {t.text.slice(vis)}
        </span>,
      );
    }
  });
  return out;
}

export type TermLine = { text: string; tone?: "ok" | "warn" | "err" | "dim" | "cmd" };

/** A terminal. `shown` lines are visible; the rest keep their space. */
export function Terminal({ lines, shown = lines.length, label = "Terminal" }: { lines: TermLine[]; shown?: number; label?: string }) {
  return (
    <div className={s.term} role="log" aria-label={label} tabIndex={0}>
      {lines.map((l, i) => (
        <div key={i} className={s.termLine} data-tone={l.tone} data-hidden={i >= shown ? "" : undefined} aria-hidden={i >= shown ? true : undefined}>
          {l.tone === "cmd" && <span className={s.prompt} aria-hidden="true">$ </span>}
          {l.text}
        </div>
      ))}
    </div>
  );
}
