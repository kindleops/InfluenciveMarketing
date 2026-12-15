"use client";

import { useState } from "react";
import s from "./pro.module.css";

/* A real button for an action the preview cannot perform (a download, a
   certificate PDF). Pressing it says so, beside it; nothing is requested. */

export function NotConnected({ label, what }: { label: string; what: string }) {
  const [said, setSaid] = useState(false);
  return (
    <span className={s.nc}>
      <button type="button" className={s.ncBtn} onClick={() => setSaid(true)} aria-label={`${label}: ${what}`}>
        {label}
      </button>
      <span role="status" className={s.ncSaid}>
        {said ? "Not connected in this preview." : ""}
      </span>
    </span>
  );
}
