"use client";

/* A hex colour text field's draft. It commits only valid colours while the
   visitor types, and keeps the last valid colour in use. When what was typed
   is not a colour (a non-hex character at once, or anything incomplete once
   the visitor leaves the field) it reports `invalid`, so the field can set
   aria-invalid and show a message linked by aria-describedby (WCAG 3.3.1).
   The draft stays visible so it can be corrected; Escape restores the colour
   in use, and a change made elsewhere (a picker, a preset) replaces it. */

import { useState, type KeyboardEvent } from "react";

export function useHexDraft({ value, valid, commit }: { value: string; valid: (text: string) => boolean; commit: (text: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  // The colour in use when the field was left holding an invalid draft.
  const [leftAt, setLeftAt] = useState<string | null>(null);
  // The colour changed elsewhere since then: show that colour, drop the draft.
  const stale = leftAt !== null && leftAt !== value;
  const text = draft !== null && !stale ? draft : value;
  const invalid = !valid(text.trim()) && ((leftAt !== null && !stale) || /[^#0-9a-f\s]/i.test(text));
  const reset = () => {
    setDraft(null);
    setLeftAt(null);
  };
  return {
    text,
    invalid,
    onFocus: () => {
      if (stale) reset();
    },
    onChange: (t: string) => {
      setDraft(t);
      if (valid(t.trim())) {
        commit(t.trim());
        setLeftAt(null);
      }
    },
    onBlur: () => {
      if (draft !== null && !stale && !valid(draft.trim())) setLeftAt(value);
      else reset();
    },
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape" && draft !== null) {
        e.preventDefault();
        reset();
      }
    },
  };
}
