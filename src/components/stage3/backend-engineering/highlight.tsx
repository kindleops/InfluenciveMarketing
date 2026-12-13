/* A small, honest syntax colouring for the three languages on the page. */
import type { ReactNode } from "react";
import s from "./instrument.module.css";

const TS = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|from|export|const|let|async|await|function|return|if|for|of|new|default|type|throw|undefined|null|true|false)\b|\b(\d[\d_]*(?:\.\d+)?)\b|(\b[A-Za-z_$][\w$]*(?=\())/g;
const SQL = /(--.*$)|('(?:[^'\\]|\\.)*')|\b(SELECT|FROM|WHERE|AND|INSERT|INTO|VALUES|RETURNING|UPDATE|SET|BEGIN|COMMIT|ORDER|BY|LIMIT|FOR|SKIP|LOCKED|IN|IS|NULL|NOT|create|table|primary|key|references|default|not|null|check|index|on|alter|add|column|unique|concurrently|drop|uuid|text|timestamptz|bigint|integer|jsonb|generated|always|as|identity|between|desc|cascade|delete|if|exists|where|and|is|update|set|true|false)\b|(\$\d+|\b\d+\b)/g;
const JSONRX = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\b\d+(?:\.\d+)?\b)/g;
const YAML = /(#.*$)|^(\s*-?\s*)([\w$/{}.-]+)(:)|("(?:[^"\\]|\\.)*"|'[^']*')|\b(\d+)\b/g;

export type Lang = "ts" | "sql" | "json" | "yaml" | "text";

export function hl(line: string, lang: Lang): ReactNode[] {
  if (lang === "text") return [line];
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  const rx = new RegExp((lang === "ts" ? TS : lang === "sql" ? SQL : lang === "json" ? JSONRX : YAML).source, "gm");
  let k = 0;
  while ((m = rx.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const tok = m[0];
    let cls = "";
    if (lang === "ts") cls = m[1] ? s.tCom : m[2] ? s.tStr : m[3] ? s.tKey : m[4] ? s.tNum : m[5] ? s.tFn : "";
    else if (lang === "sql") cls = m[1] ? s.tCom : m[2] ? s.tStr : m[3] ? s.tKey : m[4] ? s.tNum : "";
    else if (lang === "json") {
      if (m[1]) {
        out.push(
          <span key={k++} className={m[2] ? s.tProp : s.tStr}>
            {m[1]}
          </span>,
        );
        if (m[2]) out.push(m[2]);
        last = m.index + tok.length;
        continue;
      }
      cls = m[3] || m[4] ? s.tNum : "";
    } else {
      if (m[3]) {
        out.push(m[2]);
        out.push(
          <span key={k++} className={s.tProp}>
            {m[3]}
          </span>,
        );
        out.push(m[4]);
        last = m.index + tok.length;
        continue;
      }
      cls = m[1] ? s.tCom : m[5] ? s.tStr : m[6] ? s.tNum : "";
    }
    out.push(
      <span key={k++} className={cls}>
        {tok}
      </span>,
    );
    last = m.index + tok.length;
    if (tok.length === 0) rx.lastIndex++;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

/** A whole block, one element per line, for static artefacts. */
export function Code({ code, lang, className, mark }: { code: string; lang: Lang; className?: string; mark?: (line: number) => string | undefined }) {
  return (
    <pre className={`${s.codeBlock} ${className ?? ""}`}>
      <code>
        {code.split("\n").map((l, i) => (
          <span key={i} className={`${s.cl} ${mark?.(i + 1) ?? ""}`}>
            <span className={s.cln} aria-hidden="true">
              {i + 1}
            </span>
            <span className={s.clt}>{hl(l, lang)}</span>
          </span>
        ))}
      </code>
    </pre>
  );
}
