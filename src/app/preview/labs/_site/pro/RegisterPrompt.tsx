"use client";

import { useEffect, useId, useState } from "react";
import s from "./pro.module.css";

/* The registration prompt (doc 26 §2.3, doc 27 §3): inline, in the flow of
   the page, never a pop-up, never on a timer, never with a countdown or a
   claim about how many are left. It says what an account would hold. Accounts
   are not open, so there is no form and nothing to submit: the prompt says
   so plainly. Dismissing it hides it in this browser (localStorage); nothing
   is sent anywhere. When accounts open, the form comes back with a separate,
   unticked marketing-consent box (E13). */

const KEY = "ascervon-labs:register-prompt";

export type RegisterPromptProps = {
  /** What an account would keep for this visitor, one short line each. */
  holds?: string[];
  /** Distinguishes dismissals per place. */
  id: string;
};

export function RegisterPrompt({ holds = ["Your favourites, on every device", "Downloads and their versions in one library", "Licence certificates for anything you buy"], id }: RegisterPromptProps) {
  const [hidden, setHidden] = useState(false);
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
        <p className={s.promptKicker}>Accounts · not open yet</p>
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
      <div className={s.promptForm}>
        <p className={s.promptSoon}>Accounts are not open yet.</p>
        <p className={s.promptSmall}>There is nothing to sign up for yet, and nothing is collected here.</p>
        <div className={s.promptActs}>
          <button type="button" className={s.textBtn} onClick={dismiss}>
            Not now
          </button>
        </div>
      </div>
    </aside>
  );
}
