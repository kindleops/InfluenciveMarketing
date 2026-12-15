"use client";

import type { CSSProperties } from "react";
import { ease, span } from "../live/hooks";
import type { Scenario, Scene, Seg } from "./scenarios";
import { APPROVED_AT, VERIFIER, checkAt, fieldAt, human, mmss, tally } from "./model";
import { Mark } from "./RunMap";
import s from "./runs.module.css";

/*
 * What the visitor sees at each stage: the substance of the work, drawn as
 * the software it would really be. Every scene renders from p (0..1); at
 * p = 1 it is complete, which is also the reduced-motion and stepped view.
 */

type V = CSSProperties & Record<string, string | number>;
const on = (p: number, a: number) => p >= a || undefined;

function Check() {
  return (
    <svg viewBox="0 0 16 16" className={s.ico} aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}
function Cross() {
  return (
    <svg viewBox="0 0 16 16" className={s.ico} aria-hidden="true">
      <path d="M8 3.5v5.5M8 11.6v.4" />
    </svg>
  );
}

function segLen(body: Seg[]) {
  return body.reduce<number>((a, g) => a + (typeof g === "string" ? g.length : 0), 0);
}

export function SceneView({ sc, scene, p }: { sc: Scenario; scene: Scene; p: number }) {
  switch (scene.kind) {
    case "event": {
      const typed = Math.floor(scene.message.length * span(p, 0.42, 0.84));
      const slide = ease(span(p, 0, 0.2));
      return (
        <div className={s.sEvent} style={{ "--slide": 1 - slide } as V}>
          <div className={s.card}>
            <div className={s.cardHead}>
              <Mark logo={scene.logo} mono={scene.mono} size={18} />
              <b>{scene.source}</b>
              <span className={s.ref}>{scene.ref}</span>
              <span className={s.newTag} data-on={on(p, 0.08)}>New</span>
            </div>
            <dl className={s.fields}>
              {scene.fields.map(([k, v], n) => (
                <div key={k} data-on={on(p, 0.14 + n * 0.06)}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className={s.msg} data-on={on(p, 0.4)}>
              <span className={s.msgK}>Message</span>
              <span>
                {scene.message.slice(0, typed)}
                <span className={s.ghost}>{scene.message.slice(typed)}</span>
              </span>
            </p>
          </div>
          <p className={s.foot} data-on={on(p, 0.88)}>
            <i data-ok="" /> {scene.foot}
          </p>
        </div>
      );
    }

    case "classify":
      return (
        <div className={s.sClassify}>
          <ul className={s.labels}>
            {scene.rows.map((r, n) => {
              const a = 0.08 + n * 0.14;
              const f = ease(span(p, a, a + 0.22));
              return (
                <li key={r.k} data-on={on(p, a)}>
                  <span className={s.lk}>{r.k}</span>
                  <span className={s.lv}>{r.v}</span>
                  <span className={s.bar}>
                    <i style={{ transform: `scaleX(${(r.c * f).toFixed(3)})` }} />
                  </span>
                  <span className={s.conf}>{(r.c * f).toFixed(2)}</span>
                </li>
              );
            })}
          </ul>
          <p className={s.route} data-on={on(p, 0.8)}>
            <span>Next</span>
            <b>{scene.route}</b>
          </p>
        </div>
      );

    case "research":
      return (
        <ul className={s.sResearch}>
          {scene.rows.map((r, n) => {
            const a = 0.14 + n * 0.1;
            const found = p >= 0.56 + n * 0.08;
            return (
              <li key={r.t} data-on={on(p, a)} data-found={found || undefined}>
                <span className={s.tile}>
                  <Mark logo={r.logo} mono={r.mono} size={18} />
                </span>
                <span className={s.srcT}>
                  <b>{r.t}</b>
                  <em>{r.app}</em>
                </span>
                <span className={s.srcF}>
                  {found ? (
                    <>
                      <Check />
                      {r.f}
                    </>
                  ) : (
                    <span className={s.reading}>Reading</span>
                  )}
                </span>
              </li>
            );
          })}
          <li className={s.srcSum} data-on={on(p, 0.86)}>
            {scene.rows.length} sources read · nothing written · read-only scopes
          </li>
        </ul>
      );

    case "decide": {
      const vOn = on(p, 0.66);
      return (
        <div className={s.sDecide}>
          <div className={s.evidence}>
            {scene.rules ? (
              <ul className={s.rules}>
                {scene.rules.map((r, n) => (
                  <li key={r.t} data-on={on(p, 0.08 + n * 0.12)} data-ok={r.ok || undefined}>
                    <span className={s.ruleI}>{r.ok ? <Check /> : <Cross />}</span>
                    <span className={s.ruleT}>{r.t}</span>
                    <span className={s.ruleV}>{r.v}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {scene.match ? (
              <table className={s.match}>
                <thead>
                  <tr>
                    {scene.match.cols.map((c) => (
                      <th key={c} scope="col">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {scene.match.rows.map((row, r) => (
                    <tr key={row[0]} data-on={on(p, 0.08 + r * 0.12)}>
                      {row.map((cell, c) => {
                        const flag = scene.match!.flag.some(([fr, fc]) => fr === r && fc === c) && p >= 0.5;
                        return c === 0 ? (
                          <th key={c} scope="row">{cell}</th>
                        ) : (
                          <td key={c} data-flag={flag || undefined} data-ok={(p >= 0.5 && !scene.match!.flag.some(([fr]) => fr === r)) || undefined}>
                            {cell}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            {scene.drivers ? (
              <div className={s.drivers}>
                <p className={s.drvNote} data-on={on(p, 0.04)}>{scene.driversNote}</p>
                <ul>
                  {scene.drivers.map((d, n) => {
                    const max = Math.max(...scene.drivers!.map((x) => Math.abs(x.v)));
                    const g = ease(span(p, 0.1 + n * 0.1, 0.36 + n * 0.1));
                    return (
                      <li key={d.k} data-neg={d.v < 0 || undefined} data-on={on(p, 0.1 + n * 0.1)}>
                        <span className={s.drvK}>{d.k}</span>
                        <span className={s.drvTrack}>
                          <i style={{ "--w": ((Math.abs(d.v) / max) * g).toFixed(3) } as V} />
                        </span>
                        <span className={s.drvV}>{d.v > 0 ? `+${d.v}` : `−${Math.abs(d.v)}`}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>
          <div className={s.verdict} data-on={vOn} data-tone={scene.tone ?? "ok"}>
            <p className={s.vLabel}>Decision</p>
            <p className={s.vText}>{scene.verdict}</p>
            <p className={s.vAction} data-on={on(p, 0.76)}>{scene.action}</p>
            <p className={s.vWhy} data-on={on(p, 0.84)}>{scene.why}</p>
          </div>
        </div>
      );
    }

    case "call": {
      const sending = p >= 0.6 && p < 0.72;
      const back = p >= 0.72;
      return (
        <div className={s.sCall}>
          <div className={s.action} data-state={back ? "ok" : sending ? "send" : "wait"}>
            <div className={s.actHead}>
              <span className={s.tile}>
                <Mark logo={scene.logo} mono={scene.mono} size={18} />
              </span>
              <span className={s.actT}>
                <em>{scene.tool}</em>
                <b>{scene.action}</b>
              </span>
              <span className={s.typedTag}>Typed · validated</span>
            </div>
            <dl className={s.actFields}>
              {scene.fields.map(([k, v], n) => (
                <div key={k} data-on={on(p, 0.1 + n * 0.11)}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className={s.actFoot}>
              {back ? (
                <>
                  <span className={s.status}>{scene.status}</span>
                  <span className={s.actRes}>{scene.result}</span>
                  <span className={s.ms}>{scene.ms} ms</span>
                </>
              ) : sending ? (
                <span>Sending the request…</span>
              ) : (
                <span>Composing the request</span>
              )}
              <i className={s.sendBar} style={{ transform: `scaleX(${ease(span(p, 0.6, 0.72)).toFixed(3)})` }} />
            </div>
          </div>
        </div>
      );
    }

    case "draft": {
      const total = segLen(scene.body);
      const typing = p > 0.08 && p < 0.8;
      // Split the body into what is typed so far and what is still to come.
      const parts: { n: number; vis: string; rest: string; cite?: number }[] = [];
      let left = Math.floor(total * span(p, 0.08, 0.8));
      scene.body.forEach((g, n) => {
        if (typeof g !== "string") {
          if (left > 0) parts.push({ n, vis: "", rest: "", cite: g.cite });
          return;
        }
        const vis = g.slice(0, Math.max(0, left));
        left -= g.length;
        parts.push({ n, vis, rest: g.slice(vis.length) });
      });
      const shownCites = Math.max(0, ...parts.map((x) => x.cite ?? 0));
      // The evidence the writer works from: each citation's source, pulled in first, marked once cited.
      const sys = [sc.nodes.src, ...sc.nodes.tools];
      const sources = scene.cites.map((c) => {
        const [app, ...rest] = c.includes(" · ") ? c.split(" · ") : [c.split(" › ")[0], c.split(" › ").slice(1).join(" › ")];
        const node = sys.find((n) => n.name === app || n.short === app);
        return { c, app, fact: rest.join(" · "), logo: node?.logo, mono: node ? node.mono : app.slice(0, 2) };
      });
      return (
        <div className={s.sDraft} data-doc={scene.doc}>
          <div className={s.doc}>
            <dl className={s.docHead}>
              {scene.head.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className={s.docBody}>
              {parts.map((x) =>
                x.cite ? (
                  <sup key={x.n} className={s.cite}>
                    {x.cite}
                  </sup>
                ) : (
                  <span key={x.n}>
                    {x.vis}
                    <span className={s.skel}>{x.rest}</span>
                  </span>
                ),
              )}
              {typing ? <span className={s.caret} /> : null}
            </p>
          </div>
          <div className={s.srcs}>
            <p className={s.srcsK}>Evidence the writer cites</p>
            <ol>
              {sources.map((x, n) => {
                const cited = n < shownCites;
                return (
                  <li key={x.c} data-on={on(p, 0.02 + n * 0.05)} data-cited={cited || undefined}>
                    <span className={s.tile}>
                      <Mark logo={x.logo} mono={x.mono} size={16} />
                    </span>
                    <span className={s.srcBody}>
                      <em>{x.app}</em>
                      <b>{x.fact}</b>
                    </span>
                    <span className={s.srcState}>
                      {cited ? "Cited" : "Pulled"} <i>{n + 1}</i>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
          <ul className={s.checksRow} data-on={on(p, 0.04)}>
            <li className={s.checksK}>Checks</li>
            {scene.checks.map((c, n) => {
              const ok = p >= 0.84 + n * 0.05;
              return (
                <li key={c} data-ok={ok || undefined}>
                  {ok ? <Check /> : <i />}
                  {c}
                </li>
              );
            })}
          </ul>
        </div>
      );
    }

    case "approve": {
      const waited = scene.wait * span(p, 0.18, APPROVED_AT);
      const ok = p >= APPROVED_AT;
      // The writes this approval releases: every system the later stages write to.
      const j = sc.stages.findIndex((x) => x.scene === scene);
      const sys = [sc.nodes.src, ...sc.nodes.tools];
      const held = [...new Set(sc.stages.slice(j + 1).flatMap((x) => x.moves.filter((m) => m.from !== VERIFIER && m.kind !== "ok").map((m) => m.to)))]
        .map((id) => sys.find((n) => n.id === id))
        .filter((n) => n !== undefined);
      return (
        <div className={s.sApprove} data-ok={ok || undefined}>
          <div className={s.ask} data-on={on(p, 0.04)}>
            <div className={s.askHead}>
              <span className={s.avatarL}>{scene.initials}</span>
              <span>
                <b>{scene.person}</b>
                <em>{ok ? `Replied after ${human(scene.wait)}` : `Waiting ${mmss(waited)}`}</em>
              </span>
              <span className={s.askState}>{ok ? "Approved" : "Needs your OK"}</span>
            </div>
            <p className={s.askQ}>{scene.ask}</p>
            <ul className={s.askD}>
              {scene.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <div className={s.askBtns}>
              <span className={s.fakeBtn} data-primary="" data-pressed={on(p, APPROVED_AT - 0.03)}>
                Approve
              </span>
              <span className={s.fakeBtn}>Edit first</span>
              <span className={s.fakeBtn}>Decline</span>
            </div>
          </div>
          <div className={s.held} data-ok={ok || undefined} data-on={on(p, 0.12)}>
            <p className={s.heldK}>{ok ? "Released through the permission boundary" : "Held at the permission boundary until a person approves"}</p>
            <ul>
              {held.map((n) => (
                <li key={n.id}>
                  <Mark logo={n.logo} mono={n.mono} size={14} />
                  {n.short ?? n.name}
                </li>
              ))}
            </ul>
          </div>
          <p className={s.stamp} data-on={on(p, APPROVED_AT + 0.03)}>
            <Check />
            {scene.result} · recorded to the run
          </p>
        </div>
      );
    }

    case "review":
      return (
        <div className={s.sReview}>
          <p className={s.claim} data-flag={on(p, 0.3)} data-gone={on(p, 0.72)}>
            {scene.claim}
          </p>
          <div className={s.thread}>
            <div className={s.bubble} data-on={on(p, 0.34)} data-tone="warn">
              <b>{scene.from}</b>
              <span>{scene.note}</span>
            </div>
            <div className={s.bubble} data-on={on(p, 0.6)}>
              <b>{scene.to}</b>
              <span>{scene.fix}</span>
            </div>
          </div>
          <p className={s.foot} data-on={on(p, 0.9)}>
            <i data-ok="" /> Draft v2 · every claim sourced · returned to the run
          </p>
        </div>
      );

    case "send":
      return (
        <ul className={s.sSend}>
          {scene.msgs.map((m, n) => {
            const a = 0.3 + n * 0.28;
            const deliv = p >= a + 0.14;
            return (
              <li key={m.app + m.to} data-on={on(p, a)} data-app={m.app}>
                <span className={s.tile}>
                  <Mark logo={m.logo} mono={m.mono} size={18} />
                </span>
                <span className={s.msgBody}>
                  <span className={s.msgTo}>
                    <b>{m.app}</b> → {m.to}
                  </span>
                  <span className={s.msgT}>{m.t}</span>
                  <span className={s.msgMeta} data-ok={deliv || undefined}>
                    {deliv ? (
                      <>
                        <Check />
                        {m.meta}
                      </>
                    ) : (
                      "Sending…"
                    )}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      );

    case "update": {
      let row = 0;
      return (
        <div className={s.sUpdate} data-n={scene.records.length}>
          {scene.records.map((r, rn) => (
            <div key={r.t} className={s.record} data-on={on(p, 0.06 + rn * 0.1)}>
              <div className={s.recHead}>
                <Mark logo={r.logo} mono={r.mono} size={16} />
                <b>{r.t}</b>
                <span className={s.ref}>{r.id}</span>
              </div>
              <ul className={s.diff}>
                {r.fields.map(([k, a, b]) => {
                  const at0 = fieldAt(row++);
                  const changed = p >= at0;
                  const flash = p >= at0 && p < at0 + 0.16;
                  return (
                    <li key={k} data-changed={changed || undefined} data-flash={flash || undefined}>
                      <span className={s.dk}>{k}</span>
                      <span className={s.dv}>
                        <s>{a}</s>
                        <span className={s.arrow}>→</span>
                        <b>{changed ? b : a === "—" ? "…" : a}</b>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      );
    }

    case "verify":
      return (
        <ul className={s.sVerify}>
          {scene.checks.map((c, n) => {
            const a = checkAt(n);
            const state = p >= a + 0.08 ? "ok" : p >= a ? "run" : "wait";
            return (
              <li key={c.t} data-state={state}>
                <span className={s.vI}>{state === "ok" ? <Check /> : <i />}</span>
                <span className={s.vT}>{c.t}</span>
                <span className={s.vP}>{state === "wait" ? "Queued" : state === "run" ? "Checking" : (c.probe.split("→")[1] ?? "passed").trim()}</span>
              </li>
            );
          })}
        </ul>
      );

    case "outcome": {
      const t = tally(sc, sc.stages.length - 1, 1);
      const last = sc.stages[sc.stages.length - 1].at;
      return (
        <div className={s.sOutcome}>
          <ul className={s.landed}>
            {scene.landed.map((l, n) => (
              <li key={l.t} data-on={on(p, 0.04 + n * 0.08)}>
                <span className={s.tile}>
                  <Mark logo={l.logo} mono={l.mono} size={20} />
                </span>
                <span className={s.landT}>
                  <em>{l.app}</em>
                  <b>{l.t}</b>
                  <span>{l.d}</span>
                </span>
                <span className={s.landRef}>{l.ref}</span>
              </li>
            ))}
          </ul>
          <dl className={s.receipt} data-on={on(p, 0.42)}>
            <div>
              <dt>Run</dt>
              <dd>{sc.runId}</dd>
            </div>
            <div>
              <dt>Stages</dt>
              <dd>{sc.stages.length}</dd>
            </div>
            <div>
              <dt>Tool calls</dt>
              <dd>{t.calls}</dd>
            </div>
            <div>
              <dt>Approvals</dt>
              <dd>{t.approvals}</dd>
            </div>
            <div>
              <dt>Checks passed</dt>
              <dd>
                {t.checks} of {t.checksAll}
              </dd>
            </div>
            <div>
              <dt>Elapsed</dt>
              <dd>{human(last)}</dd>
            </div>
          </dl>
        </div>
      );
    }
  }
}
