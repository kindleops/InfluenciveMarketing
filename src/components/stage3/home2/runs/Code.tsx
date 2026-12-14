import { Fragment } from "react";
import s from "./runs.module.css";

/* A tiny highlighter for the payloads in these runs: comments, strings,
   numbers, object keys and a few SQL words. Code is typed in by slicing the
   source first, so a half-typed token still colours sensibly. */

const SRC = /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"?)|(\b\d[\d.,]*\b)|([A-Za-z_][\w]*)(?=\s*:)|\b(select|from|where|group|by|order|as|in|desc|count_if)\b/.source;

export function Code({ src, upto, caret }: { src: string; upto?: number; caret?: boolean }) {
  // The untyped remainder is kept, invisible, so the panel never changes size while typing.
  const text = upto === undefined ? src : src.slice(0, Math.max(0, Math.floor(upto)));
  const rest = src.slice(text.length);
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  const RX = new RegExp(SRC, "g");
  let k = 0;
  while ((m = RX.exec(text))) {
    if (m.index > last) out.push(<Fragment key={k++}>{text.slice(last, m.index)}</Fragment>);
    const cls = m[1] ? s.tC : m[2] ? s.tS : m[3] ? s.tN : m[4] ? s.tK : s.tW;
    out.push(
      <span key={k++} className={cls}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<Fragment key={k++}>{text.slice(last)}</Fragment>);
  return (
    <code>
      {out}
      {caret ? <span className={s.caret} /> : null}
      {rest ? <span className={s.ghost}>{rest}</span> : null}
    </code>
  );
}
