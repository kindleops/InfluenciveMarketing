import type { Kind, Work } from "./types";
import s from "./ai.module.css";

/* The paper the day's work arrives on: its glyph, its marked text, its sheet. */

export const KIND: Record<Kind, string> = { call: "Call", email: "Email", form: "Web form", text: "Text", document: "Document", photo: "Photo" };

const PATHS: Record<Kind, string> = {
  call: "M3.2 2.6 5 2.2l1 2.5-1.2 1c.6 1.3 1.6 2.3 2.9 2.9l1-1.2 2.5 1-.4 1.8c-.1.6-.6.9-1.2.9C5.8 11 2.5 7.6 2.4 3.8c0-.6.3-1.1.8-1.2z",
  email: "M2 3.5h9.5v6.6H2zM2.2 3.8l4.6 3.6 4.5-3.6",
  form: "M3 2h7.5v9.5H3zM4.8 4.6h4M4.8 6.8h4M4.8 9h2.2",
  text: "M2.2 3h9.1v6H6.4l-2.2 2V9h-2z",
  document: "M3 2h4.8l2.7 2.7v6.8H3zM7.6 2.2v2.7h2.7",
  photo: "M2 3.2h9.5v7.2H2zM2.4 9.4l2.7-2.8 2 1.9 1.5-1.4 2.6 2.4",
};

export function Glyph({ kind, size = 13 }: { kind: Kind; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 13.5 13.5" className={s.glyph}>
      <path d={PATHS[kind]} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** The same thing drawn small, for a scrap's corner. */
export function Motif({ kind }: { kind: Kind }) {
  return (
    <svg aria-hidden="true" className={s.motif} viewBox="0 0 46 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      {kind === "call" ? (
        <path d="M2 7v2M6 5v6M10 2v12M14 6v4M18 4v8M22 1.5v13M26 5v6M30 3v10M34 6.5v3M38 4v8M42 6v4" />
      ) : kind === "form" ? (
        <path d="M22 4h22M22 12h14M10 2h9v4.6h-9zM10 9.6h9v4.6h-9zM12 4.2l1.8 1.4L17 2.8" />
      ) : kind === "document" ? (
        <path d="M14 3h30M14 8h22M14 13h27" />
      ) : kind === "email" ? (
        <path d="M18 2h26v12H18zM18.6 2.8 31 9l12.4-6.2" />
      ) : kind === "photo" ? (
        <path d="M20 1.5h24v13H20zM21 13l7-7 5 4.4 3.4-3L43.5 13M38 4.6h.1" />
      ) : (
        <path d="M27 8h.1M34 8h.1M41 8h.1" strokeWidth="3" />
      )}
    </svg>
  );
}

/** Text with its evidence marked: [[1|these words]] become highlight 1. */
export function Marked({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[\[\d\|[^\]]+\]\])/).map((p, i) => {
        const m = p.match(/^\[\[(\d)\|([^\]]+)\]\]$/);
        if (!m) return p;
        return (
          <mark key={i} className={s.mark}>
            {m[2]}
            <sup className={s.ref}>{m[1]}</sup>
          </mark>
        );
      })}
    </>
  );
}

export const plain = (t: string) => t.replace(/\[\[\d\|([^\]]+)\]\]/g, "$1");

/** A voicemail's level, drawn from its own words so each call looks its own. */
function levels(seed: string) {
  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const out: number[] = [];
  for (let i = 0; i < 56; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const env = Math.abs(Math.sin(i * 0.31 + (h % 7) * 0.05)) * 0.65 + 0.2;
    out.push(Math.round(Math.max(0.08, Math.min(1, env * (0.55 + ((h >>> 8) % 100) / 180))) * 100) / 100);
  }
  return out;
}
export function Wave({ seed }: { seed: string }) {
  const bars = levels(seed);
  return (
    <svg aria-hidden="true" className={s.wave} viewBox="0 0 224 36" preserveAspectRatio="none">
      {bars.map((b, i) => (
        <rect key={i} x={i * 4 + 1} y={(18 - b * 16).toFixed(1)} width="2" height={(b * 32).toFixed(1)} rx="1" />
      ))}
    </svg>
  );
}

/** One piece of work at reading size. */
export function Sheet({ w, date, time }: { w: Work; date: string; time: string }) {
  return (
    <div className={s.sheet} data-kind={w.kind}>
      <div className={s.sheetHead}>
        <span className={s.sheetKind}>
          <Glyph kind={w.kind} size={15} /> {KIND[w.kind]}
        </span>
        <span className={s.sheetTime}>
          {date.split(",")[0]}, {time}
        </span>
      </div>
      <p className={s.sheetFrom}>{w.from}</p>
      <h3 className={s.sheetTitle}>{w.title}</h3>
      {w.kind === "call" ? <Wave seed={w.id + w.title} /> : null}
      <div className={s.sheetBody}>
        {w.body.map((b, i) =>
          typeof b === "string" ? (
            <p key={i}>
              <Marked text={b} />
            </p>
          ) : (
            <dl key={i}>
              <dt>{b[0]}</dt>
              <dd>
                <Marked text={b[1]} />
              </dd>
            </dl>
          ),
        )}
      </div>
    </div>
  );
}
