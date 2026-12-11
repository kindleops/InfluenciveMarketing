"use client";

import { useId, useMemo, useState, type CSSProperties, type FormEvent } from "react";
import { CodeView } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Device, Metric, Segmented, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./cro.module.css";

/*
 * Conversion rate optimisation: one landing-page experiment, run properly.
 *
 * A fictional heating company's booking page (example.com/boiler-service).
 * The evidence on the control page leads to a written hypothesis, the
 * variant is built behind a Worker flag, and the sample size is worked out
 * before launch from the baseline, the minimum detectable effect (MDE, the
 * visitor's choice), alpha and power. Every later number comes from the
 * same 49 days of example counts at the bottom of this file: the planned
 * end depends on the MDE, so the decision is read on a different day for
 * each setting, and some settings end with no clear winner.
 */

type Arm = "control" | "variant";
type Mde = "15" | "20" | "25" | "30";

const STEPS: (Step & { detail: string; arm: Arm; sub: string })[] = [
  { id: "research", label: "Read the evidence", detail: "funnel, recordings, chat", ms: 5600, arm: "control", sub: "What visitors to the current page did, before anything changes." },
  { id: "hypothesis", label: "Write the hypothesis", detail: "because · believe · know", ms: 6200, arm: "control", sub: "One sentence naming the evidence, the change, the audience and the metric." },
  { id: "variant", label: "Build the variant", detail: "clear offer, 3-field form", ms: 4600, arm: "variant", sub: "One coherent change behind a flag. Everything else stays the same." },
  { id: "size", label: "Size the test", detail: "before any traffic", ms: 5600, arm: "variant", sub: "The sample each arm needs, fixed before a single visitor is assigned." },
  { id: "duration", label: "Set the duration", detail: "whole weeks", ms: 4200, arm: "control", sub: "Sample size divided by daily traffic, rounded up to whole weeks." },
  { id: "launch", label: "Launch the split", detail: "50/50, sample ratio check", ms: 5000, arm: "variant", sub: "A Worker assigns each visitor once, sticks to it and logs the exposure." },
  { id: "guardrails", label: "Watch the guardrails", detail: "harm stops it, wins don't", ms: 4200, arm: "control", sub: "Read daily. They can stop the test for harm, never for a win." },
  { id: "run", label: "Let it run", detail: "why peeking misleads", ms: 7600, arm: "variant", sub: "What a daily peek would show. The primary result stays sealed." },
  { id: "end", label: "Reach the planned end", detail: "final counts", ms: 3800, arm: "control", sub: "The planned sample is in. Now, and only now, the result is read." },
  { id: "decide", label: "Apply the rule", detail: "interval, then ship", ms: 5200, arm: "variant", sub: "The pre-registered rule decides, not the mood in the room." },
];

const MDES: { id: Mde; label: string }[] = [
  { id: "15", label: "+15%" },
  { id: "20", label: "+20%" },
  { id: "25", label: "+25%" },
  { id: "30", label: "+30%" },
];

/* ---- Statistics (the same functions the panels display) ----------------- */

const BASE_VISITORS = 28000;
const BASE_REQUESTS = 840;
const P1 = BASE_REQUESTS / BASE_VISITORS; // 0.03
const PER_ARM_DAY = 500; // 1,000 visitors a day, split 50/50
const Z_A = 1.959964; // alpha 0.05, two-sided
const Z_B = 0.841621; // power 0.80

function planFor(rel: number) {
  const p2 = P1 * (1 + rel);
  const pBar = (P1 + p2) / 2;
  const sa = Math.sqrt(2 * pBar * (1 - pBar));
  const sb = Math.sqrt(P1 * (1 - P1) + p2 * (1 - p2));
  const n = Math.ceil((Z_A * sa + Z_B * sb) ** 2 / (p2 - P1) ** 2);
  const rawDays = Math.ceil(n / PER_ARM_DAY);
  const days = Math.max(14, Math.ceil(rawDays / 7) * 7);
  return { rel, p2, pBar, sa, sb, n, rawDays, days };
}
type Plan = ReturnType<typeof planFor>;
const PLANS = Object.fromEntries(MDES.map((m) => [m.id, planFor(Number(m.id) / 100)])) as Record<Mde, Plan>;

type Tot = { c: number; cc: number; v: number; vc: number };
let CUM: Tot[] | null = null;
/** Cumulative counts through `day` (1-based), from the daily example data. */
function at(day: number): Tot {
  if (!CUM) {
    const out: Tot[] = [];
    DAILY.forEach(([c, cc, v, vc], k) => {
      const p = out[k - 1] ?? { c: 0, cc: 0, v: 0, vc: 0 };
      out.push({ c: p.c + c, cc: p.cc + cc, v: p.v + v, vc: p.vc + vc });
    });
    CUM = out;
  }
  return CUM[day - 1];
}

function interval(t: Tot) {
  const a = t.cc / t.c;
  const b = t.vc / t.v;
  const diff = b - a;
  const se = Math.sqrt((a * (1 - a)) / t.c + (b * (1 - b)) / t.v);
  return { a, b, diff, se, lo: diff - Z_A * se, hi: diff + Z_A * se, rel: diff / a, relLo: (diff - Z_A * se) / a, relHi: (diff + Z_A * se) / a };
}

// Abramowitz & Stegun 7.1.26, x >= 0.
function erfc(x: number) {
  const t = 1 / (1 + 0.3275911 * x);
  return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
}
/** Sample ratio mismatch: chi-square against a 50/50 split, 1 degree of freedom. */
function srm(c: number, v: number) {
  const e = (c + v) / 2;
  const chi = ((c - e) ** 2 + (v - e) ** 2) / e;
  return { chi, p: erfc(Math.sqrt(chi / 2)), ok: erfc(Math.sqrt(chi / 2)) >= 0.001 };
}

function guardrails(t: Tot) {
  const bc = Math.round(t.c * 0.418);
  const bv = Math.round(t.v * 0.412);
  const ec = Math.round(t.cc * 0.3);
  const ev = Math.round(t.vc * 0.1);
  return [
    { id: "bounce", label: "Bounce rate", c: pc(bc / t.c, 1), cd: `${n0(bc)} / ${n0(t.c)}`, v: pc(bv / t.v, 1), vd: `${n0(bv)} / ${n0(t.v)}`, limit: "≤ control + 2.0 pts", ok: bv / t.v - bc / t.c <= 0.02 },
    { id: "errors", label: "Form error rate", c: pc(ec / (ec + t.cc), 1), cd: `${ec} / ${ec + t.cc} submits`, v: pc(ev / (ev + t.vc), 1), vd: `${ev} / ${ev + t.vc} submits`, limit: "≤ control", ok: ev / (ev + t.vc) <= ec / (ec + t.cc) },
    { id: "lcp", label: "Page speed · LCP p75", c: "2.1 s", cd: "field data", v: "1.9 s", vd: "field data", limit: "≤ 2.5 s", ok: true },
  ];
}

const n0 = (x: number) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const pc = (x: number, dp = 2) => `${(x * 100).toFixed(dp)}%`;
const sign = (x: number) => (x < 0 ? "−" : "+");
const pts = (x: number) => `${sign(x)}${Math.abs(x * 100).toFixed(2)} pts`;
const relp = (x: number) => `${sign(x)}${Math.abs(x * 100).toFixed(1)}%`;

/* ---- The landing page ----------------------------------------------------- */

type Field = { id: string; label: string; type?: "email" | "tel" | "select"; wide?: boolean; drop?: number; auto?: string; hint?: string };
const FIELDS: Record<Arm, Field[]> = {
  control: [
    { id: "name", label: "Full name", drop: 154, auto: "name" },
    { id: "email", label: "Email", type: "email", drop: 238, auto: "email" },
    { id: "phone", label: "Phone", type: "tel", drop: 412, auto: "tel" },
    { id: "postcode", label: "Postcode", drop: 196, auto: "postal-code" },
    { id: "address", label: "Street address", wide: true, drop: 1036, auto: "street-address" },
    { id: "type", label: "Boiler type", type: "select", drop: 728 },
    { id: "date", label: "Preferred date", drop: 316, hint: "e.g. Tue 12 Jan" },
  ],
  variant: [
    { id: "name", label: "Name", auto: "name" },
    { id: "phone", label: "Phone", type: "tel", auto: "tel" },
    { id: "postcode", label: "Postcode", wide: true, auto: "postal-code" },
  ],
};
const ABANDONED = FIELDS.control.reduce((n, f) => n + (f.drop ?? 0), 0); // 3,080

type FormState = { values: Record<string, string>; errors: Record<string, string>; attempts: number; errorCount: number; sent: boolean };
const emptyForm = (): FormState => ({ values: {}, errors: {}, attempts: 0, errorCount: 0, sent: false });

function check(f: Field, raw: string) {
  const t = raw.trim();
  if (!t) return "Required";
  if (f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t)) return "Enter a valid email";
  if (f.type === "tel" && t.replace(/\D/g, "").length < 7) return "At least 7 digits";
  return "";
}

function Landing({ arm, form, mark, onField, onSubmit, onReset }: { arm: Arm; form: FormState; mark: "drops" | "changed" | null; onField: (id: string, v: string) => void; onSubmit: (e: FormEvent) => void; onReset: () => void }) {
  const uid = useId();
  const v = arm === "variant";
  const changed = mark === "changed" && v ? "" : undefined;
  return (
    <div className={s.lp}>
      <div className={s.lpNav}>
        <span className={s.lpLogo}>
          <i aria-hidden="true" />
          Fernhill Heating
        </span>
        <span>(555) 014-2290</span>
      </div>
      <div className={s.lpHero} data-changed={changed}>
        <p className={s.lpEyebrow}>{v ? "Annual boiler service" : "Boilers · heat pumps · radiators"}</p>
        <p className={s.lpH}>{v ? "Boiler service, $89 fixed price" : "Heating services you can rely on"}</p>
        <p className={s.lpSub}>{v ? "Safety check, clean and a written report. Book in under a minute; we call within two working hours to pick a time." : "Qualified engineers across the county. Tell us what you need and we will be in touch to discuss it."}</p>
        {v && (
          <ul className={s.lpChips}>
            <li>$89 all-in</li>
            <li>Parts quoted first</li>
            <li>Mon–Sat slots</li>
          </ul>
        )}
      </div>
      <div className={s.lpCard} data-changed={changed}>
        {form.sent ? (
          <div className={s.lpDone} role="status">
            <b>Request received</b>
            <span>Reference FH-{v ? "20419" : "20418"} · we would call you back to confirm a time.</span>
            <small>Simulation: nothing was sent anywhere.</small>
            <button type="button" className={s.lpGhost} onClick={onReset}>
              Start again
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate aria-label={v ? "Book your service" : "Request a callback"}>
            <p className={s.lpFormT}>{v ? "Book your service" : "Request a callback"}</p>
            <div className={s.lpFields}>
              {FIELDS[arm].map((f) => {
                const id = `${uid}-${f.id}`;
                const err = form.errors[f.id];
                return (
                  <div key={f.id} className={s.lpField} data-wide={f.wide ? "" : undefined}>
                    <label htmlFor={id}>
                      {f.label}
                      {mark === "drops" && f.drop != null && (
                        <span className={s.lpDrop} data-hot={f.drop >= 700 ? "" : undefined}>
                          −{n0(f.drop)} left here
                        </span>
                      )}
                    </label>
                    {f.type === "select" ? (
                      <select id={id} value={form.values[f.id] ?? ""} onChange={(e) => onField(f.id, e.target.value)} aria-invalid={err ? true : undefined} aria-describedby={`${id}-e`}>
                        <option value="">Choose…</option>
                        <option>Combi</option>
                        <option>System</option>
                        <option>Regular</option>
                        <option>Not sure</option>
                      </select>
                    ) : (
                      <input
                        id={id}
                        type={f.type ?? "text"}
                        autoComplete={f.auto ?? "off"}
                        placeholder={f.hint}
                        value={form.values[f.id] ?? ""}
                        onChange={(e) => onField(f.id, e.target.value)}
                        aria-invalid={err ? true : undefined}
                        aria-describedby={`${id}-e`}
                      />
                    )}
                    <span className={s.lpErr} id={`${id}-e`}>
                      {err}
                    </span>
                  </div>
                );
              })}
            </div>
            <button type="submit" className={s.lpCta}>
              {v ? "Book my service · $89" : "Submit request"}
            </button>
            <p className={s.lpNote}>{v ? "No payment now. Address and boiler details are taken on the call." : "We will contact you to discuss pricing."}</p>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---- Component ---------------------------------------------------------- */

export default function ExperimentLab() {
  const sim = useSimulation(STEPS);
  const [mde, setMde] = useState<Mde>("20");
  const [armPick, setArmPick] = useState<{ arm: Arm; at: number } | null>(null);
  const [forms, setForms] = useState<Record<Arm, FormState>>({ control: emptyForm(), variant: emptyForm() });
  const [codeTab, setCodeTab] = useState<"formula" | "code">("formula");

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const plan = PLANS[mde];
  const D = plan.days;
  const end = at(D);
  const fin = interval(end);
  const ship = fin.lo > 0;
  const worse = fin.hi < 0;
  const autoArm: Arm = step.id === "decide" ? (ship ? "variant" : "control") : step.arm;
  // The visitor's choice of page holds until the sequence plays on past it.
  if (armPick && sim.playing && armPick.at !== i) setArmPick(null);
  const arm: Arm = armPick && (armPick.at === i || !sim.playing) ? armPick.arm : autoArm;
  const form = forms[arm];

  const series = useMemo(() => Array.from({ length: D }, (_, k) => ({ day: k + 1, ...interval(at(k + 1)) })), [D]);

  const engage = () => {
    if (sim.playing) sim.pause();
  };
  const setForm = (fn: (f: FormState) => FormState) => setForms((all) => ({ ...all, [arm]: fn(all[arm]) }));
  const onField = (id: string, val: string) => {
    engage();
    setForm((f) => ({ ...f, values: { ...f.values, [id]: val }, errors: { ...f.errors, [id]: "" } }));
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    engage();
    setForm((f) => {
      const errors: Record<string, string> = {};
      for (const fl of FIELDS[arm]) {
        const m = check(fl, f.values[fl.id] ?? "");
        if (m) errors[fl.id] = m;
      }
      const n = Object.keys(errors).length;
      return { ...f, errors, attempts: f.attempts + 1, errorCount: f.errorCount + n, sent: n === 0 };
    });
  };

  const verdict = ship ? "Ship variant B" : worse ? "Keep control" : "No clear winner";
  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? `Decision · ${verdict}` : `Paused · step ${i + 1}`;
  const statusTone: Tone = sim.playing ? "run" : sim.done ? (ship ? "ok" : "warn") : "idle";
  const mark = step.id === "research" ? "drops" : step.id === "variant" ? "changed" : null;

  return (
    <DemoFrame
      label="Conversion rate optimisation demonstration: a landing-page experiment from evidence to decision"
      title="experiment-lab"
      path={["exp-142", step.id === "decide" || step.id === "end" ? `day ${D}` : i >= 5 ? "running" : "draft"]}
      status={status}
      tone={statusTone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>
            Minimum detectable effect
          </span>
          <Segmented
            label="Minimum detectable effect, relative to the 3.00% baseline"
            options={MDES}
            value={mde}
            onChange={(m) => {
              setMde(m);
              if (sim.index < 3) sim.go(3);
            }}
          />
          <span className={s.tbRead}>
            n <b>{n0(plan.n)}</b> / arm · <b>{D}</b> days
          </span>
          <span className={d.sr} aria-live="polite">
            {`Minimum effect +${mde}: ${n0(plan.n)} visitors per arm, ${D} days. Decision at day ${D}: ${verdict}.`}
          </span>
        </>
      }
    >
      <ol className={s.track} aria-label="Experiment sequence">
        {STEPS.map((st, k) => (
          <li key={st.id} data-state={k < i || (k === i && p >= 1 && !sim.playing) ? "done" : k === i ? "now" : "next"}>
            <button type="button" onClick={() => sim.go(k)} aria-current={k === i ? "step" : undefined}>
              <span className={s.trackN}>{String(k + 1).padStart(2, "0")}</span>
              <span className={s.trackT}>{st.label}</span>
              {k === i && sim.playing && <i className={s.trackBar} style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
            </button>
          </li>
        ))}
      </ol>

      <div className={s.grid}>
        <div className={s.left}>
          <div className={s.leftHead}>
            <Segmented
              label="Page version"
              options={[
                { id: "control", label: "A · Control" },
                { id: "variant", label: "B · Variant" },
              ]}
              value={arm}
              onChange={(a) => {
                engage();
                setArmPick({ arm: a, at: i });
              }}
            />
            <span className={s.formStat}>
              {FIELDS[arm].length} fields · {form.attempts} submit{form.attempts === 1 ? "" : "s"} · {form.errorCount} field error{form.errorCount === 1 ? "" : "s"}
            </span>
          </div>
          <div className={s.deviceWrap}>
            <Device kind="desktop" label={`Working landing page, ${arm === "control" ? "A, control" : "B, variant"}`} interactive>
              <div className={s.urlbar}>
                <i aria-hidden="true" />
                <span>example.com/boiler-service</span>
                <b data-arm={arm}>{arm === "control" ? "arm A" : "arm B"}</b>
              </div>
              <div className={s.lpScroll} tabIndex={0} role="region" aria-label={`Landing page ${arm === "control" ? "A" : "B"} (scrollable)`}>
                <Landing
                  key={arm}
                  arm={arm}
                  form={form}
                  mark={mark}
                  onField={onField}
                  onSubmit={onSubmit}
                  onReset={() => setForm(() => emptyForm())}
                />
              </div>
            </Device>
          </div>
        </div>

        <section className={s.right} aria-label="Experiment record">
          <header className={s.panelHead}>
            <span className={s.panelN}>
              {String(i + 1).padStart(2, "0")} / {STEPS.length}
            </span>
            <b>{step.label}</b>
            <span className={s.panelSub}>{step.sub}</span>
          </header>
          <div className={s.panelBody} key={step.id} tabIndex={0} role="region" aria-label={`${step.label} (scrollable)`}>
            {step.id === "research" && <Research reveal={i === 0 ? p : 1} />}
            {step.id === "hypothesis" && <Hypothesis reveal={i === 1 ? p : 1} />}
            {step.id === "variant" && <Changes />}
            {step.id === "size" && <Size plan={plan} mde={mde} tab={codeTab} setTab={setCodeTab} />}
            {step.id === "duration" && <Duration plan={plan} mde={mde} />}
            {step.id === "launch" && <Launch reveal={i === 5 ? Math.min(1, p * 1.4) : 1} plan={plan} />}
            {step.id === "guardrails" && <Guardrails />}
            {step.id === "run" && <Running series={series} D={D} mde={plan.rel} reveal={i === 7 ? Math.max(1, portion(D, p)) : D} />}
            {step.id === "end" && <End t={end} plan={plan} />}
            {step.id === "decide" && <Decide t={end} plan={plan} reveal={i === 9 ? p : 1} />}
          </div>
        </section>
      </div>
      <p className={d.sr}>The page on the left works: switch between A and B, fill in the form and submit it. Nothing is sent.</p>
    </DemoFrame>
  );
}

/* ---- Panels --------------------------------------------------------------- */

function Rows({ rows }: { rows: string[][] }) {
  return (
    <dl className={s.record}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Research({ reveal }: { reveal: number }) {
  const shown = portion(3, Math.min(1, reveal * 1.5));
  return (
    <div className={s.stack}>
      <div className={s.kpis}>
        <Metric label="Visitors · 28 days" value={n0(BASE_VISITORS)} delta="1,000 a day" />
        <Metric label="Booking requests" value={n0(BASE_REQUESTS)} delta="form submitted" />
        <Metric label="Conversion" value={pc(P1)} delta="840 ÷ 28,000" tone="info" />
      </div>
      <div>
        <p className={s.cap}>Where {n0(ABANDONED)} abandoned forms stopped · 3,920 started</p>
        <ul className={s.bars}>
          {FIELDS.control.map((f) => (
            <li key={f.id} data-hot={(f.drop ?? 0) >= 700 ? "" : undefined}>
              <span>{f.label}</span>
              <i style={{ "--w": (f.drop ?? 0) / 1036 } as CSSProperties} aria-hidden="true" />
              <b>{n0(f.drop ?? 0)}</b>
            </li>
          ))}
        </ul>
      </div>
      <ul className={s.evidence}>
        {EVIDENCE.map(([k, t], n) => (
          <li key={k} data-hidden={n >= shown ? "" : undefined} aria-hidden={n >= shown ? true : undefined}>
            <b>{k}</b>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Hypothesis({ reveal }: { reveal: number }) {
  const shown = portion(HYP.length, Math.min(1, reveal * 1.25));
  return (
    <div className={s.stack}>
      <p className={s.hyp}>
        {HYP.map(([k, t], n) => (
          <span key={k} data-hidden={n >= shown ? "" : undefined}>
            <em>{k}</em> <mark>{t}</mark>
            {n === HYP.length - 1 ? "." : ", "}
          </span>
        ))}
      </p>
      <Rows rows={[
          ["Experiment", "exp-142 · boiler-service offer and short form"],
          ["Unit", "visitor (first-party cookie), assigned once"],
          ["Primary metric", "booking requests ÷ unique visitors"],
          ["Guardrails", "bounce rate · form error rate · LCP p75"],
          ["Wrong if", "the interval at the planned end includes zero"],
          ["Status", "Draft · locks when the sample size is set"],
        ]} />
    </div>
  );
}

function Changes() {
  return (
    <div className={s.stack}>
      <table className={s.table}>
        <caption>What changes between A and B</caption>
        <thead>
          <tr>
            <th scope="col">Element</th>
            <th scope="col">A · Control</th>
            <th scope="col">B · Variant</th>
          </tr>
        </thead>
        <tbody>
          {CHANGES.map(([k, a, b]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{a}</td>
              <td data-new="">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.note} data-tone="info">
        Unchanged on purpose: images, navigation, page weight and the tracking event, so the result can be traced to this one change.
      </p>
      <div className={s.codeBox}>
        <CodeView code={TRACK} lang="ts" label="Tracking event, identical in both arms" />
      </div>
    </div>
  );
}

function Size({ plan, mde, tab, setTab }: { plan: Plan; mde: Mde; tab: "formula" | "code"; setTab: (t: "formula" | "code") => void }) {
  const max = PLANS["15"].n;
  return (
    <div className={s.stack}>
      <div className={s.inputs}>
        <Metric label="Baseline" value={pc(P1)} delta="p₁ = 840 ÷ 28,000" />
        <Metric label="MDE, relative" value={`+${mde}%`} delta={`p₂ = ${pc(plan.p2)}`} tone="info" />
        <Metric label="Significance" value="α 0.05" delta="two-sided · z 1.960" />
        <Metric label="Power" value="0.80" delta="1 − β · z 0.842" />
      </div>
      <Tabs
        size="sm"
        label="Sample size working"
        tabs={[
          { id: "formula", label: "Worked formula" },
          { id: "code", label: "sample-size.ts" },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "formula" ? (
        <div className={s.formula} role="group" aria-label="Two-proportion sample size formula, worked">
          <p>
            n = ( z<sub>1−α/2</sub>·√(2p̄(1−p̄)) + z<sub>1−β</sub>·√(p₁(1−p₁) + p₂(1−p₂)) )² ÷ (p₂ − p₁)²
          </p>
          <p>
            p̄ = (p₁ + p₂) ÷ 2 = ({P1.toFixed(4)} + {plan.p2.toFixed(4)}) ÷ 2 = {plan.pBar.toFixed(4)}
          </p>
          <p>
            n = ( 1.960 × {plan.sa.toFixed(4)} + 0.842 × {plan.sb.toFixed(4)} )² ÷ {(plan.p2 - P1).toFixed(4)}²
          </p>
          <p className={s.result}>
            n = <b>{n0(plan.n)}</b> visitors per arm · {n0(plan.n * 2)} in total
          </p>
        </div>
      ) : (
        <div className={s.codeBox}>
          <CodeView code={sizeCode(mde, plan.n)} lang="ts" label="sample-size.ts" />
        </div>
      )}
      <ul className={s.nbars} aria-label="Sample size per arm for each minimum effect">
        {MDES.map((m) => (
          <li key={m.id} data-on={m.id === mde ? "" : undefined}>
            <span>+{m.id}%</span>
            <i style={{ "--w": PLANS[m.id].n / max } as CSSProperties} aria-hidden="true" />
            <b>{n0(PLANS[m.id].n)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Duration({ plan, mde }: { plan: Plan; mde: Mde }) {
  return (
    <div className={s.dur}>
      <div className={s.stack}>
        <Rows rows={[
            ["Daily traffic", "1,000 visitors (28,000 ÷ 28 days)"],
            ["Per arm", `${PER_ARM_DAY} visitors a day at 50/50`],
            ["Days needed", `⌈${n0(plan.n)} ÷ ${PER_ARM_DAY}⌉ = ${plan.rawDays}`],
            ["Whole weeks", `${plan.days} days · minimum 14`],
            ["Read on", `day ${plan.days}, once`],
          ]} />
        <table className={s.table}>
          <caption>Each choice, before launch</caption>
          <thead>
            <tr>
              <th scope="col">MDE</th>
              <th scope="col">n / arm</th>
              <th scope="col">Days</th>
            </tr>
          </thead>
          <tbody>
            {MDES.map((m) => (
              <tr key={m.id} data-on={m.id === mde ? "" : undefined}>
                <th scope="row">+{m.id}%</th>
                <td>{n0(PLANS[m.id].n)}</td>
                <td>{PLANS[m.id].days}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={s.note} data-tone="info">
          Whole weeks, because weekday and weekend visitors behave differently and a part week over-weights one of them.
        </p>
      </div>
      <div className={s.cal} role="img" aria-label={`Calendar: ${plan.days} days planned, result read on day ${plan.days}`}>
        {["M", "T", "W", "T", "F", "S", "S"].map((w, k) => (
          <span key={k} className={s.calH}>
            {w}
          </span>
        ))}
        {Array.from({ length: 49 }, (_, k) => (
          <span key={k} className={s.calD} data-on={k < plan.days ? "" : undefined} data-end={k === plan.days - 1 ? "" : undefined} data-we={k % 7 >= 5 ? "" : undefined}>
            {k < plan.days ? k + 1 : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function Launch({ reveal, plan }: { reveal: number; plan: Plan }) {
  const t = at(2);
  const r = srm(t.c, t.v);
  return (
    <div className={s.launch}>
      <div className={s.codeBox}>
        <CodeView code={WORKER} lang="ts" reveal={reveal} label="Assignment Worker" />
      </div>
      <div className={s.stack}>
        <div>
          <p className={s.cap}>Split · first 48 hours</p>
          <div className={s.split} aria-hidden="true">
            <i style={{ flexGrow: t.c }}>A {n0(t.c)}</i>
            <i style={{ flexGrow: t.v }}>B {n0(t.v)}</i>
          </div>
        </div>
        <Rows rows={[
            ["Assigned", `A ${n0(t.c)} · B ${n0(t.v)} · expected ${n0((t.c + t.v) / 2)} each`],
            ["χ² (1 df)", `${r.chi.toFixed(2)} · p = ${r.p.toFixed(2)}`],
            ["Alarm", "p < 0.001 → stop and fix assignment"],
            ["Planned", `${n0(plan.n)} per arm · ${plan.days} days`],
          ]} />
        <p className={s.note} data-tone={r.ok ? "ok" : "err"}>
          {r.ok ? "No sample ratio mismatch: the split is what the Worker was told to do." : "Sample ratio mismatch: results are not trustworthy until assignment is fixed."}
        </p>
      </div>
    </div>
  );
}

function GuardTable({ t, caption }: { t: Tot; caption: string }) {
  return (
    <table className={s.table}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Guardrail</th>
          <th scope="col">A</th>
          <th scope="col">B</th>
          <th scope="col">Limit for B</th>
          <th scope="col">
            <span className={d.sr}>Status</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {guardrails(t).map((g) => (
          <tr key={g.id}>
            <th scope="row">{g.label}</th>
            <td>
              {g.c}
              <small>{g.cd}</small>
            </td>
            <td>
              {g.v}
              <small>{g.vd}</small>
            </td>
            <td>{g.limit}</td>
            <td>
              <span className={s.pill} data-tone={g.ok ? "ok" : "err"}>
                {g.ok ? "within" : "breach"}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Guardrails() {
  return (
    <div className={s.stack}>
      <GuardTable t={at(7)} caption="Day 7 · read daily since launch" />
      <div className={s.days} aria-label="Daily guardrail checks, days 1 to 7: all within limits">
        {Array.from({ length: 7 }, (_, k) => (
          <span key={k} data-tone="ok">
            Day {k + 1}
          </span>
        ))}
      </div>
      <p className={s.note} data-tone="info">
        A guardrail outside its limit two days running pauses the test. Guardrails protect visitors; they are never a reason to stop early because B looks good.
      </p>
      <p className={s.note} data-tone="idle">
        The primary metric is not on this screen. It stays sealed until the planned end.
      </p>
    </div>
  );
}

const YMIN = -40;
const YMAX = 120;
const yPos = (rel: number) => ((YMAX - Math.max(YMIN, Math.min(YMAX, rel * 100))) / (YMAX - YMIN)) * 100;

function Running({ series, D, mde, reveal }: { series: (ReturnType<typeof interval> & { day: number })[]; D: number; mde: number; reveal: number }) {
  const xPos = (day: number) => ((day - 1) / (D - 1)) * 100;
  const shown = series.slice(0, reveal);
  const cur = shown[shown.length - 1];
  const peeks = shown.filter((r) => r.lo > 0 && r.day < D);
  const first = series.find((r) => r.lo > 0 && r.day < D);
  const band = shown.map((r) => `${xPos(r.day)},${yPos(r.relHi)}`).join(" L") + " L" + [...shown].reverse().map((r) => `${xPos(r.day)},${yPos(r.relLo)}`).join(" L");
  const line = shown.map((r) => `${xPos(r.day)},${yPos(r.rel)}`).join(" L");
  return (
    <div className={s.stack}>
      <div className={s.chart} role="img" aria-label={`Cumulative lift of B over A with its 95% interval, day 1 to ${reveal} of ${D}. The interval narrows from very wide to about ±${Math.round(((cur.hi - cur.diff) / cur.a) * 100)} relative.`}>
        <div className={s.yAxis} aria-hidden="true">
          {[120, 80, 40, 0, -40].map((t) => (
            <span key={t} style={{ top: `${yPos(t / 100)}%` }}>
              {t > 0 ? `+${t}%` : t < 0 ? `−${-t}%` : "0"}
            </span>
          ))}
        </div>
        <div className={s.plot}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[120, 80, 40, -40].map((t) => (
              <line key={t} x1="0" x2="100" y1={yPos(t / 100)} y2={yPos(t / 100)} className={s.grid0} />
            ))}
            <line x1="0" x2="100" y1={yPos(0)} y2={yPos(0)} className={s.zero} />
            <line x1="0" x2="100" y1={yPos(mde)} y2={yPos(mde)} className={s.mdeLine} />
            {shown.length > 1 && <path d={`M${band} Z`} className={s.band} />}
            {shown.length > 1 && <path d={`M${line}`} className={s.est} />}
          </svg>
          <span className={s.mdeTag} style={{ top: `${yPos(mde)}%` }}>
            MDE +{Math.round(mde * 100)}%
          </span>
          {peeks.map((r) => (
            <i key={r.day} className={s.peek} style={{ left: `${xPos(r.day)}%`, top: `${yPos(r.rel)}%` }} />
          ))}
          {first && first.day <= reveal && (
            <span className={s.peekTag} style={{ left: `${xPos(first.day)}%`, top: `${yPos(first.relHi)}%` }}>
              Day {first.day} · {relp(first.rel)} · clears zero
            </span>
          )}
          <span className={s.endTag}>day {D} · read</span>
        </div>
        <div className={s.xAxis} aria-hidden="true">
          <span>day 1</span>
          <span>day {Math.round(D / 2)}</span>
          <span>day {D}</span>
        </div>
      </div>
      <div className={s.inputs}>
        <Metric label="Day" value={`${cur.day} / ${D}`} delta={cur.day >= D ? "planned end" : "running"} />
        <Metric label="Visitors so far" value={n0(at(cur.day).c + at(cur.day).v)} delta={`of ${n0(at(D).c + at(D).v)}`} />
        <Metric label="Interval half-width" value={`±${Math.round(((cur.hi - cur.diff) / cur.a) * 100)}%`} delta="relative, 95%" tone="info" />
        <Metric label="'Significant' peeks" value={`${peeks.length}`} delta={`of ${cur.day} days`} tone={peeks.length ? "warn" : undefined} />
      </div>
      <p className={s.note} data-tone="warn">
        Early intervals are wide, so chance swings look like wins. Stopping at the first good-looking day ships noise and overstates the lift; the decision waits for day {D}.
      </p>
    </div>
  );
}

function End({ t, plan }: { t: Tot; plan: Plan }) {
  const r = srm(t.c, t.v);
  const reached = t.c >= plan.n && t.v >= plan.n;
  return (
    <div className={s.stack}>
      <table className={s.table}>
        <caption>Final counts · day {plan.days}</caption>
        <thead>
          <tr>
            <th scope="col">Arm</th>
            <th scope="col">Visitors</th>
            <th scope="col">Requests</th>
            <th scope="col">Conversion</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">A · Control</th>
            <td>{n0(t.c)}</td>
            <td>{n0(t.cc)}</td>
            <td>{pc(t.cc / t.c)}</td>
          </tr>
          <tr>
            <th scope="row">B · Variant</th>
            <td>{n0(t.v)}</td>
            <td>{n0(t.vc)}</td>
            <td>{pc(t.vc / t.v)}</td>
          </tr>
          <tr data-total="">
            <th scope="row">Total</th>
            <td>{n0(t.c + t.v)}</td>
            <td>{n0(t.cc + t.vc)}</td>
            <td>{pc((t.cc + t.vc) / (t.c + t.v))}</td>
          </tr>
        </tbody>
      </table>
      <div className={s.checks}>
        <span className={s.pill} data-tone={reached ? "ok" : "err"}>
          Sample reached · {n0(Math.min(t.c, t.v))} ≥ {n0(plan.n)}
        </span>
        <span className={s.pill} data-tone={r.ok ? "ok" : "err"}>
          Ratio check · χ² {r.chi.toFixed(2)}, p {r.p.toFixed(2)}
        </span>
      </div>
      <GuardTable t={t} caption={`Guardrails · day ${plan.days}`} />
    </div>
  );
}

function Decide({ t, plan, reveal }: { t: Tot; plan: Plan; reveal: number }) {
  const r = interval(t);
  const ship = r.lo > 0;
  const worse = r.hi < 0;
  const reached = t.c >= plan.n && t.v >= plan.n;
  const ratio = srm(t.c, t.v).ok;
  const guards = guardrails(t).every((g) => g.ok);
  const rules: [string, boolean][] = [
    [`Planned sample reached (${n0(plan.n)} per arm)`, reached],
    ["No sample ratio mismatch", ratio],
    ["All guardrails within limits", guards],
    ["95% interval entirely above zero", ship],
  ];
  const shownRules = portion(rules.length, Math.min(1, reveal * 1.6));
  const lo = -0.006;
  const hi = 0.016;
  const x = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  const mdeAbs = plan.p2 - P1;
  return (
    <div className={s.stack}>
      <div className={s.effect}>
        <div>
          <span className={s.cap}>B − A, booking conversion</span>
          <b>{pts(r.diff)}</b>
          <span>
            95% CI {pts(r.lo)} to {pts(r.hi)}
          </span>
          <small>
            relative {relp(r.rel)} (≈ {relp(r.relLo)} to {relp(r.relHi)})
          </small>
        </div>
        <div className={s.forest} role="img" aria-label={`Difference ${pts(r.diff)}, interval ${pts(r.lo)} to ${pts(r.hi)}; zero ${ship ? "is outside" : "is inside"} the interval`}>
          <i className={s.fZero} style={{ left: x(0) }} />
          <i className={s.fMde} style={{ left: x(mdeAbs) }} />
          <i className={s.fCi} data-tone={ship ? "ok" : "warn"} style={{ left: x(r.lo), width: `calc(${x(r.hi)} - ${x(r.lo)})` }} />
          <i className={s.fPt} style={{ left: x(r.diff) }} />
          <span style={{ left: x(0) }}>0</span>
          <span style={{ left: x(mdeAbs) }}>MDE {pts(mdeAbs)}</span>
        </div>
      </div>
      <ul className={s.rules}>
        {rules.map(([k, ok], n) => (
          <li key={k} data-tone={ok ? "ok" : "warn"} data-hidden={n >= shownRules ? "" : undefined} aria-hidden={n >= shownRules ? true : undefined}>
            <i aria-hidden="true">{ok ? "✓" : "✕"}</i>
            {k}
          </li>
        ))}
      </ul>
      <div className={s.outcome} data-tone={ship ? "ok" : "warn"} data-hidden={reveal < 0.7 ? "" : undefined}>
        <b>{ship ? "Ship variant B to all traffic" : worse ? "Keep control: B is worse" : "No clear winner · keep control"}</b>
        {ship ? (
          <ul>
            <li>Price-led headline and 3-field form go to every visitor; the exp-142 Worker rule is removed.</li>
            <li>Address and boiler type move to the confirmation call script.</li>
            <li>Follow-up: booking-to-job rate in the CRM after 30 days, so more requests also means more work.</li>
          </ul>
        ) : (
          <ul>
            <li>The interval includes zero. A real lift smaller than the +{Math.round(plan.rel * 100)} setting this test was sized for is plausible, but the test cannot show it.</li>
            <li>Control stays. The result is recorded as inconclusive, not as a loss, with the counts above.</li>
            <li>Next: rerun sized for a smaller effect if the traffic is worth it (try the +20 or +15 setting).</li>
          </ul>
        )}
      </div>
    </div>
  );
}

/* ---- Example content --------------------------------------------------- */

const EVIDENCE: [string, string][] = [
  ["Form analytics", "1,764 of 3,080 abandoned forms stopped at the address or boiler type field."],
  ["Session recordings", "17 of 40 reviewed sessions scrolled back to the headline before leaving, looking for a price."],
  ["Chat transcripts", "Price was the most common first question: 112 of 310 chats."],
];

const HYP: [string, string][] = [
  ["Because we saw", "1,764 of 3,080 abandoned forms stop at the address or boiler type field, and price is the top first question in chat (112 of 310)"],
  ["we believe changing", "the headline to state a fixed price and the form from 7 fields to 3"],
  ["for", "homeowners booking an annual boiler service"],
  ["will increase", "completed booking requests"],
  ["we'll know by", "booking conversion (requests ÷ unique visitors), read once at the planned end"],
];

const CHANGES: [string, string, string][] = [
  ["Headline", "Heating services you can rely on", "Boiler service, $89 fixed price"],
  ["Offer", "None above the form", "Price, what is included, callback time"],
  ["Form", "7 fields", "3 fields: name, phone, postcode"],
  ["Button", "Submit request", "Book my service · $89"],
  ["Moved", "—", "Address, boiler type, date → the call"],
];

const TRACK = `// src/analytics/booking.ts — fired on a successful submit, both arms
export function bookingSubmitted(arm: "control" | "variant") {
  track("booking_submitted", { exp: "exp-142", arm, page: "/boiler-service" });
}
`;

const sizeCode = (mde: Mde, n: number) => `// lib/stats/sample-size.ts
const Z_A = 1.959964; // alpha 0.05, two-sided
const Z_B = 0.841621; // power 0.80

export function sampleSizePerArm(p1: number, relativeMde: number) {
  const p2 = p1 * (1 + relativeMde);
  const pBar = (p1 + p2) / 2;
  const a = Z_A * Math.sqrt(2 * pBar * (1 - pBar));
  const b = Z_B * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  return Math.ceil((a + b) ** 2 / (p2 - p1) ** 2);
}

sampleSizePerArm(840 / 28000, 0.${mde}); // → ${n}
`;

const WORKER = `// workers/exp-142.ts — Cloudflare Worker
const EXP = "exp-142";

export default {
  async fetch(req: Request, env: Env) {
    const url = new URL(req.url);
    if (url.pathname !== "/boiler-service")
      return env.ASSETS.fetch(req);

    const vid =
      readCookie(req, "vid") ?? crypto.randomUUID();
    // same visitor, same arm, on every visit
    const bucket = (await hash32(EXP + vid)) % 100;
    const arm = bucket < 50 ? "control" : "variant";

    if (arm === "variant") url.pathname += "-b";
    const res =
      await env.ASSETS.fetch(new Request(url, req));
    env.EVENTS.writeDataPoint({
      blobs: [EXP, arm, "exposure"],
      indexes: [vid],
    });
    return withCookie(res, "vid", vid, { days: 90 });
  },
};
`;

/** 49 days of example counts, launch on a Monday: [A visitors, A requests, B visitors, B requests]. */
const DAILY: [number, number, number, number][] = [
  [546, 13, 534, 22], [545, 15, 535, 21], [538, 11, 542, 22], [533, 14, 547, 17], [541, 17, 539, 17], [403, 9, 397, 8], [402, 13, 398, 16],
  [538, 20, 542, 11], [542, 24, 538, 19], [532, 25, 548, 25], [540, 20, 540, 24], [532, 13, 548, 15], [399, 13, 401, 14], [395, 8, 405, 13],
  [545, 18, 535, 16], [548, 17, 532, 13], [551, 18, 529, 19], [538, 16, 542, 19], [532, 19, 548, 31], [397, 7, 403, 10], [404, 15, 396, 15],
  [540, 13, 540, 16], [535, 14, 545, 27], [543, 16, 537, 16], [534, 12, 546, 19], [531, 18, 549, 28], [397, 10, 403, 17], [396, 9, 404, 7],
  [537, 15, 543, 19], [531, 20, 549, 19], [546, 17, 534, 22], [550, 22, 530, 21], [529, 14, 551, 25], [409, 11, 391, 11], [390, 8, 410, 11],
  [545, 21, 535, 16], [547, 14, 533, 18], [550, 20, 530, 28], [537, 15, 543, 15], [541, 16, 539, 27], [398, 15, 402, 12], [401, 16, 399, 19],
  [550, 18, 530, 24], [536, 17, 544, 19], [547, 8, 533, 21], [533, 10, 547, 24], [544, 18, 536, 25], [406, 13, 394, 18], [393, 15, 407, 13],
];
