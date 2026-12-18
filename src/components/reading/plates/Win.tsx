import type { ReactNode } from "react";
import p from "../plate.module.css";

/* A light product window: a title bar (no fake window controls) and a body. */
export function Win({ title, meta, glyph, children, className }: { title: ReactNode; meta?: ReactNode; glyph?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={[p.win, className].filter(Boolean).join(" ")}>
      <div className={p.bar}>
        <span className={p.barTitle}>
          {glyph && (
            <span className={p.glyph} aria-hidden="true">
              {glyph}
            </span>
          )}
          {title}
        </span>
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
