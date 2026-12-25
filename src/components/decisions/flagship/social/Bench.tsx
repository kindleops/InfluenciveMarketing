"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Choice } from "@/components/optic/controls";
import c from "@/components/optic/controls.module.css";
import o from "@/components/optic/optic.module.css";
import { Button } from "@/components/ui/Button";
import { allowed, judge, jobsOf, place as fit, PLACES, SLOTS, type Plan, type Verdict } from "./model";
import { Crop, JOB, src, when } from "./parts";
import { JOBS, TAKES, type Frames, type Job, type Shoot, type Take } from "./types";
import s from "./social.module.css";

type Props = {
  shoot: Shoot;
  frames: Frames;
  setup: string;
  first: Take;
  plan: Plan;
  onBack: () => void;
  onPick: (setup: string, step?: 0 | 1) => void;
  onPut: (setup: string, job: Job) => void;
  onTake: (slot: number) => void;
};

const SAY: Record<Exclude<Verdict, "private">, string> = {
  runs: "It runs.",
  covered: "The app would cover the subject.",
  lost: "The subject falls outside this shape.",
};

/** One frame, off the sheet: cut for a place, given a job, put in the month. */
export function Bench({ shoot, frames, setup: key, first, plan, onBack, onPick, onPut, onTake }: Props) {
  const at = shoot.setups.findIndex((x) => x.key === key);
  const setup = shoot.setups[at]!;
  const jobs = jobsOf(setup);
  const [take, setTake] = useState<Take>(first);
  const [spot, setSpot] = useState(shoot.places[0]!);
  const [slide, setSlide] = useState<Record<string, number>>({});
  const [job, setJob] = useState<Job>(jobs[0] ?? "found");
  const p = PLACES[spot]!;

  // Every place, for the exposure in hand: where the crop goes, and whether it can run.
  const cuts = useMemo(
    () =>
      Object.fromEntries(
        shoot.places.map((k) => {
          const auto = fit(frames, key, take, PLACES[k]!);
          const moved = slide[`${k}-${take}`];
          return [k, moved == null ? auto : { ...judge(frames, key, take, PLACES[k]!, moved * (1 - auto.w), auto.y, auto.zoom), zoom: auto.zoom }];
        }),
      ),
    [frames, key, shoot.places, slide, take],
  );
  const cut = cuts[spot]!;
  const room = 1 - cut.w;
  const post = setup.posts[job];
  const why = cut.verdict === "private" ? shoot.out[cut.out!] : undefined;

  const move = (x: number) => setSlide((v) => ({ ...v, [`${spot}-${take}`]: Math.min(1, Math.max(0, room > 0.001 ? x / room : 0)) }));
  const gate = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (room < 0.01) return;
    const r = gate.current!.getBoundingClientRect();
    const at = (e.clientX - r.left) / r.width;
    // Take the crop where it is; a press outside it brings it there first.
    const inside = at > cut.x && at < cut.x + cut.w;
    drag.current = inside ? at - cut.x : cut.w / 2;
    if (!inside) move(at - cut.w / 2);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const go = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current == null) return;
    const r = gate.current!.getBoundingClientRect();
    move((e.clientX - r.left) / r.width - drag.current);
  };

  const slot = Number(Object.keys(plan).find((i) => plan[Number(i)] === key && SLOTS[Number(i)]!.job === job) ?? -1);
  const options = SLOTS.map((_, i) => i).filter((i) => SLOTS[i]!.job === job && allowed(shoot, plan, i, key) === "yes");
  const open = options.find((i) => !plan[i]);
  const swap = open == null ? options[0] : undefined;
  const swapped = swap == null ? undefined : shoot.setups.find((x) => x.key === plan[swap])?.name;

  return (
    <div className={s.bench} data-verdict={cut.verdict}>
      <div className={s.benchTop}>
        <button type="button" className={s.back} onClick={onBack}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M9.5 3.5 5 8l4.5 4.5" />
          </svg>
          All 24 frames
        </button>
        <h3 tabIndex={-1} className={o.title} data-bench-title="">
          {setup.name}
        </h3>
        <div className={s.step}>
          <button type="button" data-step="0" aria-label={`Previous setup, before ${setup.name}`} onClick={() => onPick(shoot.setups[(at + 7) % 8]!.key, 0)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M9.5 3.5 5 8l4.5 4.5" />
            </svg>
          </button>
          <button type="button" data-step="1" aria-label={`Next setup, after ${setup.name}`} onClick={() => onPick(shoot.setups[(at + 1) % 8]!.key, 1)}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6.5 3.5 11 8l-4.5 4.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* The negative: the open gate, with the crop drawn on it. */}
      <div className={s.negative}>
        <div className={s.gate} data-gate="" ref={gate} onPointerDown={down} onPointerMove={go} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} data-slides={room >= 0.01 || undefined}>
          <img src={src(shoot.id, key, take)} alt={setup.alt[TAKES.indexOf(take)]} width={960} height={640} decoding="async" draggable={false} />
          <span className={s.mask} style={{ "--x": cut.x, "--y": cut.y, "--w": cut.w, "--h": cut.h } as CSSProperties} aria-hidden="true">
            <i />
            {Object.values(frames[`${key}-${take}`]?.out ?? {}).map((r, i) => (
              <em key={i} style={{ left: `${r[0] * 100}%`, top: `${r[1] * 100}%`, width: `${(r[2] - r[0]) * 100}%`, height: `${(r[3] - r[1]) * 100}%` }} />
            ))}
          </span>
        </div>
        <label className={`${c.slider} ${s.slide}`} data-off={room < 0.01 || undefined}>
          <span>Slide the crop</span>
          <input type="range" style={{ "--p": room < 0.01 ? 0.5 : cut.x / room } as CSSProperties} min={0} max={100} step={1} disabled={room < 0.01} value={room < 0.01 ? 50 : Math.round((cut.x / room) * 100)} onChange={(e) => move((Number(e.target.value) / 100) * room)} aria-valuetext={`${Math.round(cut.x * 100)} of 100 from the left. ${cut.verdict === "private" ? `Shows ${why?.what}.` : SAY[cut.verdict]}`} />
        </label>
        <fieldset className={s.exposures}>
          <legend>Exposure</legend>
          {TAKES.map((t, i) => (
            <label key={t}>
              <input type="radio" name="exposure" value={t} checked={take === t} onChange={() => setTake(t)} aria-label={`Frame ${at * 3 + i + 1}: ${setup.alt[i]}`} />
              <img src={src(shoot.id, key, t, true)} alt="" width={420} height={280} />
              <span aria-hidden="true">{at * 3 + i + 1}</span>
            </label>
          ))}
        </fieldset>
      </div>

      {/* The print, in the shape of the place. */}
      <div className={s.printing}>
        <fieldset className={s.places}>
          <legend>Where it runs</legend>
          {shoot.places.map((k) => (
            <label key={k} data-verdict={cuts[k]!.verdict}>
              <input type="radio" name="place" value={k} checked={spot === k} onChange={() => setSpot(k)} aria-label={`${PLACES[k]!.name}: ${cuts[k]!.verdict === "runs" ? "runs" : "does not run"}`} />
              <i style={{ aspectRatio: String(PLACES[k]!.ratio) }} aria-hidden="true" />
              <span>{PLACES[k]!.name}</span>
            </label>
          ))}
        </fieldset>
        <Print key={spot} shoot={shoot} frames={frames} setup={key} take={take} spot={spot} cut={cut} job={job} />
        <p className={s.verdict} role="status">
          <b>{why ? "It does not run." : SAY[cut.verdict as Exclude<Verdict, "private">]}</b> {why ? why.why : cut.verdict === "runs" ? p.covered : cut.verdict === "covered" ? "Slide the crop, or try another exposure." : "Try another exposure, or leave this place out."}
        </p>
      </div>

      {/* What it is for. */}
      <div className={s.words}>
        <fieldset className={`${c.choices} ${s.jobs}`}>
          <legend>What is it for?</legend>
          {JOBS.map((j) => (
            <Choice key={j} name="job" value={j} data-none={!setup.posts[j] || undefined} checked={job === j} onChange={() => setJob(j)}>
              {JOB[j].name}
            </Choice>
          ))}
        </fieldset>
        {post ? (
          <div className={s.post} key={job}>
            <p className={s.hook}>{post.hook}</p>
            <p>{post.caption}</p>
            <dl>
              <dt>Alt text</dt>
              <dd>{setup.alt[TAKES.indexOf(take)]}</dd>
            </dl>
            {slot >= 0 ? (
              <p className={s.placed} role="status">
                In the month: {when(SLOTS[slot]!.day)}.{" "}
                <button type="button" onClick={() => onTake(slot)}>
                  Take it out
                </button>
              </p>
            ) : cut.verdict !== "runs" ? (
              <p className={s.placed}>Find a crop that runs, then put it in the month.</p>
            ) : options.length ? (
              <Button className={s.put} onClick={() => onPut(key, job)}>
                {open != null ? "Put it in the month" : `Swap it in for “${swapped}”`}
              </Button>
            ) : (
              <p className={s.placed}>This setup is already running within ten days of every slot that wants it.</p>
            )}
          </div>
        ) : (
          <div className={s.post} key={`no-${job}`} data-none="">
            <p className={s.hook}>{jobs.length ? "Not this one." : "No job at all."}</p>
            <p>{setup.no}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** The cut as people will meet it. A Reel runs its three exposures as three shots. */
function Print({ shoot, frames, setup, take, spot, cut, job }: { shoot: Shoot; frames: Frames; setup: string; take: Take; spot: string; cut: { x: number; y: number; w: number; h: number; verdict: Verdict }; job: Job }) {
  const x = shoot.setups.find((y) => y.key === setup)!;
  const p = PLACES[spot]!;
  const reel = spot === "reel";
  const post = x.posts[job];
  // The exposure in hand opens; the others follow where they can be shown.
  const shots = useMemo(() => {
    if (!reel) return [];
    const rest = TAKES.filter((t) => t !== take).map((t) => ({ take: t, at: fit(frames, setup, t, p) }));
    return rest.filter((r) => r.at.verdict !== "private");
  }, [frames, p, reel, setup, take]);
  const total = 1 + shots.length;
  const [shot, setShot] = useState(0);
  const [on, setOn] = useState(true);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const now = shot % total;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => setOn(false));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(([e]) => setSeen(!!e?.isIntersecting), { threshold: 0.3 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const playing = reel && on && seen && cut.verdict !== "private";
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      if (!document.hidden) setShot((v) => (v + 1) % total);
    }, 2100);
    return () => clearInterval(id);
  }, [playing, total]);

  const line = post ? (now === 0 ? post.hook : post.says[Math.min(2, now)]) : undefined;
  return (
    <div className={s.print} data-place={spot} data-verdict={cut.verdict} ref={ref} style={{ "--ratio": p.ratio } as CSSProperties}>
      <div className={s.paper}>
        <span className={s.shot} data-on={now === 0 || !reel || undefined}>
          <Crop shoot={shoot.id} setup={setup} take={take} at={cut} eager />
        </span>
        {shots.map((q, i) => (
          <span key={q.take} className={s.shot} data-on={now === i + 1 || undefined}>
            <Crop shoot={shoot.id} setup={setup} take={q.take} at={q.at} />
          </span>
        ))}
        {reel && (
          <span className={s.app} aria-hidden="true">
            {line && (
              <b key={now} data-first={now === 0 || undefined}>
                {line}
              </b>
            )}
            <span className={s.rail}>
              <svg viewBox="0 0 24 24">
                <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10Z" />
              </svg>
              <svg viewBox="0 0 24 24">
                <path d="M4.500 11.500a7.500 7 0 1 1 3.300 5.800L4.500 18.500l1-3.300a6.600 6.600 0 0 1-1-3.700Z" />
              </svg>
              <svg viewBox="0 0 24 24">
                <path d="m20 4-7 16-2.500-6.500L4 11 20 4Z" />
              </svg>
            </span>
            <span className={s.handle}>
              <i>{shoot.business.charAt(0)}</i>
              {shoot.business}
            </span>
            <span className={s.lines}>{post?.caption}</span>
          </span>
        )}
        {cut.verdict === "private" && (
          <svg className={s.kill} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path pathLength="1" d="M8 6c30 28 58 60 84 88" />
            <path pathLength="1" d="M92 8C64 34 36 64 8 92" />
          </svg>
        )}
      </div>
      {reel && (
        <button type="button" className={s.play} onClick={() => setOn(!on)} aria-pressed={!on}>
          {on ? "Pause" : "Play"}
          <span aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <i key={i} data-on={i === now || undefined} />
            ))}
          </span>
        </button>
      )}
    </div>
  );
}
