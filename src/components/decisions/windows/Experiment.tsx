import type { CSSProperties, ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { AppBar, Icon, Status } from "./ui";
import w from "./win.module.css";
import s from "./experiment.module.css";

/*
 * Conversion work in two views: the funnel, read by device, with the step
 * that leaks called out; and the experiment designed against it, its two
 * variants side by side and the readout with its uncertainty shown.
 */

export function Funnel({
  app,
  title,
  meta,
  steps,
  leak,
  segments = ["Mobile", "Desktop"],
  unit = "Sessions reaching each step, out of 100 that view a product",
}: {
  app: { name: string; mark: ReactNode; nav?: string[] };
  title: string;
  meta: string;
  /** Each step with the share of sessions reaching it, per segment (0 to 100). */
  steps: { label: string; a: number; b: number }[];
  leak: { step: number; text: string; at: number };
  segments?: [string, string];
  /** The line under the funnel saying what the numbers count (default: sessions per 100 product views). */
  unit?: string;
}) {
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={<span className={w.small}>{meta}</span>} />
      <div className={s.fBody}>
        <div className={`${w.card} ${s.funnel}`}>
          <div className={s.fHead}>
            <p className={s.title}>{title}</p>
            <p className={s.keys}>
              <span data-k="a">{segments[0]}</span>
              <span data-k="b">{segments[1]}</span>
            </p>
          </div>
          <ol className={s.steps}>
            {steps.map((st, i) => (
              <li key={st.label} className={s.step} data-leak={i === leak.step ? "" : undefined} style={{ "--a": st.a / 100, "--b": st.b / 100 } as CSSProperties}>
                <span className={s.sLabel}>{st.label}</span>
                <span className={s.bars}>
                  <span className={`${s.bar} ${m.grow}`} data-k="a" style={at(120 + i * 90, 700)} />
                  <span className={`${s.bar} ${m.grow}`} data-k="b" style={at(160 + i * 90, 700)} />
                </span>
                <span className={s.vals}>
                  <span>{st.a}</span>
                  <span>{st.b}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className={`${s.leak} ${m.pop}`} style={at(leak.at, 320)} {...cue(leak.at)}>
            <Icon name="flag" size={13} />
            {leak.text}
          </p>
          <p className={s.unit}>{unit}</p>
        </div>
      </div>
    </div>
  );
}

export function Test({
  scene,
  app,
  name,
  meta,
  a,
  b,
  metric,
  result,
}: {
  scene: string;
  app: { name: string; mark: ReactNode; nav?: string[] };
  name: string;
  meta: string;
  a: { label: string; art: ReactNode };
  b: { label: string; art: ReactNode };
  metric: { label: string; a: number; b: number; prefix?: string; decimals?: number; lowA: number; highA: number; lowB: number; highB: number; min: number; max: number };
  result: { status: string; text: string; at: number };
}) {
  const pos = (v: number) => `${((v - metric.min) / (metric.max - metric.min)) * 100}%`;
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={<span className={w.small}>{meta}</span>} />
      <div className={s.tBody}>
        <p className={s.tName}>
          {name}
          <span className={s.tState}>
            <Status tone="info" className={m.out} style={at(result.at, 200)}>
              Running
            </Status>
            <Status tone="good" className={m.pop} style={at(result.at + 80, 300)}>
              {result.status}
            </Status>
          </span>
        </p>
        <div className={s.variants}>
          {[a, b].map((v, i) => (
            <div key={v.label} className={`${w.card} ${s.variant} ${m.rise}`} style={at(80 + i * 80, 380)} data-win={i === 1 ? "" : undefined}>
              <p className={s.vLabel}>{v.label}</p>
              <div className={s.vArt}>{v.art}</div>
            </div>
          ))}
        </div>
        <div className={`${w.card} ${s.readout}`}>
          <p className={s.rHead}>{metric.label}</p>
          {(["a", "b"] as const).map((k, i) => (
            <div key={k} className={s.rRow}>
              <span className={s.rName}>{i === 0 ? a.label : b.label}</span>
              <span className={s.rTrack}>
                <span className={`${s.ci} ${m.grow}`} data-k={k} style={{ ...at(600 + i * 160, 800), left: pos(k === "a" ? metric.lowA : metric.lowB), width: `calc(${pos(k === "a" ? metric.highA : metric.highB)} - ${pos(k === "a" ? metric.lowA : metric.lowB)})` }} />
                <span className={`${s.pt} ${m.pop}`} data-k={k} style={{ ...at(1100 + i * 160, 300), left: pos(k === "a" ? metric.a : metric.b) }} />
              </span>
              <span className={s.rVal}>
                <Tally scene={scene} value={k === "a" ? metric.a : metric.b} from={0} at={600 + i * 160} length={900} prefix={metric.prefix} decimals={metric.decimals} />
              </span>
            </div>
          ))}
          <p className={`${s.rText} ${m.rise}`} style={at(result.at + 200, 360)}>
            {result.text}
          </p>
        </div>
      </div>
    </div>
  );
}
