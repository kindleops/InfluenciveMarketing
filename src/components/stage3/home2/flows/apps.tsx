import { memo, type CSSProperties } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { Screen, Step, Sys, Tone } from "./data";
import a from "./apps.module.css";

/*
 * The tools a flow touches, drawn as convincing application previews in the
 * Phase II material: obsidian glass, titanium hairlines, the owner's mark as
 * the only brand colour. Each renderer is a pure function of `lp`, the
 * step's local progress (0 = before the event arrives, 1 = landed), so the
 * still state is simply lp = 1. Illustrative recreations, not screenshots.
 */

export function Mark({ sys, size = 16 }: { sys: Sys; size?: number }) {
  if (sys.logo) return <BrandLogo slug={sys.logo} size={size} className={a.logo} />;
  return (
    <span className={a.mono} data-ai={sys.mono === "AI" || undefined} style={{ "--s": `${size + 4}px` } as CSSProperties}>
      {sys.mono}
    </span>
  );
}

const on = (lp: number, x: number) => lp >= x;
/** Text that types itself between lp a and b. */
function typed(text: string, lp: number, x0: number, x1: number) {
  if (lp >= x1) return text;
  if (lp <= x0) return "";
  return text.slice(0, Math.ceil(((lp - x0) / (x1 - x0)) * text.length));
}
function Badge({ tone = "muted", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span className={a.badge} data-tone={tone}>
      {children}
    </span>
  );
}

function Body({ sc, lp }: { sc: Screen; lp: number }) {
  switch (sc.t) {
    case "order":
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.h}>Order {sc.ref}</b>
            {on(lp, 0.3) && <Badge tone="ok">Paid</Badge>}
            <Badge tone={sc.tracking ? "info" : "warn"}>{sc.tracking ? "Shipped" : "Unfulfilled"}</Badge>
          </div>
          <p className={a.sub}>{sc.customer}</p>
          {!sc.tracking && (
            <ul className={a.lines}>
              {sc.items.map(([name, price], i) => (
                <li key={name} data-in={on(lp, 0.2 + i * 0.14) || undefined}>
                  <span className={a.thumb} aria-hidden="true" />
                  <span className={a.grow}>{name}</span>
                  <span className={a.num}>{price}</span>
                </li>
              ))}
              <li className={a.total} data-in={on(lp, 0.62) || undefined}>
                <span className={a.grow}>Total</span>
                <span className={a.num}>{sc.total}</span>
              </li>
            </ul>
          )}
          {sc.tracking && (
            <ol className={a.track}>
              {sc.tracking.map(([when, what], i) => {
                const last = i === sc.tracking!.length - 1;
                return (
                  <li key={what} data-in={on(lp, 0.15 + i * 0.12) || last || undefined} data-tone={last ? (on(lp, 0.8) ? "warn" : "muted") : "ok"}>
                    <i />
                    <span className={a.grow}>{last && !on(lp, 0.8) ? "Fetching latest scan…" : what}</span>
                    <span className={a.num}>{last && !on(lp, 0.8) ? "" : when}</span>
                  </li>
                );
              })}
            </ol>
          )}
          {sc.toast && (
            <span className={a.toast} data-in={(on(lp, 0.08) && !on(lp, 0.9)) || undefined}>
              <i data-tone="ok" />
              {sc.toast}
            </span>
          )}
        </div>
      );

    case "payment":
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.big}>{sc.amount}</b>
            <span className={a.dim}>USD</span>
            <Badge tone={on(lp, 0.4) ? "ok" : "muted"}>{on(lp, 0.4) ? "Succeeded" : "Pending"}</Badge>
          </div>
          <p className={a.sub}>
            {sc.customer} · <span className={a.code}>{sc.id}</span>
          </p>
          <ol className={a.track}>
            {[
              ["Payment authorized", 0.15],
              ["Payment captured", 0.4],
              ["Payout scheduled", 0.65],
            ].map(([t, x]) => (
              <li key={t as string} data-in={on(lp, x as number) || undefined} data-tone="ok">
                <i />
                <span className={a.grow}>{t}</span>
              </li>
            ))}
          </ol>
          <dl className={a.kv}>
            <dt>Method</dt>
            <dd>{sc.method}</dd>
            <dt>Risk evaluation</dt>
            <dd>{on(lp, 0.55) ? <Badge tone="ok">Normal</Badge> : <span className={a.dim}>Evaluating…</span>}</dd>
          </dl>
        </div>
      );

    case "agent": {
      const decided = on(lp, 0.72);
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.h}>{sc.task}</b>
            <Badge tone="info">Model step</Badge>
          </div>
          <p className={a.input}>
            <span className={a.caret} data-on={(lp > 0 && lp < 0.22) || undefined}>
              {typed(sc.input, lp, 0.02, 0.2)}
            </span>
          </p>
          <ul className={a.reasons}>
            {sc.reasons.map((r, i) => (
              <li key={r} data-in={on(lp, 0.26 + i * 0.13) || undefined}>
                {r}
              </li>
            ))}
          </ul>
          <div className={a.fork} data-decided={decided || undefined}>
            {sc.options.map((o, i) => (
              <span key={o} className={a.option} data-chosen={(decided && i === 0) || undefined} data-dropped={(decided && i === 1) || undefined}>
                <small>{decided ? (i === 0 ? "Chosen" : "Not taken") : "Option"}</small>
                {o}
              </span>
            ))}
          </div>
          <p className={a.score} data-in={decided || undefined}>
            <span className={a.code}>{sc.score[0]}</span> {sc.score[1]}
          </p>
        </div>
      );
    }

    case "ledger":
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.h}>{sc.doc}</b>
            {on(lp, 0.86) && <Badge tone="ok">Saved</Badge>}
          </div>
          <p className={a.sub}>{sc.party}</p>
          <ul className={a.lines} data-dense="">
            {sc.lines.map(([name, amt], i) => (
              <li key={name} data-in={on(lp, 0.06 + i * 0.06) || undefined}>
                <span className={a.grow}>{name}</span>
                <span className={a.num}>{amt}</span>
              </li>
            ))}
            <li className={a.total} data-in={on(lp, 0.3) || undefined}>
              <span className={a.grow}>Total</span>
              <span className={a.num}>{sc.total}</span>
            </li>
          </ul>
          <div className={a.actions}>
            <span className={a.dim}>{sc.terms}</span>
            <span className={a.btn} data-state={on(lp, 0.86) ? "done" : on(lp, 0.25) ? "busy" : undefined}>
              {on(lp, 0.86) ? "Saved" : on(lp, 0.25) ? "Saving…" : "Save and close"}
            </span>
          </div>
        </div>
      );

    case "email": {
      const sent = sc.folder === "Sent";
      return (
        <div className={a.pad}>
          <dl className={a.mailHead}>
            <dt>From</dt>
            <dd>{sc.from}</dd>
            <dt>To</dt>
            <dd>{sc.to}</dd>
          </dl>
          <b className={a.h}>{sc.subject}</b>
          <div className={a.mailBody}>
            {sc.body.map((line, i) => (
              <p key={i}>{sent ? typed(line, lp, 0.05 + i * 0.2, 0.22 + i * 0.22) : line}</p>
            ))}
          </div>
          <div className={a.actions}>
            {sc.attach && (
              <span className={a.file} data-in={(sent ? on(lp, 0.5) : true) || undefined}>
                <i aria-hidden="true">PDF</i>
                {sc.attach}
                {sent && <small>generated</small>}
              </span>
            )}
            {sent ? (
              <span className={a.btn} data-state={on(lp, 0.8) ? "done" : undefined}>
                {on(lp, 0.8) ? "Sent" : "Send"}
              </span>
            ) : (
              <Badge tone={on(lp, 0.5) ? "info" : "muted"}>{on(lp, 0.5) ? "Picked up" : "Inbox"}</Badge>
            )}
          </div>
        </div>
      );
    }

    case "chat": {
      const wait = sc.approver && !on(lp, 0.78);
      return (
        <div className={a.pad}>
          <p className={a.channel}># {sc.channel}</p>
          <div className={a.msg} data-in={on(lp, 0.08) || undefined}>
            <span className={a.avatar} aria-hidden="true">
              A
            </span>
            <div className={a.msgBody}>
              <p className={a.who}>
                Automation <Badge>App</Badge>
              </p>
              <p className={a.text}>{sc.text}</p>
              {sc.quote && <p className={a.quote}>{sc.quote}</p>}
              {sc.fields && (
                <dl className={a.fields}>
                  {sc.fields.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {sc.approver && (
                <div className={a.approve}>
                  {wait ? (
                    <>
                      <span className={a.btn} data-state={on(lp, 0.66) ? "press" : undefined}>
                        Approve
                      </span>
                      <span className={a.btn} data-ghost="">
                        Edit
                      </span>
                      <span className={a.waiting}>Waiting on {sc.approver}</span>
                    </>
                  ) : (
                    <span className={a.approved}>Approved by {sc.approver}</span>
                  )}
                </div>
              )}
            </div>
          </div>
          {!sc.approver && on(lp, 0.6) && <p className={a.react}>Posted · 2 people reacted</p>}
        </div>
      );
    }

    case "form":
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.h}>{sc.title}</b>
            {on(lp, 0.7) && <Badge tone="ok">Submitted</Badge>}
          </div>
          <ol className={a.answers}>
            {sc.answers.map(([q, ans], i) => (
              <li key={q} data-in={on(lp, 0.1 + i * 0.14) || undefined}>
                <span>
                  {i + 1} → {q}
                </span>
                <b>{ans}</b>
              </li>
            ))}
          </ol>
        </div>
      );

    case "crm":
      return (
        <div className={a.pad}>
          <div className={a.record}>
            <span className={a.avatar} data-big="" aria-hidden="true">
              {sc.name
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </span>
            <div>
              <b className={a.h}>{sc.name}</b>
              <p className={a.sub}>{sc.sub}</p>
            </div>
          </div>
          {sc.dupe && (
            <p className={a.banner} data-tone={on(lp, 0.72) ? "ok" : "warn"} data-in={on(lp, 0.2) || undefined}>
              {on(lp, 0.72) ? "Merged into contact 88213 · 1 duplicate removed" : sc.dupe}
            </p>
          )}
          {sc.stages && (
            <ol className={a.stages}>
              {sc.stages.map((st, i) => (
                <li key={st} data-on={(i === 0 && on(lp, 0.55)) || undefined}>
                  {st}
                </li>
              ))}
            </ol>
          )}
          <dl className={a.kv}>
            {sc.props.map(([k, v], i) => (
              <div key={k} className={a.kvRow} data-in={on(lp, 0.12 + i * 0.1) || undefined}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {sc.attach && (
            <span className={a.file} data-in={on(lp, 0.4) || undefined}>
              <i aria-hidden="true">PDF</i>
              {sc.attach}
              <small>generated</small>
            </span>
          )}
        </div>
      );

    case "calendar": {
      const moved = on(lp, 0.55);
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.h}>{sc.day}</b>
            <span className={a.dim}>Day view</span>
          </div>
          <div className={a.cal}>
            {["9:00", "9:30", "10:00", "10:30", "11:00", "11:30"].map((h) => (
              <span key={h} className={a.hour}>
                {h}
              </span>
            ))}
            <span className={a.busy}>{sc.busy}</span>
            <span
              className={a.event}
              data-in={on(lp, 0.12) || undefined}
              data-state={moved ? (on(lp, 0.8) ? "set" : "moving") : on(lp, 0.28) ? "conflict" : "draft"}
              style={{ "--row": moved ? 3 : 2 } as CSSProperties}
            >
              <b>{sc.title}</b>
              <small>{moved ? `${sc.slot} – 11:00 · ${sc.who}` : on(lp, 0.28) ? "10:00 conflicts with Pipeline review" : "Finding a slot…"}</small>
            </span>
          </div>
        </div>
      );
    }

    case "ticket":
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.h}>{sc.subject}</b>
            <Badge tone={sc.solved && on(lp, 0.6) ? "ok" : "warn"}>{sc.solved && on(lp, 0.6) ? "Solved" : "Open"}</Badge>
          </div>
          <p className={a.sub}>
            Ticket {sc.id} · {sc.requester} · via email
          </p>
          <div className={a.bubble} data-in={on(lp, sc.reply ? 0 : 0.15) || undefined}>
            <b>{sc.requester}</b>
            {sc.message}
          </div>
          {sc.reply && (
            <div className={a.bubble} data-us="" data-in="">
              <b>Public reply · approved</b>
              {sc.reply}
            </div>
          )}
          {!sc.reply && (
            <div className={a.tags} data-in={on(lp, 0.75) || undefined}>
              <Badge tone="info">late_delivery</Badge>
              <Badge>medium</Badge>
            </div>
          )}
        </div>
      );

    case "doc":
      return (
        <div className={a.pad}>
          <p className={a.crumb}>{sc.path}</p>
          <b className={a.docTitle}>{sc.title}</b>
          <ol className={a.blocks}>
            {sc.blocks.map((b, i) => {
              const k = sc.hl.indexOf(i);
              return (
                <li key={i} data-hl={(k >= 0 && on(lp, 0.35 + k * 0.2)) || undefined}>
                  <span className={a.code}>§{i + 1}</span>
                  {b}
                </li>
              );
            })}
          </ol>
        </div>
      );

    case "table":
      return (
        <div className={a.pad} data-app={sc.app}>
          <div className={a.titleRow}>
            <b className={a.h}>{sc.title}</b>
            <span className={a.dim}>{sc.app === "sheets" ? "Sheet 1" : "Grid view"}</span>
          </div>
          <div className={a.grid} style={{ "--cols": sc.cols.length } as CSSProperties}>
            {sc.cols.map((c) => (
              <span key={c} className={a.th}>
                {c}
              </span>
            ))}
            {sc.rows.map((r, ri) => {
              const shown = sc.append && ri === sc.rows.length - 1 ? on(lp, 0.45) : on(lp, 0.08 + ri * 0.08);
              const hl = ri === sc.hl && on(lp, sc.append ? 0.45 : 0.5);
              return r.map((cell, ci) => (
                <span
                  key={`${ri}-${ci}`}
                  className={a.td}
                  data-in={shown || undefined}
                  data-hl={hl || undefined}
                  data-bad={(sc.bad && sc.bad[0] === ri && sc.bad[1] === ci && on(lp, 0.6)) || undefined}
                  data-ok={(!sc.append && ci === r.length - 1 && cell === "Yes" && on(lp, 0.3 + ri * 0.08)) || undefined}
                >
                  {cell}
                </span>
              ));
            })}
          </div>
        </div>
      );

    case "chart": {
      const max = Math.max(...sc.series);
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.h} data-mono="">
              {sc.issue}
            </b>
          </div>
          <p className={a.sub}>{sc.where}</p>
          <div className={a.bars}>
            {sc.series.map((v, i) => (
              <i key={i} data-hot={v > 20 || undefined} style={{ "--h": on(lp, (i / sc.series.length) * 0.7) ? v / max : 0.02 } as CSSProperties} />
            ))}
          </div>
          <div className={a.actions}>
            <span className={a.dim}>Events, last 15 min</span>
            {on(lp, 0.45) && <Badge tone="bad">412 events · 5 min · alert</Badge>}
          </div>
        </div>
      );
    }

    case "commits":
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.h}>{sc.repo}</b>
            <span className={a.dim}>main · deploys since 14:00</span>
          </div>
          <ul className={a.commits}>
            {sc.items.map(([sha, msg, team], i) => (
              <li key={sha} data-in={on(lp, 0.1 + i * 0.12) || undefined} data-suspect={(i === sc.suspect && on(lp, 0.6)) || undefined}>
                <span className={a.code}>{sha}</span>
                <span className={a.grow}>{msg}</span>
                {i === sc.suspect && on(lp, 0.6) ? <Badge tone="warn">Suspect</Badge> : <span className={a.dim}>{team}</span>}
              </li>
            ))}
          </ul>
        </div>
      );

    case "issue":
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <span className={a.code}>{sc.key}</span>
            <Badge tone={on(lp, 0.5) ? "bad" : "muted"}>{on(lp, 0.5) ? "Urgent" : "No priority"}</Badge>
            <span className={a.dim}>{sc.team}</span>
          </div>
          <b className={a.docTitle}>{typed(sc.title, lp, 0.04, 0.3)}</b>
          <ul className={a.issueBody}>
            {sc.body.map((b, i) => (
              <li key={i} data-in={on(lp, 0.35 + i * 0.12) || undefined}>
                {b}
              </li>
            ))}
          </ul>
          <div className={a.tags} data-in={on(lp, 0.7) || undefined}>
            {sc.labels.map((l) => (
              <Badge key={l}>{l}</Badge>
            ))}
          </div>
        </div>
      );

    case "pager":
      return (
        <div className={a.pad}>
          <div className={a.titleRow}>
            <b className={a.h}>{sc.title}</b>
            <Badge tone={on(lp, 0.85) ? "ok" : "bad"}>{on(lp, 0.85) ? "Acknowledged" : "Triggered"}</Badge>
          </div>
          <p className={a.sub}>Service · {sc.service} · high urgency</p>
          <ol className={a.track} data-roomy="">
            {sc.steps.map(([when, what, tone], i) => (
              <li key={i} data-in={on(lp, [0.1, 0.42, 0.55, 0.85][i] ?? 0.9) || undefined} data-tone={tone}>
                <i />
                <span className={a.grow}>{what}</span>
                <span className={a.num}>{when}</span>
              </li>
            ))}
          </ol>
        </div>
      );
  }
}

function crumbOf(sc: Screen): string {
  switch (sc.t) {
    case "order": return `Orders / ${sc.ref}`;
    case "payment": return "Payments / Charge";
    case "agent": return "Run / model step";
    case "ledger": return sc.doc.startsWith("Bill") ? "Expenses / Bills" : "Sales / Receipts";
    case "email": return sc.folder;
    case "chat": return `#${sc.channel}`;
    case "form": return "Responses";
    case "crm": return sc.kind === "Deal" ? "Deals" : "Contacts";
    case "calendar": return "Calendar";
    case "ticket": return `Tickets / ${sc.id}`;
    case "doc": return sc.path;
    case "table": return sc.title;
    case "chart": return "Issues / checkout-api";
    case "commits": return "Commits";
    case "issue": return `${sc.team} / ${sc.key}`;
    case "pager": return "Incidents";
  }
}

export type WinState = "idle" | "live" | "error" | "person" | "done";

/** One application window. Memoised on its discrete state: the camera moves every frame, the window only when its own step does. */
export const AppWindow = memo(function AppWindow({ step, lp, state, echo }: { step: Step; lp: number; state: WinState; echo?: string }) {
  const sc = step.screen;
  const err = step.error;
  const errOn = !!err && lp >= 0.26 && lp < 0.58;
  const fixed = !!err && lp >= 0.58;
  const status =
    state === "idle" ? "Waiting" : state === "done" ? "Done" : state === "error" ? "Retrying" : state === "person" ? "Awaiting a person" : step.kind === "ai" ? "Deciding" : "Working";
  return (
    <div className={a.win} data-state={state} data-kind={step.kind}>
      <div className={a.bar}>
        <Mark sys={step.sys} />
        <b>{step.sys.name}</b>
        <span className={a.crumbBar}>{crumbOf(sc)}</span>
        <span className={a.status} data-state={state}>
          <i />
          {status}
        </span>
      </div>
      <div className={a.content}>
        <Body sc={sc} lp={lp} />
        {err && (
          <div className={a.err} data-on={errOn || undefined} data-fixed={fixed || undefined} data-routed={(fixed && err.routed) || undefined}>
            {fixed ? (
              <>
                <i data-tone={err.routed ? "warn" : "ok"} />
                {err.routed ? "Routed" : "Recovered"} · {err.fix}
              </>
            ) : (
              <>
                <i data-tone="bad" />
                <b>{err.what}</b>
                <span className={a.errBar} style={{ "--p": Math.min(1, Math.max(0, (lp - 0.26) / 0.32)) } as CSSProperties} />
              </>
            )}
          </div>
        )}
      </div>
      <div className={a.foot}>
        <span className={a.code}>{step.action}</span>
        {echo ? (
          <span className={a.echo}>
            <i />
            {echo}
          </span>
        ) : null}
      </div>
    </div>
  );
});
