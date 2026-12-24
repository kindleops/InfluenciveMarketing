"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useFilm, type Act } from "../film";
import o from "../optic.module.css";
import s from "./digest.module.css";

/*
 * Sixty-four characters worked out from every byte of a sentence. The digest
 * is real: the browser computes SHA-256 of whatever the field holds, on each
 * keystroke, and nothing leaves the page. The first one is computed on the
 * server, so the wall is complete before any script runs.
 */

const ONCE: readonly Act[] = [{ key: "edit", label: "Change one word", beats: 1, delay: () => 1100 }];

async function sha256(text: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function Digest({ sentence, first, record, children }: { sentence: string; first: string; record: { label: string; hex: string }[]; children: ReactNode }) {
  const film = useFilm("digest", ONCE);
  const ninety = sentence.replace("thirty (30)", "ninety (90)");
  const [mine, setMine] = useState<string | null>(null);
  const text = mine ?? (film.beat > 0 ? ninety : sentence);
  /* What the wall shows, and what it showed before. */
  const [wall, setWall] = useState({ hex: first, was: first });
  const [fast, setFast] = useState(false);

  useEffect(() => {
    let live = true;
    if (!globalThis.crypto?.subtle) return;
    sha256(text).then((hex) => live && setWall((w) => (w.hex === hex ? w : { hex, was: w.hex })));
    return () => {
      live = false;
    };
  }, [text]);

  const write = (to: string, typed: boolean) => {
    film.take();
    setFast(typed);
    setMine(to);
  };
  const changed = Array.from(wall.hex).filter((c, i) => c !== first[i]).length;
  const edits = [
    { label: "Ninety days", to: ninety },
    { label: "No last period", to: sentence.slice(0, -1) },
    { label: "Put it back", to: sentence },
  ];
  return (
    <div {...film.rootProps} aria-labelledby="digest-title" className={o.wrap}>
      <div className={s.head}>{children}</div>
      <label className={s.field}>
        <span className={o.small}>From the sample contract. Change anything in it.</span>
        <span className={s.grow} data-value={text}>
          <textarea value={text} rows={1} spellCheck={false} autoComplete="off" onChange={(e) => write(e.target.value.replace(/\n/g, " "), true)} />
        </span>
      </label>
      <div className={s.bar}>
        <div className={s.edits} role="group" aria-label="Ready-made changes">
          {edits.map((e) => (
            <button key={e.label} type="button" aria-pressed={text === e.to} onClick={() => write(e.to, false)}>
              {e.label}
            </button>
          ))}
        </div>
        <p className={`${o.sub} ${o.num} ${s.count}`} role="status">
          {changed ? `${changed} of 64 characters changed` : "All 64 characters as they were"}
        </p>
      </div>
      <p className="sr-only">SHA-256 of the sentence: {wall.hex}</p>
      <div className={s.room} aria-hidden="true">
        <div className={s.wall} data-fast={fast ? "" : undefined}>
          {Array.from(wall.hex, (c, i) => {
            const was = wall.was[i];
            return (
              <span key={i} data-state={!changed ? undefined : c === first[i] ? "kept" : "changed"} style={{ "--i": i } as CSSProperties}>
                {/* The old character holds its place until its own turn comes. */}
                {was !== c && <s key={was + c}>{was}</s>}
                <b key={c} data-new={was !== c ? "" : undefined}>
                  {c}
                </b>
              </span>
            );
          })}
        </div>
      </div>
      <dl className={s.record}>
        {record.map((r) => (
          <div key={r.label}>
            <dt className={o.small}>{r.label}</dt>
            <dd className={o.code}>{r.hex}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
