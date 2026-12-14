"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CAMERA, NODES, chipLabelPoint, labelBelow, labelPoint, project, shelf, type Mode } from "./layout";
import type { SceneHandle, SceneState } from "./scene";
import { gpuWorthTrying } from "../gpu";
import s from "./workforce.module.css";

export type StageLabel = { id: string; name: string; sub: string; tone: string; pressed?: boolean; agent?: boolean };
export type StageTool = { tool: string; tone: string; reserved: boolean };

const mq = "(max-width: 1180px)";

/**
 * Server-safe label coordinates for both compositions, as CSS variables. The
 * camera keeps a fixed vertical field of view and is anchored to the right
 * edge (wide) or the centre (tall), so a label's offset from that anchor,
 * measured in stage heights, never changes with the stage's width.
 */
function coords(id: string, tools: string[]): CSSProperties {
  const out: Record<string, string> = {};
  (["wide", "tall"] as Mode[]).forEach((m) => {
    let p;
    if (id.startsWith("tool:")) {
      const q = shelf(m, tools)[id.slice(5)];
      if (q) p = project(m, chipLabelPoint(q));
    } else if (NODES[m][id]) p = project(m, labelPoint(NODES[m][id], m));
    if (p) {
      const A = CAMERA[m].aspect;
      if (m === "wide") out["--wr"] = ((100 - p.x) * A).toFixed(2);
      else out["--tc"] = ((p.x - 50) * A).toFixed(2);
      out[`--${m[0]}y`] = `${p.y.toFixed(2)}%`;
    }
  });
  return out as CSSProperties;
}

export function Stage({
  scene,
  labels,
  tools,
  objective,
  reduced,
  onPick,
  children,
}: {
  scene: SceneState;
  labels: StageLabel[];
  tools: StageTool[];
  objective: string;
  reduced: boolean;
  onPick: (id: string) => void;
  children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<SceneHandle | null>(null);
  const labelEls = useRef<Record<string, HTMLElement | null>>({});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const latest = useRef(scene);
  useEffect(() => {
    latest.current = scene;
  }, [scene]);
  const toolNames = tools.map((t) => t.tool);
  const reserved = tools.find((t) => t.reserved)?.tool ?? "";
  const toolKey = toolNames.join(",");
  const toolNamesRef = useRef(toolNames);
  const reservedRef = useRef(reserved);

  // Load three.js only on the client, only when the stage is near the screen.
  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let disposed = false;
    let shown = false;
    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;
    // Reduced motion, Save-Data and low-end devices keep the designed poster:
    // the scene is never loaded or compiled for them. The labels and panels
    // carry every state either way.
    if (reduced || !gpuWorthTrying()) return;
    const media = matchMedia(mq);
    let visible = true;
    let onScreen = true;
    const sync = () => handle.current?.setActive(visible && onScreen);
    const onVis = () => {
      visible = !document.hidden;
      sync();
    };
    const start = async () => {
      try {
        const { createScene } = await import("./scene");
        if (disposed) return;
        const h = createScene(cv, {
          mode: media.matches ? "tall" : "wide",
          tools: toolNames,
          reserved,
          reduced,
          labels: () => labelEls.current,
          // Reveal the canvas only once a real frame has been drawn.
          onFrame: () => {
            if (!shown) {
              shown = true;
              setReady(true);
            }
          },
        });
        if (!h) {
          setFailed(true);
          return;
        }
        handle.current = h;
        // Created inside the pre-load margin: start paused unless the stage is actually on screen.
        sync();
        h.update(latest.current);
        ro = new ResizeObserver(() => h.resize());
        ro.observe(el);
      } catch {
        setFailed(true);
      }
    };
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          near.disconnect();
          start();
        }
      },
      { rootMargin: "300px" },
    );
    near.observe(el);
    io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", onVis);
    const onMode = () => handle.current?.setLayout(media.matches ? "tall" : "wide", toolNamesRef.current, reservedRef.current);
    media.addEventListener("change", onMode);
    // A lost context cannot draw again: fall back to the still and free the scene.
    const onLost = () => {
      setFailed(true);
      ro?.disconnect();
      handle.current?.dispose();
      handle.current = null;
    };
    cv.addEventListener("webglcontextlost", onLost);
    return () => {
      disposed = true;
      near.disconnect();
      io?.disconnect();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      media.removeEventListener("change", onMode);
      cv.removeEventListener("webglcontextlost", onLost);
      handle.current?.dispose();
      handle.current = null;
    };
    // The scene is created once; later changes go through update/setLayout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    toolNamesRef.current = toolNames;
    reservedRef.current = reserved;
    handle.current?.setLayout(matchMedia(mq).matches ? "tall" : "wide", toolNames, reserved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toolKey]);

  useEffect(() => {
    handle.current?.update(scene);
  }, [scene]);

  return (
    <div className={s.stage} data-ready={ready && !failed ? "" : undefined} data-objective={objective}>
      <div className={s.view} ref={box}>
      <div className={s.posterBox}>
        <picture className={s.poster}>
          <source media={mq} srcSet="/stage3/ai-agents/poster-tall.webp" />
          <img src="/stage3/ai-agents/poster-wide.webp" alt="" decoding="async" fetchPriority="high" />
        </picture>
      </div>
      <canvas
        ref={canvas}
        className={s.canvas}
        role="img"
        aria-label="Simulated agent workforce: glass agents on a dark floor, with light travelling between them as work is delegated, tool calls crossing a policy membrane, a verifier lens and a human approval aperture. The same state is listed in the panels below."
      />
      <div className={s.labels}>
        {labels.map((l) =>
          l.agent ? (
            <button
              key={l.id}
              type="button"
              className={s.tag}
              data-tone={l.tone}
              data-node={l.id}
              data-below={NODES.wide[l.id] && labelBelow("wide", NODES.wide[l.id]) ? "" : undefined}
              aria-pressed={!!l.pressed}
              ref={(el) => {
                labelEls.current[l.id] = el;
              }}
              style={coords(l.id, toolNames)}
              onClick={() => onPick(l.id)}
              aria-label={`${l.name}: ${l.sub}. Show only its work in the transcript.`}
            >
              <b>{l.name}</b>
              <span>{l.sub}</span>
            </button>
          ) : (
            <span
              key={l.id}
              className={s.tag}
              data-tone={l.tone}
              data-node={l.id}
              data-below={NODES.wide[l.id] && labelBelow("wide", NODES.wide[l.id]) ? "" : undefined}
              data-static=""
              ref={(el) => {
                labelEls.current[l.id] = el;
              }}
              style={coords(l.id, toolNames)}
            >
              <b>{l.name}</b>
              <span>{l.sub}</span>
            </span>
          ),
        )}
        {tools.map((t) => (
          <span
            key={t.tool}
            className={s.chip}
            data-tone={t.tone}
            data-reserved={t.reserved ? "" : undefined}
            ref={(el) => {
              labelEls.current[`tool:${t.tool}`] = el;
            }}
            style={coords(`tool:${t.tool}`, toolNames)}
          >
            <code>{t.tool}</code>
            {t.reserved && <em>person only</em>}
          </span>
        ))}
      </div>
      </div>
      {children}
      {failed && <p className={s.noGl}>Showing a still of the floor: this device’s graphics can’t draw the live floor smoothly, so it stays still. Every state is live in the labels and panels.</p>}
    </div>
  );
}

export const WIDE_ASPECT = CAMERA.wide.aspect;
