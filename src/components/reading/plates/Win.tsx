import type { ReactNode } from "react";
import p from "../plate.module.css";

/* What is drawn, by name, and the drawing under it. */
export function Win({ title, meta, children, className }: { title: ReactNode; meta?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <div className={p.bar}>
        <span className={p.barTitle}>{title}</span>
        {meta && <span className={p.barMeta}>{meta}</span>}
      </div>
      {children}
    </div>
  );
}

export function Tag({ tone, children, className }: { tone?: "ok" | "bad" | "warn" | "info" | "ink"; children: ReactNode; className?: string }) {
  return (
    <span className={[p.tag, className].filter(Boolean).join(" ")} data-tone={tone}>
      {children}
    </span>
  );
}
