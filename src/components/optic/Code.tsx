import { Fragment } from "react";
import c from "./code.module.css";

/*
 * Source code as type. A small reader for the few languages the pages show
 * (TypeScript, SQL, shell): keywords, strings, calls, comments and numbers
 * each take one step of the page's own palette, and nothing else is colored.
 */

const TS = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(export|async|function|const|let|await|return|if|else|for|of|new|import|from|type|null|true|false|try|catch|throw|while|in)\b|\b(\d[\d_]*)\b|([A-Za-z_$][\w$]*)(?=\()/g;
const SQL = /(--.*$)|('(?:[^']|'')*'|\$\d+)|\b(begin|commit|rollback|alter|table|add|column|update|set|where|create|index|concurrently|on|between|and|or|not|null|insert|into|values|select|from|order|by|for|limit|returning|constraint|check|valid|validate|bigint|text|timestamptz|primary|key|unique|references|default|conflict|do|nothing|skip|locked|unique|as|join|left|inner|group|count|having|desc|asc|distinct|explain|analyze)\b|\b(\d[\d,_]*)\b|([a-z_][\w]*)(?=\()/gi;

const KIND = ["comment", "string", "key", "number", "call"] as const;

export function Tokens({ text, lang = "ts" }: { text: string; lang?: "ts" | "sql" | "text" }) {
  if (lang === "text") return <>{text}</>;
  const re = new RegExp(lang === "sql" ? SQL : TS);
  const out: { t: string; k?: (typeof KIND)[number] }[] = [];
  let at = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > at) out.push({ t: text.slice(at, m.index) });
    const i = m.slice(1).findIndex((g) => g !== undefined);
    out.push({ t: m[0], k: KIND[i] });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ t: text.slice(at) });
  return (
    <>
      {out.map((x, i) =>
        x.k ? (
          <span key={i} className={c[x.k]}>
            {x.t}
          </span>
        ) : (
          <Fragment key={i}>{x.t}</Fragment>
        ),
      )}
    </>
  );
}
