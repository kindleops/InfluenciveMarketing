"use client";

import { useEffect, useId, useState } from "react";
import s from "./pro.module.css";

/* The registration prompt (doc 26 §2.3, doc 27 §3): inline, in the flow of
   the page, never a pop-up, never on a timer, never with a countdown or a
   claim about how many are left. It says what an account would hold and
   what it would not do. Marketing consent is a separate, unticked box
   (E13). Dismissing it hides it in this browser (localStorage); nothing is
   sent anywhere. Accounts are not open in this preview, so submitting only
   says so: the form has no endpoint. */

const KEY = "ascervon-labs:register-prompt";

export type RegisterPromptProps = {
  /** Shown in the heading and the optional consent line, e.g. a product name. */
  context: string;
  /** What an account would keep for this visitor, one short line each. */
  holds?: string[];
  /** Distinguishes dismissals per place. */
  id: string;
};

export function RegisterPrompt({ context, holds = ["Your favourites, on every device", "Downloads and their versions in one library", "Licence certificates for anything you buy"], id }: RegisterPromptProps) {
  const [hidden, setHidden] = useState(false);
  const [said, setSaid] = useState("");
  const uid = useId();

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads a per-browser preference after hydration
      if (raw && (JSON.parse(raw) as string[]).includes(id)) setHidden(true);
    } catch {
      /* storage unavailable: show the prompt */
    }
  }, [id]);

  const dismiss = () => {
    setHidden(true);
    try {
      const raw = window.localStorage.getItem(KEY);
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      window.localStorage.setItem(KEY, JSON.stringify([...new Set([...list, id])]));
    } catch {
      /* nothing to keep */
    }
  };

  if (hidden) return null;
  return (
    <aside className={s.prompt} aria-labelledby={`${uid}-h`}>
      <div className={s.promptLead}>
        <p className={s.promptKicker}>Free account · not open yet</p>
        <h2 id={`${uid}-h`} className={s.promptTitle}>
          Keep a library
        </h2>
        <ul className={s.promptHolds}>
          {holds.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <p className={s.promptSmall}>Everything on Labs stays usable without an account: previews, demonstrations, documentation and source.</p>
      </div>
      <form
        className={s.promptForm}
        onSubmit={(e) => {
          e.preventDefault();
          setSaid("Accounts are not open in this preview. Nothing was sent or stored.");
        }}
      >
        <label htmlFor={`${uid}-email`} className={s.fieldLabel}>
          Email
        </label>
        <input id={`${uid}-email`} type="email" name="email" autoComplete="email" className={s.field} required maxLength={254} />
        <label className={s.consent}>
          <input type="checkbox" name="news" />
          <span>
            Also email me when {context} is released. Optional, separate from the account, and easy to withdraw. No email is sent from this preview.
          </span>
        </label>
        <div className={s.promptActs}>
          <button type="submit" className={s.secondary}>
            Create a free account
          </button>
          <button type="button" className={s.textBtn} onClick={dismiss}>
            Not now
          </button>
        </div>
        <p className={s.promptSaid} role="status">
          {said}
        </p>
      </form>
    </aside>
  );
}
