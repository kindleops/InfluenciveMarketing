"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import d from "./devices.module.css";
import s from "./duet.module.css";

/* One request, two sides. The member's phone and the concierge's Command desk
   share one stage; a single request travels between them along a hairline and
   each side answers in sync. Every screen is a published capture from one demo
   run; the camera moves (zoom, pan, highlight) are the only things added. */

export type DuetShot = { src: string; alt: string };
type Key = "home" | "request" | "queue" | "workspace";
type Cam = { x: number; y: number; s: number };
type Rect = { x: number; y: number; w: number; h: number }; // fractions of the capture

type Beat = {
  flow: string;
  side: "member" | "staff";
  title: string;
  caption: string;
  note?: string;
  phone: { shot: "home" | "request"; cam?: Cam; mark?: Rect };
  desk: { shot: "queue" | "workspace"; cam?: Cam; mark?: Rect; idle?: boolean };
  travel?: "out" | "back";
};

const P = (x: number, y: number, w: number, h: number): Rect => ({ x: x / 1170, y: y / 1992, w: w / 1170, h: h / 1992 });
const D = (x: number, y: number, w: number, h: number): Rect => ({ x: x / 1600, y: y / 1000, w: w / 1600, h: h / 1000 });

const BEATS: Beat[] = [
  {
    flow: "Member brief",
    side: "member",
    title: "The member asks, in their own words.",
    caption: "A free-text composer on the member home asks What can we arrange. The request reaches the concierge’s queue with a first-response timer and an owner.",
    phone: { shot: "home", mark: P(44, 812, 1082, 806) },
    desk: { shot: "queue", cam: { x: 0.55, y: 0.46, s: 1.22 }, mark: D(286, 434, 1277, 71) },
    travel: "out",
  },
  {
    flow: "Biluxr AI reading",
    side: "staff",
    title: "Biluxr AI reads the brief, then waits.",
    caption: "It turns the brief into intent, clarifying questions and a summary as schema-validated structured output. The reading is marked Awaiting review.",
    note: "In this capture the reading comes from the labelled demo heuristic, not from Claude: no key was present.",
    phone: { shot: "home" },
    desk: { shot: "workspace", cam: { x: 0.8, y: 0.84, s: 1.8 }, mark: D(1176, 738, 388, 262) },
  },
  {
    flow: "Concierge review",
    side: "staff",
    title: "A person decides what is offered.",
    caption: "Status, owner and priority are set by the concierge, and only valid next steps are offered. Nothing from the reading applies until a person ticks it in.",
    note: "Synthetic demo booking: the venues, prices and hold times are fictional data from the labelled demo environment, not real bookings or revenue.",
    phone: { shot: "home" },
    desk: { shot: "workspace", cam: { x: 0.62, y: 0.47, s: 1.42 }, mark: D(286, 438, 860, 257) },
  },
  {
    flow: "Options",
    side: "member",
    title: "Options return to the phone.",
    caption: "The request comes back to the member marked Options ready, with its category, date, place and party, and the concierge’s options below.",
    phone: { shot: "request", mark: P(30, 470, 1110, 560) },
    desk: { shot: "workspace", idle: true },
    travel: "back",
  },
  {
    flow: "Member decides",
    side: "member",
    title: "The member accepts or declines.",
    caption: "Each option is held until a stated time and is accepted or declined one by one. The arrangement stays the member’s decision.",
    note: "Synthetic demo booking: the venues, prices and hold times are fictional data from the labelled demo environment, not real bookings or revenue.",
    phone: { shot: "request", mark: P(30, 1300, 1110, 500) },
    desk: { shot: "workspace", idle: true },
  },
];

const BEAT_MS = 5200;
const TRAVEL_MS = 1300;

/* On a phone the desk is a third of its desktop width, so its camera pushes
   further in to keep the highlighted region legible. */
function camStyle(c?: Cam, boost = 1) {
  if (!c) return { transform: "translate(0,0) scale(1)" };
  c = { ...c, s: 1 + (c.s - 1) * boost };
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const tx = clamp(0.5 - c.s * c.x, 1 - c.s, 0) * 100;
  const ty = clamp(0.5 - c.s * c.y, 1 - c.s, 0) * 100;
  return { transform: `translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%) scale(${c.s})` };
}

function Mark({ r, on }: { r?: Rect; on: boolean }) {
  if (!r) return null;
  return (
    <span
      className={s.mark}
      data-on={on || undefined}
      style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%` }}
      aria-hidden
    />
  );
}

export function Duet({ shots, staffNote }: { shots: Record<Key, DuetShot>; staffNote?: string }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pulseRef = useRef<SVGCircleElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; d: string } | null>(null);
  const started = useRef(false);
  const reduced = useRef(false);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const beat = BEATS[i];

  /* The hairline between the two screens, measured from the live layout. */
  const measure = useCallback(() => {
    const st = stage.current, ph = phoneRef.current, dk = deskRef.current;
    if (!st || !ph || !dk) return;
    const S = st.getBoundingClientRect();
    const a = ph.getBoundingClientRect();
    const b = dk.getBoundingClientRect();
    const vertical = b.top > a.bottom - 4 || a.top > b.bottom - 4 || Math.abs(a.left - b.left) < 40;
    let path: string;
    if (!vertical) {
      const x1 = a.right - S.left, y1 = a.top - S.top + a.height * 0.42;
      const x2 = b.left - S.left, y2 = b.top - S.top + b.height * 0.42;
      const mx = (x1 + x2) / 2;
      path = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${mx.toFixed(1)} ${(y1 - 70).toFixed(1)}, ${mx.toFixed(1)} ${(y2 - 70).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    } else {
      const x1 = a.left - S.left + a.width / 2, y1 = a.top - S.top + a.height / 2;
      const x2 = b.left - S.left + b.width / 2, y2 = b.top - S.top + b.height / 2;
      path = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 - 60).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)}, ${(x2 - 60).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }
    setGeo({ w: S.width, h: S.height, d: path });
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(() => measure());
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, [measure]);

  /* Re-measure once a side change has finished moving (phone layouts swap sizes). */
  useEffect(() => {
    const t = window.setTimeout(measure, 900);
    return () => window.clearTimeout(t);
  }, [i, measure]);

  /* The request travelling along the hairline. One pulse at a time: a new
     beat (or unmount) cancels the pending start and the running chain. */
  const travelRaf = useRef(0);
  const travelTimer = useRef(0);
  const cancelTravel = useCallback(() => {
    window.clearTimeout(travelTimer.current);
    cancelAnimationFrame(travelRaf.current);
    travelTimer.current = 0;
    travelRaf.current = 0;
    if (pulseRef.current) pulseRef.current.style.opacity = "0";
    if (trailRef.current) trailRef.current.style.opacity = "0";
  }, []);
  useEffect(() => cancelTravel, [cancelTravel]);

  const travel = useCallback((dir: "out" | "back") => {
    if (reduced.current) return;
    const path = pathRef.current, pulse = pulseRef.current, trail = trailRef.current;
    if (!path || !pulse || !trail) return;
    const len = path.getTotalLength();
    if (!len) return;
    const t0 = performance.now();
    const seg = Math.min(160, len * 0.35);
    trail.style.strokeDasharray = `${seg} ${len + seg}`;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / TRAVEL_MS);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const at = dir === "out" ? e * len : (1 - e) * len;
      const p = path.getPointAtLength(at);
      pulse.setAttribute("cx", p.x.toFixed(1));
      pulse.setAttribute("cy", p.y.toFixed(1));
      pulse.style.opacity = k < 0.06 ? String(k / 0.06) : k > 0.92 ? String((1 - k) / 0.08) : "1";
      trail.style.strokeDashoffset = String(dir === "out" ? seg - at : -(at - 0)) ;
      trail.style.opacity = pulse.style.opacity;
      travelRaf.current = k < 1 ? requestAnimationFrame(step) : 0;
    };
    travelRaf.current = requestAnimationFrame(step);
  }, []);

  const go = useCallback(
    (n: number) => {
      setI(n);
      cancelTravel();
      const dir = BEATS[n].travel;
      if (dir) travelTimer.current = window.setTimeout(() => travel(dir), dir === "out" ? 450 : 150);
    },
    [travel, cancelTravel],
  );

  /* Autoplay once, the first time the stage is mostly in view. */
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = stage.current;
    if (!el || reduced.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          setPlaying(true);
          go(0);
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [go]);

  /* The playhead: the current stop's rule fills over the beat. Written to
     the DOM directly so a frame never re-renders the screens. */
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const paint = useCallback((cur: number, k: number) => {
    fills.current.forEach((el, n) => {
      if (el) el.style.transform = `scaleX(${n < cur ? 1 : n === cur ? k : 0})`;
    });
  }, []);

  useEffect(() => {
    if (!playing) {
      paint(i, 1);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / BEAT_MS);
      paint(i, k);
      if (k >= 1) {
        if (i < BEATS.length - 1) go(i + 1);
        else {
          setPlaying(false);
          setEnded(true);
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const vis = () => document.hidden && setPlaying(false);
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [playing, i, go, paint]);

  /* Announced only when the visitor picks a step; autoplay stays silent. */
  const [said, setSaid] = useState("");
  const choose = (n: number) => {
    setPlaying(false);
    setEnded(false);
    go(n);
    setSaid(`Step ${n + 1} of ${BEATS.length}, ${BEATS[n].flow}: ${BEATS[n].title}`);
  };
  const toggle = () => {
    setSaid("");
    if (playing) return setPlaying(false);
    setEnded(false);
    if (i === BEATS.length - 1) go(0);
    setPlaying(true);
  };

  const phoneLayers: ("home" | "request")[] = ["home", "request"];
  const deskLayers: ("queue" | "workspace")[] = ["queue", "workspace"];

  return (
    <div className={s.duet} data-side={beat.side} data-beat={i}>
      <div ref={stage} className={s.stage}>
        <svg className={s.wire} width={geo?.w ?? 0} height={geo?.h ?? 0} aria-hidden>
          {geo ? (
            <>
              <path ref={pathRef} d={geo.d} className={s.line} />
              <path ref={trailRef} d={geo.d} className={s.trail} />
              <circle ref={pulseRef} r={5} cx={-20} cy={-20} className={s.pulse} />
            </>
          ) : null}
        </svg>

        {/* data-marked: this side shows a highlighted region in the current beat,
            so it is a subject on screen and stays at full brightness. */}
        <div className={s.memberSide} data-marked={!!beat.phone.mark || undefined}>
          <p className={s.sideLabel}>
            <span>The member</span>
            <span className={s.sideSub}>Member app, on a phone</span>
          </p>
          <div ref={phoneRef} className={s.phoneHold} data-active={beat.side === "member" || undefined}>
            <figure className={`${d.phone} ${s.phone}`}>
              <span className={d.btnL} aria-hidden />
              <span className={d.btnL2} aria-hidden />
              <span className={d.btnR} aria-hidden />
              <div className={d.phoneBody}>
                <div className={d.phoneScreen}>
                  <div className={d.status} aria-hidden>
                    <span className={d.island} />
                    <span className={d.batt} />
                  </div>
                  <div className={d.phoneShot}>
                    {phoneLayers.map((k) => {
                      const on = beat.phone.shot === k;
                      return (
                        <div key={k} className={s.layer} data-on={on || undefined} aria-hidden={!on}>
                          <div className={s.cam} style={camStyle(on ? beat.phone.cam : undefined)}>
                            <Image src={shots[k].src} alt={shots[k].alt} fill sizes="(max-width: 820px) 60vw, 300px" quality={82} className={d.img} />
                            <Mark r={on ? beat.phone.mark : undefined} on={on && !!beat.phone.mark} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className={d.home} aria-hidden>
                    <span />
                  </div>
                  <span className={d.glass} aria-hidden />
                </div>
              </div>
            </figure>
          </div>
        </div>

        <div className={s.staffSide} data-marked={!!beat.desk.mark || undefined}>
          <p className={s.sideLabel}>
            <span>The concierge</span>
            <span className={s.sideSub}>Command, the staff app</span>
          </p>
          <div ref={deskRef} className={s.deskHold} data-active={beat.side === "staff" || undefined} data-idle={beat.desk.idle || undefined}>
            <figure className={`${d.display} ${s.desk}`}>
              <div className={d.displayBody}>
                <div className={d.displayScreen}>
                  {deskLayers.map((k) => {
                    const on = beat.desk.shot === k;
                    return (
                      <div key={k} className={s.layer} data-on={on || undefined} aria-hidden={!on}>
                        <div className={s.cam} style={camStyle(on ? beat.desk.cam : undefined, narrow ? 1.9 : 1)}>
                          <Image src={shots[k].src} alt={shots[k].alt} fill sizes="(max-width: 900px) 200vw, 1600px" quality={82} className={d.img} />
                          <Mark r={on ? beat.desk.mark : undefined} on={on && !!beat.desk.mark} />
                        </div>
                      </div>
                    );
                  })}
                  <span className={d.glass} aria-hidden />
                </div>
              </div>
            </figure>
          </div>
          {staffNote ? <p className={s.redact}>{staffNote}</p> : null}
        </div>
      </div>

      <div className={s.deck}>
        <div className={s.copy}>
          <p className={s.sr} role="status">
            {said}
          </p>
          <p className={s.flowNow}>
            <span className={s.flowN}>{String(i + 1).padStart(2, "0")}</span>
            <span>{beat.flow}</span>
            <span className={s.flowSide}>{beat.side === "member" ? "On the member’s phone" : "In Command, at the concierge’s desk"}</span>
          </p>
          <h3 className={s.title} key={`t${i}`}>
            {beat.title}
          </h3>
          <p className={s.caption}>{beat.caption}</p>
          {beat.note ? <p className={s.note}>{beat.note}</p> : null}
        </div>

        <div className={s.transport}>
          <button type="button" className={s.play} onClick={toggle}>
            <span className={s.playIcon} data-playing={playing || undefined} aria-hidden />
            {playing ? "Pause" : ended ? "Play again" : "Play the request"}
          </button>
          <ol className={s.track} aria-label="The request, from brief to decision">
            {BEATS.map((b, n) => (
              <li key={b.flow} className={s.stop} data-done={n < i || undefined} data-now={n === i || undefined} data-side={b.side}>
                <button type="button" onClick={() => choose(n)} aria-current={n === i ? "step" : undefined}>
                  <span className={s.rule}>
                    <span
                      className={s.fill}
                      ref={(el) => {
                        fills.current[n] = el;
                      }}
                      style={{ transform: `scaleX(${n < i || (n === i && !playing) ? 1 : 0})` }}
                    />
                  </span>
                  <span className={s.stopLabel}>{b.flow}</span>
                  <span className={s.stopSide}>{b.side === "member" ? "Phone" : "Command"}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
