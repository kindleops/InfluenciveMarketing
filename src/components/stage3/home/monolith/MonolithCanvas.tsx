"use client";

import { useEffect, useRef, useState } from "react";
import { chapterOf, stage, type StageState } from "./store";
import s from "./monolith.module.css";

/* The poster renders first (server HTML, no JS needed). The WebGL scene is a
   dynamic import that starts only on capable devices without reduced motion
   or save-data; it fades in over the poster once its first frame is drawn,
   pauses off screen and in hidden tabs, and caps the pixel ratio.
   It renders on demand: every frame while a transition runs, about 30 fps
   for the idle motion, and not at all once settled with motion paused. Scroll
   (stage changes), the pointer, resizes and unpausing wake it. A lost context
   stops it for good and the poster comes back. */

const IDLE_MS = 1000 / 30 - 2;

const POSTERS = {
  build: { wide: "/stage3/home/monolith-build-wide.webp", tall: "/stage3/home/monolith-build-tall.webp" },
  automate: { wide: "/stage3/home/monolith-automate-wide.webp", tall: "/stage3/home/monolith-automate-tall.webp" },
  grow: { wide: "/stage3/home/monolith-grow-wide.webp", tall: "/stage3/home/monolith-grow-tall.webp" },
} as const;

type Chapter = keyof typeof POSTERS;

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    // Release the probe's context now rather than waiting for GC.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function MonolithCanvas({ label }: { label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"poster" | "webgl">("poster");
  const [chapter, setChapter] = useState<Chapter>("build");

  // Poster mode follows the story chapter by chapter (reduced motion, no WebGL).
  useEffect(() => stage.subscribe((st) => setChapter(chapterOf(st))), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (reduce.matches || nav.connection?.saveData || !webglAvailable()) return;

    let disposed = false;
    let raf = 0;
    let visible = true;
    let onScreen = true;
    let busy = true; // a transition is running: draw every frame
    let lastDraw = 0;
    let handle: import("./scene").Monolith | null = null;
    const pointer = { x: 0, y: 0 };
    const mobileQ = window.matchMedia("(max-width: 820px)");
    let unsubscribe = () => {};

    const draw = (now: number) => {
      if (!handle) return;
      lastDraw = now;
      busy = handle.frame(now, stage.get(), pointer, { mobile: mobileQ.matches });
    };
    const loop = (now: number) => {
      raf = 0;
      if (!handle || !visible || !onScreen) return;
      if (!busy) {
        // Settled: stop while paused; otherwise only the idle motion is left, at about 30 fps.
        if (stage.get().paused) return;
        if (now - lastDraw < IDLE_MS) {
          raf = requestAnimationFrame(loop);
          return;
        }
      }
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && handle && visible && onScreen) raf = requestAnimationFrame(loop);
    };
    // Something changed (scroll, pointer, size, pause): draw until it settles.
    const wake = () => {
      busy = true;
      kick();
    };

    const resize = () => {
      if (!handle) return;
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, mobileQ.matches ? 1.5 : 1.75);
      handle.resize(r.width, r.height, dpr);
      wake(); // resizing clears the drawing buffer
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      wake();
    };
    const onVis = () => {
      visible = document.visibilityState === "visible";
      wake();
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });
    const ro = new ResizeObserver(resize);

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      ro.disconnect();
      unsubscribe();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
      try {
        handle?.dispose();
      } catch {
        /* the context is already gone */
      }
      handle = null;
    };
    // A lost context stops rendering for good; the poster (which follows the chapters) takes over.
    const onLost = () => {
      stop();
      setMode("poster");
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    import("./scene")
      .then(({ createMonolith }) => {
        if (disposed) return;
        try {
          handle = createMonolith(canvas, { antialias: (window.devicePixelRatio || 1) < 1.5 });
        } catch {
          return; // no usable context: the poster stays
        }
        setMode("webgl");
        resize();
        // Draw one frame, then reveal the canvas over the poster.
        draw(performance.now());
        requestAnimationFrame(() => !disposed && handle && setReady(true));
        io.observe(wrap);
        ro.observe(wrap);
        unsubscribe = stage.subscribe(wake);
        window.addEventListener("pointermove", onPointer, { passive: true });
        document.addEventListener("visibilitychange", onVis);
        kick();
        if (new URLSearchParams(window.location.search).has("capture")) {
          (window as unknown as { __s3home: unknown }).__s3home = {
            set: (p: Partial<StageState>) => stage.set(p),
            snap: () => handle?.snap(stage.get()),
            capture: () => handle?.capture(),
          };
        }
      })
      .catch(() => {
        /* the poster stays */
      });

    return () => {
      disposed = true;
      stop();
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, []);

  return (
    <div ref={wrapRef} className={s.wrap} data-mode={mode} data-ready={ready || undefined}>
      {(Object.keys(POSTERS) as Chapter[]).map((k) => (
        <picture key={k} className={s.poster} data-on={(mode === "poster" ? chapter === k : k === "build") || undefined}>
          <source media="(max-aspect-ratio: 9/10)" srcSet={POSTERS[k].tall} />
          <img src={POSTERS[k].wide} alt="" decoding="async" fetchPriority={k === "build" ? "high" : "low"} loading={k === "build" ? "eager" : "lazy"} />
        </picture>
      ))}
      <canvas ref={canvasRef} className={s.canvas} role="img" aria-label={label} />
    </div>
  );
}
