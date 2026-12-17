"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

/*
 * Marks its element data-wait while it is below the fold and data-seen once
 * it scrolls into view, once. The server HTML carries neither, so without
 * script (or with reduced motion) the content shows in its final state.
 */
export function InView({ as: Tag = "div", className, children, style, threshold = 0.25, ...rest }: { as?: ElementType; className?: string; children: ReactNode; style?: CSSProperties; threshold?: number } & Record<`data-${string}`, string | undefined>) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"" | "wait" | "seen">("");
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    const raf = requestAnimationFrame(() => setState("wait"));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        setState("seen");
      },
      { threshold },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [threshold]);
  return (
    <Tag ref={ref} className={className} style={style} data-wait={state === "wait" ? "" : undefined} data-seen={state === "seen" ? "" : undefined} {...rest}>
      {children}
    </Tag>
  );
}
