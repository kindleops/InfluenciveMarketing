import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import { Logo } from "../../screen-kit/Logo";
import s from "./returns.module.css";

/*
 * Automation: a warranty request in Hartwold's help desk, handled end to end.
 * The workflow reads the message and the photo, finds the order in the
 * store, checks the warranty, drafts a replacement at no charge and a
 * reply; a person approves the replacement before anything ships; then the
 * label and the reply go. Hartwold and the customer are fictional.
 */

const STEPS = [
  { at: 300, title: "Read the request", detail: "Chipped enamel on the lid rim, photo attached", sys: "AI" },
  { at: 700, title: "Found the order", detail: "Dutch Oven, Clay · delivered Mar 30", sys: "shopify" as const },
  { at: 1100, title: "Covered by the warranty", detail: "Enamel defects, any time", sys: "Policy" },
  { at: 1500, title: "Replacement lid drafted", detail: "$0 order · ships from Reno", sys: "shopify" as const, gate: true },
  { at: 2900, title: "Label and reply sent", detail: "Return label for the old lid, tracking in the reply", sys: "gmail" as const },
];

export function Returns() {
  return (
    <div className={`${k.app} ${s.app}`}>
      <div className={`${k.top} ${s.top}`}>
        <span className={k.brand}>Help desk</span>
        <span className={k.soft}>Hartwold · Warranty</span>
        <span className={`${k.chip} ${k.push}`}>
          <span className={k.stack}>
            <span className={m.out} style={at(2900, 160)}>Open</span>
            <span className={m.swap} style={at(2960)}>Solved</span>
          </span>
        </span>
      </div>
      <div className={s.body}>
        <section className={s.ticket}>
          <p className={s.from}>
            <span className={k.initials}>MO</span>
            <span>
              <b>Maya Ortiz</b>
              <small>Tue, Apr 27 · 9:14 am</small>
            </span>
          </p>
          <p className={s.msg}>Hi, the rim of my lid has a chip after about a month. I only use it on the stove. Is that covered?</p>
          <span className={s.photo} role="img" aria-label="A photo of the lid's rim with a small chip in the enamel.">
            <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="160" height="90" fill="#d9d2c6" />
              <ellipse cx="80" cy="62" rx="92" ry="34" fill="#8f4630" />
              <ellipse cx="80" cy="58" rx="86" ry="28" fill="#a9543a" />
              <path d="M10 60c30 8 110 8 140 0" stroke="#6e3121" strokeWidth="3" fill="none" />
              <path d="M98 64l6-4 7 2-3 5-8 1z" fill="#2a2420" />
              <circle cx="104" cy="63" r="11" fill="none" stroke="#fff" strokeWidth="1.6" />
            </svg>
          </span>
          <div className={`${s.reply} ${m.rise}`} style={at(1700)}>
            <p className={s.replyHead}>
              Reply <span>Drafted, sends with the replacement</span>
            </p>
            <p>Maya, that&rsquo;s covered. A new lid ships tomorrow at no charge; the label for the old one is attached.</p>
          </div>
        </section>

        <ol className={s.steps}>
          {STEPS.map((st) => {
            const done = st.at + (st.gate ? 1200 : 0);
            return (
              <li key={st.title} className={s.step}>
                <span className={s.dot} aria-hidden="true">
                  <span className={m.out} style={at(done, 160)} />
                  <svg className={m.pop} style={at(done, 320)} width="16" height="16" viewBox="0 0 16 16">
                    <circle cx="8" cy="8" r="8" fill="#23573c" />
                    <path d="M4.8 8.3 7 10.4l4.2-4.6" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className={`${s.text} ${m.rise}`} style={at(st.at - 120)}>
                  <span className={s.title}>
                    {st.title}
                    <span className={s.sys}>{typeof st.sys === "string" && (st.sys === "AI" || st.sys === "Policy") ? st.sys : <Logo slug={st.sys as "shopify" | "gmail"} size={12} />}</span>
                  </span>
                  <span className={s.detail}>{st.detail}</span>
                  {st.gate && (
                    <span className={s.gate}>
                      <span className={k.stack}>
                        <span className={m.out} style={at(2600, 200)}>A person approves every replacement.</span>
                        <span className={m.swap} style={at(2660)}>Approved by Sam, support lead.</span>
                      </span>
                      <span className={`${k.btn} ${m.out}`} style={at(2600, 200)} {...cue(2450)}>
                        <span className={m.press} style={at(2450)}>Approve</span>
                      </span>
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
