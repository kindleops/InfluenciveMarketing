"use client";

import s from "./document.module.css";

/**
 * Opens the browser's print dialog. Choosing "Save as PDF" there produces
 * a clean document via the print stylesheet. Labelled for what it does.
 */
export function PrintButton({ label = "Save as PDF", className }: { label?: string; className?: string }) {
  return (
    <button type="button" className={`${s.printBtn} ${className ?? ""}`} onClick={() => window.print()} data-noprint="">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
      </svg>
      {label}
    </button>
  );
}
