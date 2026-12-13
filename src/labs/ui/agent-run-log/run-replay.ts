"use client";

/*
 * Run replay · Ascervon UI · MIT licence · Copyright (c) 2026 Ascervon
 *
 * A small, deterministic simulator for the agent run log: it replays a
 * scripted run so a log can be designed, demonstrated and tested without a
 * model. No randomness and no network: the same script always produces the
 * same steps in the same order.
 *
 * Script events run in order, each after `wait` ms (divided by the speed):
 *   { step }                     add a step
 *   { tool, ms }                 add a tool step as "running", then after ms
 *                                replace it with the finished step given
 *   { stream: id, text }         add or extend a message, word by word
 *   { approval: step, approved, declined }
 *                                add an approval step and stop until
 *                                respond(id, decision); then run the branch
 */

import { useEffect, useState, useSyncExternalStore } from "react";
import type { ApprovalStep, MessageStep, RunStep, ToolStep } from "./AgentRunLog";

export type ReplayEvent = { wait?: number } & (
  | { step: RunStep }
  | { tool: ToolStep; ms: number }
  | { stream: string; type?: "message" | "answer"; text: string; wordsPerSecond?: number }
  | { approval: ApprovalStep; approved: ReplayEvent[]; declined: ReplayEvent[] }
);

export type ReplayState = { steps: RunStep[]; status: "running" | "waiting" | "done"; waitingFor: string | null };

export class RunReplay {
  private queue: ReplayEvent[] = [];
  private timer = 0;
  private listeners = new Set<() => void>();
  private gate: Extract<ReplayEvent, { approval: ApprovalStep }> | null = null;
  state: ReplayState = { steps: [], status: "running", waitingFor: null };
  speed = 1;

  constructor(private script: ReplayEvent[]) {
    this.queue = [...script];
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  get = () => this.state;

  private set(steps: RunStep[], status: ReplayState["status"] = this.state.status, waitingFor = this.state.waitingFor) {
    this.state = { steps, status, waitingFor };
    this.listeners.forEach((fn) => fn());
  }

  private put(step: RunStep) {
    const i = this.state.steps.findIndex((x) => x.id === step.id);
    const next = [...this.state.steps];
    if (i < 0) next.push(step);
    else next[i] = step;
    this.set(next);
  }

  /** Run the next event. With `instant`, waits and streaming are skipped. */
  private next(instant: boolean): boolean {
    const ev = this.queue.shift();
    if (!ev) {
      this.set(this.state.steps, "done", null);
      return false;
    }
    if ("step" in ev) this.put(ev.step);
    else if ("tool" in ev) {
      if (instant) this.put(ev.tool);
      else {
        this.put({ ...ev.tool, status: "running", result: undefined, error: undefined, durationMs: undefined });
        this.queue.unshift({ wait: ev.ms, step: ev.tool });
      }
    } else if ("stream" in ev) {
      const prev = this.state.steps.find((x) => x.id === ev.stream) as MessageStep | undefined;
      const words = ev.text.match(/\S+\s*/g) ?? [];
      const type = ev.type ?? "message";
      if (instant || words.length < 2) this.put({ id: ev.stream, type, text: (prev?.text ?? "") + ev.text, streaming: false });
      else {
        const gap = 1000 / (ev.wordsPerSecond ?? 14);
        this.put({ id: ev.stream, type, text: (prev?.text ?? "") + words[0], streaming: true });
        this.queue.unshift({ wait: gap, stream: ev.stream, type, text: words.slice(1).join(""), wordsPerSecond: ev.wordsPerSecond });
      }
    } else {
      this.put(ev.approval);
      this.gate = ev;
      this.set(this.state.steps, "waiting", ev.approval.id);
      return false;
    }
    return true;
  }

  private loop = () => {
    window.clearTimeout(this.timer);
    const ev = this.queue[0];
    if (!ev || this.gate) {
      if (!ev && !this.gate) this.set(this.state.steps, "done", null);
      return;
    }
    this.timer = window.setTimeout(() => {
      if (this.next(false)) this.loop();
    }, (ev.wait ?? 0) / this.speed);
  };

  setSpeed(n: number) {
    this.speed = n > 0 ? n : 1;
  }
  play() {
    if (this.state.status === "done" || this.gate) return;
    this.loop();
  }
  stop() {
    window.clearTimeout(this.timer);
  }
  /** Run instantly up to the first approval (or the end). Safe to call before mount. */
  fastForward() {
    while (!this.gate && this.next(true));
  }
  restart() {
    this.stop();
    this.gate = null;
    this.queue = [...this.script];
    this.set([], "running", null);
  }
  respond(id: string, decision: "approved" | "declined") {
    const g = this.gate;
    if (!g || g.approval.id !== id) return;
    this.gate = null;
    this.put({ ...g.approval, status: decision });
    this.queue.unshift(...(decision === "approved" ? g.approved : g.declined));
    this.set(this.state.steps, "running", null);
    this.loop();
  }
}

/**
 * Replays a script. `start: "first-approval"` opens with every step up to the
 * first approval already in place (rendered on the server too), so a demo is
 * populated at load.
 */
export function useRunReplay(script: ReplayEvent[], { speed = 1, start = "beginning" }: { speed?: number; start?: "beginning" | "first-approval" } = {}) {
  const [replay] = useState(() => {
    const r = new RunReplay(script);
    if (start === "first-approval") r.fastForward();
    return r;
  });
  const state = useSyncExternalStore(replay.subscribe, replay.get, replay.get);
  useEffect(() => {
    replay.setSpeed(speed);
  }, [replay, speed]);
  useEffect(() => {
    replay.play();
    return () => replay.stop();
  }, [replay]);
  return {
    ...state,
    respond: (id: string, decision: "approved" | "declined") => replay.respond(id, decision),
    restart: () => {
      replay.restart();
      replay.play();
    },
  };
}
