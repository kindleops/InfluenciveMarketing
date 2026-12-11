"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

/*
 * Mounted once in the site chrome. Costs almost nothing until someone asks:
 * the panel's code loads on the first open. Anything can open it with
 * openConsultant(), optionally with a first question and the page context.
 */
const Panel = dynamic(() => import("./ConsultantPanel"), { ssr: false });

const EVENT = "consultant:open";
export type OpenDetail = { prompt?: string };

export function openConsultant(detail: OpenDetail = {}) {
  window.dispatchEvent(new CustomEvent<OpenDetail>(EVENT, { detail }));
}

export function ConsultantHost() {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState<string | undefined>();
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      opener.current = document.activeElement as HTMLElement | null;
      setPrompt((e as CustomEvent<OpenDetail>).detail?.prompt);
      setOpen(true);
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);

  if (!open) return null;
  return (
    <Panel
      initialPrompt={prompt}
      onClose={() => {
        setOpen(false);
        setPrompt(undefined);
        requestAnimationFrame(() => opener.current?.focus?.());
      }}
    />
  );
}

/** A button anywhere on the site that opens the consultant. */
export function AskButton({ className, children, prompt, label }: { className?: string; children: React.ReactNode; prompt?: string; label?: string }) {
  return (
    <button type="button" className={className} aria-label={label} aria-haspopup="dialog" onClick={() => openConsultant({ prompt })}>
      {children}
    </button>
  );
}
