/*
 * One clock for the whole page. The engine owns the simulated time `t` of the
 * current run and every panel reads from it: React components subscribe with
 * selectors that return primitives (so they re-render only when what they
 * show changes), and continuous visuals (packets, bars, counters) register
 * frame listeners that write to the DOM directly. Deterministic: the initial
 * state is identical on the server and the client.
 */
import {
  BAD_BODY,
  INITIAL_STORE,
  HISTORY,
  PRESETS,
  VALID_BODY,
  advance,
  computeRun,
  knots,
  realAt,
  simAt,
  type Inputs,
  type PresetId,
  type Row,
  type Run,
  type Store,
} from "./model";

export type HistoryItem = { requestId: string; label: string; status: number; ms: number; flag: string };

/** Real milliseconds a short run is stretched to, so a 5 ms rejection is still visible. */
const SHORT_RUN_REAL = 3400;
/** How long a finished run stays on screen before the next one, while the page plays on its own. */
const HOLD_MS = 3600;
/**
 * Pause before the clock starts. The drawing is complete from the first
 * paint (it no longer builds itself), so the packet moves almost at once;
 * this only lets the first frame settle.
 */
export const START_MS = 400;
/** Where the page opens: the first run, mid-transaction. */
const OPEN_AT = 22.6;

const AUTO_ORDER: PresetId[] = ["valid", "badPayload", "noAuth", "receiverDown"];

export const FLAGS: Record<PresetId, string> = {
  valid: "--payload ok",
  badPayload: "--payload bad",
  noAuth: "--no-auth",
  receiverDown: "--webhook down",
  duplicate: "--key reuse",
};

function rateFor(run: Run) {
  return run.end < 20 ? SHORT_RUN_REAL / run.end : 150;
}

type Listener = () => void;
type FrameListener = (e: Engine) => void;

export class Engine {
  store: Store;
  run: Run;
  inputs: Inputs;
  preset: PresetId | "custom";
  body: string;
  rows: Row[];
  history: HistoryItem[];
  t: number;
  playing: boolean;
  auto: boolean;
  /** Set when the visitor has scrubbed or picked a span: playback paused there. */
  inspecting: boolean;
  /** Set once the visitor has driven the model (chosen, sent, played, scrubbed). */
  interacted = false;
  private k: [number, number][];
  private real: number;
  private holdLeft = 0;
  private raf = 0;
  private startTimer = 0;
  private disposed = false;
  private last = 0;
  private visible = true;
  private onscreen = true;
  private listeners = new Set<Listener>();
  private frames = new Set<FrameListener>();

  constructor() {
    // Three earlier requests, computed by the same model, so the shell history
    // and the table open with real entries.
    let store: Store = { runIndex: INITIAL_STORE.runIndex - 3, nextOutbox: INITIAL_STORE.nextOutbox - 1 };
    const rows: Row[] = [...HISTORY];
    const history: HistoryItem[] = [];
    for (const id of ["receiverDown", "badPayload", "noAuth"] as PresetId[]) {
      const p = PRESETS.find((x) => x.id === id)!;
      const r = computeRun(p.inputs, store);
      if (r.insert) rows.unshift(r.insert.row);
      history.push({ requestId: r.requestId, label: r.label, status: r.status, ms: r.respondAt, flag: FLAGS[id] });
      store = advance(store, r);
    }
    this.store = store;
    this.rows = rows;
    this.history = history;
    this.preset = "valid";
    this.inputs = PRESETS[0].inputs;
    this.body = VALID_BODY;
    this.run = computeRun(this.inputs, this.store);
    this.k = knots(this.run, rateFor(this.run));
    this.t = OPEN_AT;
    this.real = realAt(this.k, this.t);
    this.playing = false;
    this.auto = true;
    this.inspecting = false;
  }

  /* ---- subscription ---------------------------------------------------- */

  subscribe = (fn: Listener) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  onFrame(fn: FrameListener) {
    this.frames.add(fn);
    fn(this);
    return () => {
      this.frames.delete(fn);
    };
  }
  private emit() {
    for (const f of this.frames) f(this);
    for (const l of this.listeners) l();
  }

  /* ---- clock ----------------------------------------------------------- */

  /** Real milliseconds per simulated millisecond for the current run. */
  get rate() {
    return rateFor(this.run);
  }

  get done() {
    return this.t >= this.run.end - 1e-6;
  }

  start(delay = 0) {
    window.clearTimeout(this.startTimer);
    this.startTimer = window.setTimeout(() => {
      this.startTimer = 0;
      if (this.disposed) return;
      this.playing = true;
      this.loop();
      this.emit();
    }, delay);
  }

  setVisibility(visible: boolean) {
    this.visible = visible;
    this.loop();
  }
  setOnscreen(onscreen: boolean) {
    this.onscreen = onscreen;
    this.loop();
  }

  private loop() {
    const should = !this.disposed && this.playing && this.visible && this.onscreen;
    if (should && !this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    } else if (!should && this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private tick = (now: number) => {
    const dt = Math.min(64, now - this.last);
    this.last = now;
    this.raf = 0;
    if (!this.done) {
      this.real += dt;
      this.t = Math.min(this.run.end, simAt(this.k, this.real));
      if (this.done) this.holdLeft = HOLD_MS;
    } else if (this.auto) {
      this.holdLeft -= dt;
      if (this.holdLeft <= 0) {
        const next = AUTO_ORDER[(AUTO_ORDER.indexOf(this.preset as PresetId) + 1) % AUTO_ORDER.length];
        this.begin(next, PRESETS.find((p) => p.id === next)!.inputs);
      }
    } else {
      this.playing = false;
    }
    this.emit();
    this.loop();
  };

  /* ---- runs ------------------------------------------------------------ */

  /** Close the current run: whatever it wrote stays written. */
  private settle() {
    const r = this.run;
    if (this.t >= r.respondAt) {
      this.history = [...this.history.slice(-5), { requestId: r.requestId, label: r.label, status: r.status, ms: r.respondAt, flag: this.preset === "custom" ? "--body edited" : FLAGS[this.preset] }];
    }
    if (r.insert && this.t >= r.insert.at) {
      this.rows = [r.insert.row, ...this.rows];
      this.store = advance(this.store, r);
    } else {
      this.store = { ...this.store, runIndex: this.store.runIndex + 1 };
    }
  }

  private begin(preset: PresetId | "custom", inputs: Inputs, jumpToEnd = false) {
    this.settle();
    this.preset = preset;
    this.inputs = inputs;
    if (preset !== "custom" && preset !== "duplicate") this.body = inputs.body;
    this.run = computeRun(inputs, this.store);
    this.k = knots(this.run, rateFor(this.run));
    this.real = 0;
    this.t = 0;
    this.inspecting = false;
    if (jumpToEnd) {
      this.t = this.run.end;
      this.real = realAt(this.k, this.t);
      this.holdLeft = HOLD_MS;
    }
  }

  /** The visitor picked a scenario: run it now (never an inert click). */
  choose(id: PresetId, reduced = false) {
    this.auto = false;
    this.interacted = true;
    const p = PRESETS.find((x) => x.id === id)!;
    const inputs: Inputs = id === "duplicate" ? { ...this.inputs, key: "reuse", auth: "bearer", receiver: "up" } : p.inputs;
    this.begin(id, inputs, reduced);
    this.playing = !reduced;
    this.loop();
    this.emit();
  }

  /** Send the body as edited in the request panel. */
  sendBody(reduced = false) {
    this.auto = false;
    this.interacted = true;
    const inputs: Inputs = { ...this.inputs, body: this.body, key: "new" };
    const preset = this.body === VALID_BODY ? (this.inputs.auth === "none" ? "noAuth" : this.inputs.receiver === "down" ? "receiverDown" : "valid") : this.body === BAD_BODY ? "badPayload" : "custom";
    this.begin(preset, inputs, reduced);
    this.playing = !reduced;
    this.loop();
    this.emit();
  }

  /** Editing the request body: the page stops cycling scenarios, so the draft survives. */
  setBody(body: string) {
    this.body = body;
    this.auto = false;
    this.emit();
  }
  /** The visitor took hold of a control (focused the body): stop cycling scenarios. */
  takeOver() {
    if (!this.auto) return;
    this.auto = false;
    this.emit();
  }
  restoreBody() {
    this.body = this.inputs.key === "reuse" ? VALID_BODY : this.preset === "custom" ? VALID_BODY : this.inputs.body;
    this.emit();
  }

  /** True when the last stored response could be replayed with the same key. */
  get canReplay() {
    return this.done && !!this.run.insert;
  }

  toggle() {
    this.interacted = true;
    if (this.playing) {
      this.playing = false;
      this.auto = false;
    } else {
      if (this.done) {
        this.real = 0;
        this.t = 0;
      }
      this.inspecting = false;
      this.playing = true;
    }
    this.loop();
    this.emit();
  }

  /** Jump to a simulated time and hold there. */
  seek(t: number) {
    this.t = Math.max(0, Math.min(this.run.end, t));
    this.real = realAt(this.k, this.t);
    this.playing = false;
    this.auto = false;
    this.interacted = true;
    this.inspecting = true;
    this.loop();
    this.emit();
  }

  /** Reduced motion on first load: no autoplay, show the finished run. */
  settleAtEnd() {
    this.auto = false;
    this.t = this.run.end;
    this.real = realAt(this.k, this.t);
    this.emit();
  }

  dispose() {
    this.disposed = true;
    window.clearTimeout(this.startTimer);
    this.startTimer = 0;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
  /** Re-arm after dispose (React may unmount and remount the same provider). */
  attach() {
    this.disposed = false;
  }
}
