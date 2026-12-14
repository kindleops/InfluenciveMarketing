import Link from "next/link";
import s from "./shared.module.css";

/* The hero's two ways forward, shared by all three alternatives. The
   secondary hands off to the next section on the page. */
export function Ctas({ secondary = "runs", className }: { secondary?: "runs" | "build"; className?: string }) {
  return (
    <div className={`${s.ctas} ${className ?? ""}`}>
      <Link href="/start" className={s.primary}>
        Start a project
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </Link>
      {secondary === "runs" ? (
        <a href="#runs" className={s.secondary}>
          <span className={s.play} aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <path d="M5.5 3.8v8.4L12.2 8z" />
            </svg>
          </span>
          Watch a run
        </a>
      ) : (
        <a href="#build" className={s.secondary}>
          <span className={s.play} aria-hidden="true">
            <svg viewBox="0 0 16 16">
              <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />
            </svg>
          </span>
          See what we build
        </a>
      )}
    </div>
  );
}
