"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CausticField } from "@/labs/ui/caustic-field/CausticField";
import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";
import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";
import s from "./showcase.module.css";

/* The motion and interaction collection, shown with what exists today:
   the FREE width-axis headline, optical glass and caustic field, set the
   way the premium choreography and presets will use them. A still-state
   switch at the top puts every piece into its reduced-motion state (it
   starts on when the visitor's device asks for reduced motion), so the
   still is something you can look at, not a fallback you never see. */

const UI = "/preview/labs/ui";

const LINES = [
  { text: "Enter", from: { width: 62, weight: 200 }, to: { width: 112, weight: 760 }, stagger: 40, duration: 900 },
  { text: "hand over", from: { width: 125, weight: 300 }, to: { width: 74, weight: 520 }, stagger: 30, duration: 800 },
  { text: "and settle.", from: { width: 62, weight: 700 }, to: { width: 100, weight: 360 }, stagger: 26, duration: 1100 },
];

/* Three quality tiers, set with the free components' own props. The
   per-device presets that choose among them are the premium work. */
const TIERS = [
  { id: "high", name: "High", line: "Refracting glass, caustics at 60 frames a second", glass: "refract" as const, fps: 60, still: false },
  { id: "medium", name: "Medium", line: "Frosted glass, caustics at 30 frames a second", glass: "frost" as const, fps: 30, still: false },
  { id: "low", name: "Low", line: "Solid glass, one still frame of light", glass: "solid" as const, fps: 30, still: true },
];

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduce(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return reduce;
}

function Built({ slug, name }: { slug: string; name: string }) {
  return (
    <p className={s.built}>
      <span className={s.builtTag}>Included free</span>
      Built from the free <Link href={`${UI}/${slug}`}>{name}</Link>
    </p>
  );
}

export function MotionShowcase() {
  const system = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const still = choice ?? system;
  const [take, setTake] = useState(0);
  const [step, setStep] = useState(LINES.length);
  const [tier, setTier] = useState<(typeof TIERS)[number]["id"]>("high");
  const T = TIERS.find((x) => x.id === tier) ?? TIERS[0];

  // The sequence: each line enters when the one before it has had its moment.
  useEffect(() => {
    if (still || take === 0) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restarts the sequence on a new take
    setStep(1);
    const timers = [window.setTimeout(() => setStep(2), 700), window.setTimeout(() => setStep(3), 1350)];
    return () => timers.forEach((x) => window.clearTimeout(x));
  }, [take, still]);

  return (
    <section className={s.showcase} data-show="motion" data-still={still ? "" : undefined} aria-labelledby="show-h">
      <header className={s.showHead}>
        <h2 id="show-h" className={s.showTitle}>
          Motion that can stop
        </h2>
        <p className={s.showLede}>Three studies built from the free pieces: a type sequence, a material at three quality tiers, and a passage that moves with your scroll. Switch to the still state to see what a visitor who asks for reduced motion gets.</p>
      </header>

      <div className={s.motionBar}>
        <label className={s.switch}>
          <input type="checkbox" role="switch" checked={still} onChange={(e) => setChoice(e.target.checked)} />
          <span className={s.switchTrack} aria-hidden="true" />
          <span>Still state (reduced motion)</span>
        </label>
        <p className={s.motionNote}>{system ? "Your device asks for reduced motion, so the still state is on." : "Your device does not ask for reduced motion. The switch shows the still state anyway."}</p>
      </div>

      <figure className={s.sequence}>
        <div className={s.seqStage}>
          <p className={s.seqKicker}>Study 1 · a type sequence</p>
          <div className={s.seqLines} aria-label="Enter, hand over and settle." role="img">
            {LINES.map((l, i) => (
              <div key={l.text} className={s.seqLine} data-shown={still || step > i ? "" : undefined}>
                {still || step > i ? (
                  <WidthAxisHeadline text={l.text} as="span" from={l.from} to={l.to} stagger={l.stagger} duration={l.duration} trigger={take === 0 ? "none" : "enter"} replayKey={take} forceReducedMotion={still} className={s.seqText} />
                ) : (
                  <span className={s.seqText} aria-hidden="true">
                    &nbsp;
                  </span>
                )}
              </div>
            ))}
          </div>
          <button type="button" className={s.secondary} onClick={() => setTake((x) => x + 1)} disabled={still}>
            {take === 0 ? "Play the sequence" : "Play it again"}
          </button>
          {still ? <p className={s.motionNote}>In the still state each line is set at its final width and weight, and nothing plays.</p> : null}
        </div>
        <figcaption>
          <Built slug="width-axis-headline" name="width-axis headline" />
        </figcaption>
      </figure>

      <figure className={s.material}>
        <div className={s.materialStage}>
          <CausticField key={`${T.id}-${still}`} seed={11} ink="#0a1014" light="#e9dcc4" scale={200} speed={0.7} fps={T.fps} still={still || T.still} lightPosition={[0.2, -0.2]} />
          <OpticalGlass key={T.glass} className={s.materialGlass} tier={T.glass} tint="#10161b" ink="#f2efe8" radius={0} bezel={16} thickness={20} refraction={1.5} dispersion={0.3} forceReducedMotion={still} contrast="AAA">
            <p className={s.seqKicker}>Study 2 · a material</p>
            <p className={s.materialTitle}>{T.name} tier</p>
            <p className={s.materialLine}>{T.line}</p>
          </OpticalGlass>
        </div>
        <div className={s.tierPick} role="group" aria-label="Quality tier">
          {TIERS.map((x) => (
            <button key={x.id} type="button" aria-pressed={tier === x.id} className={s.widthBtn} onClick={() => setTier(x.id)}>
              {x.name}
            </button>
          ))}
        </div>
        <figcaption>
          <p className={s.motionNote}>The tiers are the free components&rsquo; own settings, chosen by hand here. Choosing a tier from the visitor&rsquo;s device, and tested presets for each, is the planned premium work.</p>
          <Built slug="optical-glass" name="optical glass" />
          <Built slug="caustic-field" name="caustic field" />
        </figcaption>
      </figure>

      <figure className={s.scrolly}>
        <p className={s.seqKicker}>Study 3 · scroll choreography</p>
        <div className={s.scrollLines}>
          {["The page scrolls", "at your pace.", "The type widens", "as it passes", "and never holds you."].map((w) => (
            <p key={w} className={s.scrollLine}>
              {w}
            </p>
          ))}
        </div>
        <figcaption>
          <p className={s.motionNote}>Driven by the browser&rsquo;s scroll timeline in CSS, with no script; where a browser has no scroll timelines, and in the still state, the lines are set at their final width.</p>
        </figcaption>
      </figure>
    </section>
  );
}
