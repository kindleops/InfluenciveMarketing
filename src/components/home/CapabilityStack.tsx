"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { Photograph } from "@/components/optic/pillar/Plate";
import type { Plate } from "@/components/optic/pillar/plates";
import o from "@/components/optic/optic.module.css";
import { capabilityLayers } from "@/content/capabilities";
import styles from "./CapabilityStack.module.css";

/**
 * The six questions, one open at a time: the picture that stands for it, what
 * each kind of work is, and what you hold at the end. Beside the list on a
 * desktop; on a phone the list itself opens in place.
 */
export function CapabilityStack({ pictures }: { pictures: Record<string, Plate | undefined> }) {
  const [active, setActive] = useState(0);
  const uid = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = capabilityLayers.length - 1;
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = i === last ? 0 : i + 1;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = i === 0 ? last : i - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = last;
    if (next >= 0) {
      e.preventDefault();
      setActive(next);
      tabs.current[next]?.focus();
    }
  };

  /* On a phone the open question above closes as this one opens: the page follows, so the one that was touched stays under the finger. */
  const choose = (i: number) => {
    const tab = tabs.current[i];
    const before = tab?.getBoundingClientRect().top ?? 0;
    flushSync(() => setActive(i));
    const moved = (tab?.getBoundingClientRect().top ?? 0) - before;
    if (moved) window.scrollBy({ top: moved, behavior: "instant" });
  };

  const layer = capabilityLayers[active];

  return (
    <div className={styles.stack}>
      <div className={styles.list} role="group" aria-label="Capability layers">
        {capabilityLayers.map((l, i) => {
          const selected = i === active;
          const picture = pictures[l.id];
          return (
            <div key={l.id} className={styles.row} data-active={selected || undefined}>
              <button
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                id={`${uid}-tab-${i}`}
                aria-pressed={selected}
                aria-controls={`${uid}-panel`}
                className={styles.tab}
                onClick={() => choose(i)}
                onKeyDown={(e) => onKey(e, i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setActive(i);
                }}
              >
                <span className={styles.question}>{l.question}</span>{" "}
                <span className={styles.name}>{l.layer}</span>
              </button>

              {/* Mobile: detail expands inline under the active row. Without
                  scripting every row stands open, at every width. */}
              <div className={styles.inline}>
                <div className={styles.inlineInner}>
                  {picture && selected && <Photograph plate={picture} tall="(max-width: 62.4375em)" className={styles.inlinePicture} />}
                  <p className={o.lede}>{l.summary}</p>
                  {l.capabilities.map((c) => (
                    <div key={c.name} className={styles.inlineCap}>
                      <p className={o.sub}>{c.name}</p>
                      <p className={o.body}>{c.line}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.panel} role="region" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${active}`}>
        <div className={styles.field}>
          {capabilityLayers.map((l, i) => {
            const picture = pictures[l.id];
            return (
              <div key={l.id} data-on={i === active || undefined} data-layer={l.id} aria-hidden={i === active ? undefined : true}>
                {picture && <Photograph plate={picture} />}
              </div>
            );
          })}
        </div>
        <div className={styles.panelBody} key={layer.id}>
          <h3 className={o.title}>{layer.summary.replace(/\.$/, "")}</h3>
          <div className={styles.caps}>
            {layer.capabilities.map((c) => (
              <div key={c.name}>
                <p className={o.sub}>{c.name}</p>
                <p className={o.body}>{c.line}</p>
              </div>
            ))}
          </div>
          <p className={`${o.body} ${styles.output}`}>You get {layer.output.replace(/^[A-Z](?=[a-z])/, (m) => m.toLowerCase())}</p>
        </div>
      </div>
    </div>
  );
}
