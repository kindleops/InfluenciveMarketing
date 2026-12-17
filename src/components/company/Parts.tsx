import type { CSSProperties, ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { SlackMark } from "@/components/flows/SlackMark";
import type { LogoSlug } from "@/content/logos";
import { LOGOS } from "@/content/logos";
import s from "./parts.module.css";

/*
 * The parts the company pages' scenes are drawn with: a browser window in
 * the material of the homepage's "Watch the work move" (light, real address
 * bar, no decorative dots), a brand mark at its own colour, and the scene's
 * one control. Server-safe: no state here.
 */

export function Mark({ slug, size = 14, mono }: { slug?: LogoSlug | "slack"; size?: number; mono?: string }) {
  if (slug === "slack") return <SlackMark size={size} />;
  if (slug)
    return (
      <span className={s.mark} style={{ color: `#${LOGOS[slug].hex}` }}>
        <BrandLogo slug={slug} size={size} />
      </span>
    );
  return (
    <b className={s.monoMark} style={{ width: Math.max(size + 2, 16), height: Math.max(size + 2, 16), fontSize: Math.max(12, Math.round(size * 0.62)) }}>
      {mono}
    </b>
  );
}

/** A light browser window: back, forward, reload and the address, then the page. */
export function Browser({
  url,
  mark,
  mono,
  dark,
  className,
  style,
  children,
  label,
}: {
  url: ReactNode;
  mark?: LogoSlug | "slack";
  mono?: string;
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  /** Names the window for assistive tech when it is not hidden. */
  label?: string;
}) {
  return (
    <div className={[s.win, className].filter(Boolean).join(" ")} data-dark={dark || undefined} style={style} role={label ? "group" : undefined} aria-label={label}>
      <div className={s.chrome}>
        <span className={s.nav} aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 6 9 12l6 6" />
          </svg>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.45">
            <path d="m9 6 6 6-6 6" />
          </svg>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12a7 7 0 1 1-2.05-4.95M19 5v4h-4" />
          </svg>
        </span>
        <span className={s.url}>
          <Mark slug={mark} mono={mono} size={12} />
          <span className={s.urlText}>{url}</span>
        </span>
      </div>
      <div className={s.page}>{children}</div>
    </div>
  );
}

/** A phone, drawn: the screen and a thin bezel, nothing else. */
export function Phone({ className, children, style }: { className?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className={[s.phone, className].filter(Boolean).join(" ")} style={style}>
      <div className={s.phoneScreen}>{children}</div>
    </div>
  );
}

/** The scene's one control: pause, play or replay. */
export function PlayButton({ playing, ended, onClick, className }: { playing: boolean; ended: boolean; onClick: () => void; className?: string }) {
  return (
    <button type="button" className={[s.play, className].filter(Boolean).join(" ")} onClick={onClick} aria-label={playing ? "Pause" : ended ? "Replay" : "Play"} data-film-control="">
      {playing ? (
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3.5 2.5v7M8.5 2.5v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ) : ended ? (
        <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true">
          <path d="M2.6 6.5a3.9 3.9 0 1 0 1.2-2.8M2.4 1.8v2.3h2.3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3.5 2.2v7.6L9.8 6z" fill="currentColor" />
        </svg>
      )}
    </button>
  );
}

/** A small spinner for work in progress, or a check once it is done. */
export function Tick({ done, fail }: { done: boolean; fail?: boolean }) {
  if (fail)
    return (
      <svg className={s.tick} data-s="fail" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <circle cx="7" cy="7" r="6" fill="currentColor" />
        <path d="M4.8 4.8l4.4 4.4M9.2 4.8l-4.4 4.4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  return done ? (
    <svg className={s.tick} data-s="done" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="6" fill="currentColor" />
      <path d="M4.3 7.2l1.8 1.8 3.6-3.8" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg className={s.tick} data-s="wait" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="22 12" />
    </svg>
  );
}
