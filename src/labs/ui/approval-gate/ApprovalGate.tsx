"use client";

/*
 * Approval gate · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * A confirmation control for consequential actions: an agent step, a
 * payment, a delete. Three deliberate moves: arm, read the consequence,
 * confirm. Then an undo window with a visible countdown before the action
 * becomes final.
 *
 * - Hold to confirm is optional, and never the only way: a short press turns
 *   the button into "Press again to confirm", so two separate presses (mouse,
 *   touch, keyboard or assistive technology) confirm too.
 * - Presses that land within 400 ms of arming, or of the first press, are
 *   ignored, so a double-click cannot skip the reading step.
 * - Status changes are announced through a polite live region; focus moves
 *   only while it is inside the gate, so a closing window never steals focus.
 * - Reduced motion: the hold fill and the draining bar are replaced by text
 *   countdowns that change once a second.
 *
 * Do the irreversible work in onExpire. onConfirm is for optimistic display.
 */

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import s from "./approval-gate.module.css";

export type GateStatus = "idle" | "armed" | "holding" | "again" | "pending" | "done" | "undone";

export type ApprovalGateProps = {
  /** What will happen, as a short imperative: "Send refund". */
  action: string;
  /** The consequence, stated plainly. Shown after arming, before confirming. */
  consequence: ReactNode;
  /** Facts that stay visible in every state (amount, recipient, source). */
  details?: ReactNode;
  /** A line above the title, for example "Agent step · needs a person". */
  kicker?: string;
  armLabel?: string;
  confirmLabel?: string;
  /** "click": one press confirms. "hold": hold the button, or press it twice. */
  mode?: "click" | "hold";
  /** How long a hold takes, in ms. */
  holdMs?: number;
  /** Undo window after confirming, in ms. 0 makes the action final at once. */
  undoMs?: number;
  tone?: "default" | "destructive";
  /** Colour scheme of the built-in palette. "dark" (the default) or "light". Every colour can still be set with the --a-gate-* variables. */
  scheme?: "dark" | "light";
  /** Messages for each outcome. */
  pendingText?: string;
  doneText?: string;
  undoneText?: string;
  onConfirm?: () => void;
  onUndo?: () => void;
  onExpire?: () => void;
  onCancel?: () => void;
  onStatusChange?: (status: GateStatus) => void;
  /** Change this value to return the gate to its first state. */
  resetKey?: string | number;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  disabled?: boolean;
  /** Render the reduced-motion state regardless of the visitor's setting (for previews). */
  forceReducedMotion?: boolean;
  className?: string;
};

const GUARD_MS = 400;
/** Read the clock in event handlers and timers only. */
const now = () => performance.now();
const TAP_MS = 250;
const secs = (ms: number) => Math.max(0, Math.ceil(ms / 1000));
const fmt = (ms: number) => (ms % 1000 === 0 ? `${ms / 1000} s` : `${(ms / 1000).toFixed(1)} s`);

export function ApprovalGate({
  action,
  consequence,
  details,
  kicker,
  armLabel,
  confirmLabel,
  mode = "click",
  holdMs = 1200,
  undoMs = 8000,
  tone = "default",
  scheme = "dark",
  pendingText,
  doneText,
  undoneText,
  onConfirm,
  onUndo,
  onExpire,
  onCancel,
  onStatusChange,
  resetKey,
  headingLevel = 3,
  disabled = false,
  forceReducedMotion = false,
  className,
}: ApprovalGateProps) {
  const reduced = usePrefersReducedMotion() || forceReducedMotion;
  const [status, setStatusRaw] = useState<GateStatus>("idle");
  const [say, setSay] = useState("");
  const [left, setLeft] = useState(undoMs);
  const [holdLeft, setHoldLeft] = useState(holdMs);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const armBtn = useRef<HTMLButtonElement>(null);
  const confirmBtn = useRef<HTMLButtonElement>(null);
  const consRef = useRef<HTMLDivElement>(null);
  const undoBtn = useRef<HTMLButtonElement>(null);
  const resultRef = useRef<HTMLParagraphElement>(null);
  const t = useRef({ armedAt: 0, firstPress: 0, holdStart: 0, holdTimer: 0, holdRaf: 0, deadline: 0, undoTimer: 0, tick: 0, warned: false });
  const cb = useRef({ onConfirm, onUndo, onExpire, onCancel, onStatusChange });
  const statusNow = useRef<GateStatus>("idle");
  /** The key that confirmed a hold; Undo ignores activation until it is released. */
  const keyLock = useRef<string | null>(null);
  useEffect(() => {
    cb.current = { onConfirm, onUndo, onExpire, onCancel, onStatusChange };
  });

  const setStatus = useCallback((next: GateStatus) => {
    statusNow.current = next;
    setStatusRaw(next);
    cb.current.onStatusChange?.(next);
  }, []);

  /** Announce, re-setting the text so a repeated message is spoken again. */
  const announce = useCallback((text: string) => {
    setSay("");
    window.setTimeout(() => setSay(text), 40);
  }, []);

  /** Move focus after the next commit, only if the visitor is working inside the gate. */
  const pendingFocus = useRef<(() => HTMLElement | null) | null>(null);
  const focusIfInside = (el: () => HTMLElement | null) => {
    const inside = root.current?.contains(document.activeElement) || document.activeElement === document.body;
    pendingFocus.current = inside ? el : null;
  };
  useEffect(() => {
    const el = pendingFocus.current?.();
    pendingFocus.current = null;
    el?.focus({ preventScroll: true });
  }, [status]);

  const clearTimers = useCallback(() => {
    const x = t.current;
    window.clearTimeout(x.holdTimer);
    cancelAnimationFrame(x.holdRaf);
    window.clearTimeout(x.undoTimer);
    window.clearInterval(x.tick);
  }, []);

  // A confirmed action stays confirmed: if the gate goes away (unmount or a
  // reset) during the undo window, the action is finalised, not lost.
  const settlePending = useCallback(() => {
    if (statusNow.current === "pending") {
      statusNow.current = "done";
      cb.current.onExpire?.();
    }
  }, []);
  useEffect(
    () => () => {
      clearTimers();
      settlePending();
    },
    [clearTimers, settlePending],
  );

  // Return to the first state when the host asks.
  const firstReset = useRef(true);
  useEffect(() => {
    if (firstReset.current) {
      firstReset.current = false;
      return;
    }
    clearTimers();
    settlePending();
    statusNow.current = "idle";
    setStatusRaw("idle");
    setSay("");
  }, [resetKey, clearTimers, settlePending]);

  const finish = useCallback(() => {
    clearTimers();
    setStatus("done");
    announce(doneText ?? `${action}: done. This can no longer be undone.`);
    cb.current.onExpire?.();
    focusIfInside(() => resultRef.current);
  }, [action, doneText, announce, clearTimers, setStatus]);

  const confirm = () => {
    clearTimers();
    cb.current.onConfirm?.();
    if (undoMs <= 0) {
      finish();
      return;
    }
    const x = t.current;
    x.deadline = now() + undoMs;
    x.warned = false;
    setLeft(undoMs);
    setStatus("pending");
    announce(`${pendingText ?? `${action}: confirmed.`} You can undo it for ${secs(undoMs)} seconds.`);
    x.undoTimer = window.setTimeout(finish, undoMs);
    x.tick = window.setInterval(() => {
      const ms = x.deadline - now();
      setLeft(ms);
      if (!x.warned && ms <= 3000 && undoMs > 5000) {
        x.warned = true;
        announce("3 seconds left to undo.");
      }
    }, 250);
    focusIfInside(() => undoBtn.current);
  };

  const arm = () => {
    if (disabled) return;
    t.current.armedAt = now();
    setStatus("armed");
    focusIfInside(() => consRef.current);
  };

  const cancel = () => {
    clearTimers();
    setStatus("idle");
    announce(`Cancelled. ${action} was not done.`);
    cb.current.onCancel?.();
    focusIfInside(() => armBtn.current);
  };

  const undo = () => {
    clearTimers();
    setStatus("undone");
    announce(undoneText ?? `Undone. ${action} was reversed before it became final.`);
    cb.current.onUndo?.();
    focusIfInside(() => resultRef.current);
  };

  const tooSoon = (since: number) => now() - since < GUARD_MS;

  /* ---- confirm button: click mode, or hold mode with a two-press alternative ---- */

  const press = () => {
    // A discrete press: a click, a tap, Enter, Space, or an assistive technology action.
    if (tooSoon(t.current.armedAt)) return;
    if (mode === "click") return confirm();
    if (status === "again") {
      if (tooSoon(t.current.firstPress)) return;
      return confirm();
    }
    t.current.firstPress = now();
    setStatus("again");
    announce("Press again to confirm, or hold.");
  };

  const startHold = () => {
    if (tooSoon(t.current.armedAt)) return;
    const x = t.current;
    x.holdStart = now();
    setHoldLeft(holdMs);
    setStatus("holding");
    const btn = confirmBtn.current;
    const frame = () => {
      const k = Math.min(1, (now() - x.holdStart) / holdMs);
      btn?.style.setProperty("--hold", k.toFixed(3));
      setHoldLeft(Math.ceil((holdMs - (now() - x.holdStart)) / 100) * 100);
      if (k < 1) x.holdRaf = requestAnimationFrame(frame);
    };
    x.holdRaf = requestAnimationFrame(frame);
    x.holdTimer = window.setTimeout(() => {
      cancelAnimationFrame(x.holdRaf);
      x.holdStart = 0;
      confirm();
    }, holdMs);
  };

  const endHold = () => {
    const x = t.current;
    if (!x.holdStart) return;
    const held = now() - x.holdStart;
    x.holdStart = 0;
    window.clearTimeout(x.holdTimer);
    cancelAnimationFrame(x.holdRaf);
    confirmBtn.current?.style.setProperty("--hold", "0");
    if (held < TAP_MS) {
      // A tap: count it as the first (or second) of two presses.
      setStatus(statusBeforeHold.current);
      pressFromHold();
    } else {
      setStatus(statusBeforeHold.current);
      announce(`Released early. Hold for ${fmt(holdMs)}, or press twice.`);
    }
  };

  const statusBeforeHold = useRef<GateStatus>("armed");
  const pressFromHold = () => {
    if (statusBeforeHold.current === "again") {
      if (tooSoon(t.current.firstPress)) return;
      confirm();
      return;
    }
    t.current.firstPress = now();
    setStatus("again");
    announce("Press again to confirm, or hold.");
  };

  const holdHandlers =
    mode === "hold"
      ? {
          onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
            if (e.button !== 0 || status === "holding") return;
            e.currentTarget.setPointerCapture(e.pointerId);
            statusBeforeHold.current = status === "again" ? "again" : "armed";
            startHold();
          },
          onPointerUp: endHold,
          onPointerCancel: endHold,
          onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
            if (e.key !== " " && e.key !== "Enter") return;
            e.preventDefault();
            if (e.repeat || status === "holding") return;
            statusBeforeHold.current = status === "again" ? "again" : "armed";
            // Focus moves to Undo while this key may still be down: lock Undo
            // until the key is released, so auto-repeat or keyup cannot undo.
            const key = e.key;
            keyLock.current = key;
            const release = (ev: globalThis.KeyboardEvent) => {
              if (ev.key !== key) return;
              window.removeEventListener("keyup", release, true);
              window.setTimeout(() => (keyLock.current = null), 0);
            };
            window.addEventListener("keyup", release, true);
            startHold();
          },
          onKeyUp: (e: KeyboardEvent<HTMLButtonElement>) => {
            if (e.key !== " " && e.key !== "Enter") return;
            e.preventDefault();
            endHold();
          },
          // Pointer and keyboard are handled above; detail 0 is an assistive technology or programmatic click.
          onClick: (e: MouseEvent<HTMLButtonElement>) => {
            if (e.detail === 0) press();
          },
          onContextMenu: (e: MouseEvent) => e.preventDefault(),
        }
      : { onClick: press };

  const onRootKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && (status === "armed" || status === "again")) {
      e.preventDefault();
      cancel();
    }
  };

  const H = `h${headingLevel}` as "h3";
  const stateText: Record<GateStatus, string> = {
    idle: "Waiting for a person",
    armed: "Armed · read before confirming",
    holding: "Holding",
    again: "Press again to confirm",
    pending: `Undo window · ${secs(left)} s`,
    done: "Done · final",
    undone: "Undone",
  };
  const confirmText = confirmLabel ?? `Confirm: ${action}`;
  const armed = status === "armed" || status === "holding" || status === "again";

  return (
    <div
      ref={root}
      className={[s.root, className].filter(Boolean).join(" ")}
      role="group"
      aria-labelledby={`${id}-t`}
      data-state={status}
      data-tone={tone}
      data-scheme={scheme}
      data-reduced={reduced ? "" : undefined}
      onKeyDown={onRootKey}
      style={{ "--undo": `${undoMs}ms` } as CSSProperties}
    >
      <div className={s.head}>
        {kicker ? <p className={s.kicker}>{kicker}</p> : null}
        <p className={s.state}>{stateText[status]}</p>
      </div>
      <H id={`${id}-t`} className={s.title}>
        {action}
      </H>
      {details ? <div className={s.details}>{details}</div> : null}

      {status === "idle" ? (
        <div className={s.actions}>
          <button ref={armBtn} type="button" className={s.arm} onClick={arm} disabled={disabled}>
            {armLabel ?? `Review: ${action}`}
          </button>
        </div>
      ) : null}

      {armed ? (
        <>
          <div ref={consRef} className={s.consequence} role="group" aria-labelledby={`${id}-c`} tabIndex={-1}>
            <p id={`${id}-c`} className={s.consLabel}>
              What happens if you confirm
            </p>
            <div className={s.consText}>{consequence}</div>
          </div>
          <div className={s.actions}>
            <button
              ref={confirmBtn}
              type="button"
              className={s.confirm}
              aria-describedby={mode === "hold" ? `${id}-h` : undefined}
              data-mode={mode}
              {...holdHandlers}
            >
              {mode === "hold" && !reduced ? <span className={s.fill} aria-hidden="true" /> : null}
              <span className={s.confirmText}>
                {status === "again" ? "Press again to confirm" : status === "holding" ? (reduced ? `Keep holding · ${fmt(Math.max(0, holdLeft))}` : "Keep holding") : confirmText}
              </span>
            </button>
            <button type="button" className={s.cancel} onClick={cancel}>
              Cancel
            </button>
          </div>
          {mode === "hold" ? (
            <p id={`${id}-h`} className={s.help}>
              Hold for {fmt(holdMs)}, or press twice. Escape cancels.
            </p>
          ) : (
            <p className={s.help}>Escape cancels.</p>
          )}
        </>
      ) : null}

      {status === "pending" ? (
        <div className={s.pending}>
          <p className={s.result}>{pendingText ?? `${action}: confirmed.`}</p>
          <div className={s.countdown}>
            {!reduced ? (
              <span className={s.track} aria-hidden="true">
                <span className={s.drain} />
              </span>
            ) : null}
            <p className={s.count}>
              Final in <b>{secs(left)} s</b>
            </p>
            <button
              ref={undoBtn}
              type="button"
              className={s.undo}
              onClick={(e) => {
                if (keyLock.current) {
                  e.preventDefault();
                  return;
                }
                undo();
              }}
              onKeyDown={(e) => {
                if (keyLock.current && (e.key === "Enter" || e.key === " ")) e.preventDefault();
              }}
            >
              Undo
            </button>
          </div>
        </div>
      ) : null}

      {status === "done" || status === "undone" ? (
        <div className={s.outcome}>
          <p ref={resultRef} className={s.result} tabIndex={-1}>
            {status === "done" ? (doneText ?? `${action}: done. This can no longer be undone.`) : (undoneText ?? `Undone. ${action} was reversed before it became final.`)}
          </p>
          {status === "undone" ? (
            <button
              type="button"
              className={s.cancel}
              onClick={() => {
                focusIfInside(() => armBtn.current);
                setStatus("idle");
              }}
            >
              Review again
            </button>
          ) : null}
        </div>
      ) : null}

      <p className={s.sr} role="status" aria-live="polite" aria-atomic="true">
        {say}
      </p>
    </div>
  );
}
