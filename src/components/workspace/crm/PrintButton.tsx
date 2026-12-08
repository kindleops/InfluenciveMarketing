"use client";

import s from "./crm.module.css";

/** Opens the browser's print dialog; the report's print styles hide the workspace chrome. */
export function PrintButton({ label = "Print or save as PDF" }: { label?: string }) {
  return (
    <button type="button" className={`${s.printBtn} ${s.noPrint}`} onClick={() => window.print()}>
      {label}
    </button>
  );
}
