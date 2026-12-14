"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   A value printed as code with a copy button beside it. Clipboard first;
   where the clipboard is refused, the value is selected for Ctrl+C or Cmd+C
   and the status line says so. */

import { useRef } from "react";
import { Status, useNote, writeClipboard } from "../../_site/tool-bench/bench-client";
import d from "./directory.module.css";

export function CopyValue({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLElement>(null);
  const [note, show] = useNote();
  return (
    <div className={d.copyValue}>
      <code ref={ref} className={d.copyCode}>
        {value}
      </code>
      <button
        type="button"
        className={d.copyBtn}
        aria-label={`Copy ${label}`}
        onClick={async () => {
          if (await writeClipboard(value)) show(`Copied ${label}: ${value}`);
          else {
            const el = ref.current;
            if (el) {
              const range = document.createRange();
              range.selectNodeContents(el);
              const sel = window.getSelection();
              sel?.removeAllRanges();
              sel?.addRange(range);
            }
            show("Clipboard unavailable here. The value is selected: press Ctrl+C or Cmd+C.", "info");
          }
        }}
      >
        Copy
      </button>
      <Status note={note} className={d.copyStatus} />
    </div>
  );
}
