"use client";

import { useState, type ReactNode } from "react";
import o from "../optic.module.css";
import s from "./confirm.module.css";
import type { Picture } from "./shots";

/*
 * The last step before a signature, in the hand. The top of the phone is the
 * approved capture; the sheet over it is rebuilt from the same screen and
 * works: the button is truly disabled until the statement is ticked. Nothing
 * here is sent anywhere, and pressing the button says so.
 */

export function Confirm({ shot, children }: { shot: Picture; children: ReactNode }) {
  const [sure, setSure] = useState(false);
  const [pressed, setPressed] = useState(false);
  return (
    <div className={`${o.wrap} ${s.stage}`}>
      <div className={s.words}>{children}</div>
      <div className={s.phone}>
        <div className={s.glass}>
          <div className={s.status} aria-hidden="true">
            <span>5:12</span>
            <svg viewBox="0 0 50 12">
              <path d="M0 8h2.6v4H0zM4.2 5.6h2.6V12H4.2zM8.4 3h2.6v9H8.4zM12.6 0h2.6v12h-2.6z" fill="currentColor" />
              <rect x="22.5" y=".5" width="23" height="11" rx="3.4" fill="none" stroke="currentColor" opacity=".5" />
              <rect x="24.5" y="2.5" width="14" height="7" rx="1.8" fill="currentColor" />
              <path d="M47.5 4v4a2.2 2.2 0 0 0 0-4z" fill="currentColor" opacity=".5" />
            </svg>
          </div>
          <div className={s.behind}>
            {/* A plain img: only its top is shown, at the size of the screen it was taken from. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shot.src} alt={shot.alt} width={1170} height={1992} loading="lazy" decoding="async" />
          </div>
          <div className={s.sheet} role="group" aria-labelledby="confirm-step">
            <span className={s.grip} aria-hidden="true" />
            <div className={s.card}>
              <div className={s.top}>
                <h3 id="confirm-step">Confirm</h3>
                <p>This is the last step before your signature is applied.</p>
              </div>
              <p className={s.signature}>
                <span className="sr-only">Signature: </span>Alex Duarte
              </p>
              <div className={s.statement}>
                <p>
                  You are applying your signature to <b>Reseller agreement – Meridian Systems</b>, sent by Alex Rivera of Halden Labs.
                </p>
                <label>
                  <input
                    type="checkbox"
                    checked={sure}
                    onChange={(e) => {
                      setSure(e.target.checked);
                      setPressed(false);
                    }}
                  />
                  <span>I am Alex Duarte, and I am applying my signature to this agreement.</span>
                </label>
              </div>
              <button type="button" className={s.apply} disabled={!sure} aria-describedby="confirm-hint" onClick={() => setPressed(true)}>
                Apply my signature
              </button>
              <p id="confirm-hint" className={s.hint} role="status">
                {!sure ? "Confirm the statement above to continue." : pressed ? "This copy stops here. Nothing was signed and nothing was sent." : ""}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
