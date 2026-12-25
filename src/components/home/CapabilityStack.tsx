"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { capabilityLayers } from "@/content/capabilities";
import styles from "./CapabilityStack.module.css";

/**
 * The six groups of work, one open at a time: the question it answers, what
 * each kind of work is, and what you hold at the end. Beside the list on a
 * desktop; on a phone the list itself opens in place.
 */
export function CapabilityStack() {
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

  const layer = capabilityLayers[active];

  return (
    <div className={styles.stack} style={{ "--active": active, "--count": capabilityLayers.length } as CSSProperties}>
      <div className={styles.list} role="group" aria-label="Capability layers" data-stagger="">
        {capabilityLayers.map((l, i) => {
          const selected = i === active;
          return (
            <div key={l.id} className={styles.row} data-active={selected || undefined} data-passed={i < active || undefined}>
              <button
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`${uid}-tab-${i}`}
                aria-pressed={selected}
                aria-controls={`${uid}-panel`}
                className={styles.tab}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setActive(i);
                }}
              >
                <span className={styles.node} aria-hidden="true" />
                <span className={styles.name}>{l.layer}</span>
                <span className={styles.question}>{l.question}</span>
                <span className={styles.count}>
                  {l.capabilities.map((c) => c.name).join(", ")}
                </span>
              </button>

              {/* Mobile: detail expands inline under the active row. Without
                  scripting every row stands open, at every width. */}
              <div className={styles.inline}>
                <div className={styles.inlineInner}>
                  <p className={styles.inlineSummary}>{l.summary}</p>
                  {l.capabilities.map((c) => (
                    <div key={c.name} className={styles.inlineCap}>
                      <p className={styles.capName}>{c.name}</p>
                      <p className={styles.capLine}>{c.line}</p>
                      <p className={styles.scope}>{c.scope.join(", ")}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        className={`glass ${styles.panel}`}
        data-level="3"
        data-pointer-light=""
        role="region"
        id={`${uid}-panel`}
        aria-labelledby={`${uid}-tab-${active}`}
        data-reveal="scale"
      >
        <div className={styles.panelBody} key={layer.id}>
          <h3 className={styles.panelTitle}>{layer.layer}</h3>
          <p className={styles.panelSummary}>{layer.summary}</p>

          <div className={styles.caps}>
            {layer.capabilities.map((c, i) => (
              <div key={c.name} className={styles.cap} style={{ "--i": i } as CSSProperties}>
                <p className={styles.capName}>{c.name}</p>
                <p className={styles.capLine}>{c.line}</p>
              </div>
            ))}
          </div>

          <p className={styles.output}>
            <span>You get</span> {layer.output.replace(/^[A-Z](?=[a-z])/, (m) => m.toLowerCase())}
          </p>
        </div>
      </div>
    </div>
  );
}
