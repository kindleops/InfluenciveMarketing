"use client";

import { useRef, type CSSProperties } from "react";
import { Cursor } from "../Cursor";
import { useFilm } from "../film";
import { Browser, Mark, PlayButton, Tick } from "../Parts";
import s from "./queue.module.css";

/*
 * /automate: a support queue worked by an agent, with a person where it
 * matters. Three surfaces at once: the help desk's open view on Zendesk,
 * the agent's run on the ticket in hand (the order looked up on Shopify,
 * the policy read in Notion, the reply drafted), and the approval in
 * Slack for the one step it may not take alone, a refund over the limit.
 * The support lead approves, the refund and the reply go out, the ticket
 * closes, and the next one, a wholesale inquiry, goes to a person because
 * it is outside the agent's rules.
 *
 * Tidewick is invented (tidewick.example), as are its customers. The first
 * frame is complete; the film plays once, then rests.
 */

type Row = { id: string; who: string; subject: string; tag: string; at: number; status: string[] };
/* Each ticket's status by beat: the last entry whose beat has been reached. */
const ROWS: Row[] = [
  { id: "4468", who: "Anjali N.", subject: "Where is my order?", tag: "Order status", at: 0, status: ["Solved"] },
  { id: "4469", who: "Marcus L.", subject: "Change shipping address", tag: "Address change", at: 0, status: ["Solved"] },
  { id: "4471", who: "Ivy C.", subject: "Candle arrived cracked", tag: "Damaged item", at: 0, status: ["Open", "", "", "", "", "Solved"] },
  { id: "4472", who: "Ferrowell Market", subject: "Wholesale pricing for 40 stores", tag: "Wholesale lead", at: 6, status: ["New", "", "", "", "", "", "With a person"] },
  { id: "4473", who: "Dee R.", subject: "Scent for a small bedroom?", tag: "", at: 9, status: ["New"] },
  { id: "4474", who: "Tom B.", subject: "Discount code not working", tag: "", at: 9, status: ["New"] },
];
const statusAt = (r: Row, b: number) => {
  let v = r.status[0];
  r.status.forEach((x, i) => {
    if (x && b >= i) v = x;
  });
  return v;
};

// Stages: 0 read · 1 order found · 2 policy read · 3 drafted, approval asked · 4 approved · 5 refunded and replied · 6 next ticket handed over.
// The film opens at stage 3, the agent's work done and the approval waiting, so the first frame is complete.
const FIRST = 3;
const DELAYS = [1000, 900, 1100] as const;

const STEPS = [
  { at: 0, tool: "Zendesk", mark: "zendesk", title: "Read ticket #4471", detail: "Damaged on arrival · photo attached" },
  { at: 1, tool: "Shopify", mark: "shopify", title: "Found order #10482", detail: "Cedar & Smoke candle, 8 oz · delivered Dec 14" },
  { at: 2, tool: "Notion", mark: "notion", title: "Read the returns policy", detail: "Damaged items: refund or replace · refunds over $50 need a person" },
  { at: 3, tool: "Agent", mark: undefined, title: "Drafted the reply and a $64.00 refund", detail: "Refund is over the limit: asked Odette in Slack" },
  { at: 4, tool: "Slack", mark: "slack", title: "Approved by Odette", detail: "Support lead · 41 seconds" },
  { at: 5, tool: "Shopify", mark: "shopify", title: "Refunded $64.00 and replied", detail: "Ticket solved · reply sent from Zendesk" },
] as const;

export function QueueScene() {
  const film = useFilm(DELAYS);
  const scene = useRef<HTMLDivElement>(null);
  const b = film.beat + FIRST;
  const solved = ROWS.filter((r) => statusAt(r, b) === "Solved").length;
  const handed = ROWS.filter((r) => statusAt(r, b) === "With a person").length;
  const cursor = b === 3 ? "approve" : null;
  const current = b >= 6 ? "4472" : "4471";

  return (
    <figure className={s.figure}>
      <div
        ref={(el) => {
          scene.current = el;
          film.ref(el);
        }}
        className={s.scene}
        data-beat={b}
        role="img"
        aria-label="A support queue worked by an agent: it reads a damaged-item ticket, finds the order in Shopify, reads the returns policy in Notion and drafts a refund; the refund is over its limit, so the support lead approves it in Slack; the refund and reply go out and the ticket is solved. The next ticket, a wholesale inquiry, goes to a person."
      >
        {/* ---- Zendesk: the open view ---------------------------------- */}
        <Browser className={s.desk} url="tidewick.zendesk.com/agent/filters/open" mark="zendesk">
          <div className={s.zd}>
            <nav className={s.zdRail} aria-hidden="true">
              <span className={s.zdLogo}>
                <Mark slug="zendesk" size={16} />
              </span>
              <i data-on="" />
              <i />
              <i />
              <i />
            </nav>
            <div className={s.zdMain}>
              <div className={s.zdHead}>
                <p className={s.zdTitle}>Open tickets</p>
                <p>
                  <span>
                    <b>{solved}</b> solved by the agent
                  </span>
                  <span>
                    <b>{handed}</b> with a person
                  </span>
                </p>
              </div>
              <ul role="list" className={s.tickets}>
                {ROWS.map((r) => {
                  const st = statusAt(r, b);
                  return (
                    <li key={r.id} className={s.ticket} data-current={r.id === current || undefined} data-solved={st === "Solved" || undefined}>
                      <span className={s.tStatus} data-s={st}>
                        {st}
                      </span>
                      <span className={s.tText}>
                        <b>{r.subject}</b>
                        <span>
                          #{r.id} · {r.who}
                          {r.tag && (
                            <span className={s.tTag} data-on={b >= r.at || undefined}>
                              {r.tag}
                            </span>
                          )}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </Browser>

        {/* ---- The agent's run ----------------------------------------- */}
        <div className={s.run}>
          <div className={s.runHead}>
            <p>
              <b>Support agent</b>
              <span>{b >= 6 ? "Ticket #4472 · Wholesale pricing" : "Ticket #4471 · Candle arrived cracked"}</span>
            </p>
            <span className={s.runState} data-s={b >= 6 ? "handed" : b === 3 ? "waiting" : b >= 5 ? "done" : "working"}>
              {b >= 6 ? "Handed to a person" : b === 3 ? "Waiting for approval" : b >= 5 ? "Done" : "Working"}
            </span>
          </div>
          {b < 6 ? (
            <div className={s.stepsView}>
            <ol role="list" className={s.steps} style={{ "--shown": STEPS.filter((x) => b >= x.at).length } as CSSProperties}>
              {STEPS.map((x, i) => {
                const done = b > x.at || (b === x.at && i !== 3);
                const shown = b >= x.at;
                return (
                  <li key={x.title} className={s.step} data-shown={shown || undefined} data-wait={i === 3 && b === 3 ? "" : undefined}>
                    <span className={s.stepIcon}>{x.mark ? <Mark slug={x.mark} size={13} /> : <span className={s.agentDot} aria-hidden="true" />}</span>
                    <span className={s.stepText}>
                      <b>{x.title}</b>
                      <span>{x.detail}</span>
                    </span>
                    <span className={s.stepTool}>{shown ? <Tick done={done} /> : null}</span>
                  </li>
                );
              })}
            </ol>
            </div>
          ) : (
            <div className={s.handoff}>
              <p className={s.handTitle}>Outside the agent’s rules: a wholesale lead</p>
              <p className={s.handText}>Forty stores asking for trade pricing. The agent tagged it, wrote a summary and assigned it to the wholesale team. It sent nothing to the customer.</p>
              <dl className={s.handFacts}>
                <div>
                  <dt>Assigned to</dt>
                  <dd>Rafe, wholesale</dd>
                </div>
                <div>
                  <dt>In HubSpot</dt>
                  <dd>New deal · Ferrowell Market</dd>
                </div>
              </dl>
            </div>
          )}
        </div>

        {/* ---- Slack: the approval ------------------------------------- */}
        <div className={s.slack}>
          <div className={s.slHead}>
            <Mark slug="slack" size={14} />
            <b># support-approvals</b>
          </div>
          <div className={s.msg} data-on={b >= 3 || undefined}>
            <span className={s.msgAvatar} aria-hidden="true">
              T
            </span>
            <div className={s.msgBody}>
              <p className={s.msgWho}>
                <b>Tidewick Agent</b> <span className={s.app}>APP</span> <span className={s.time}>10:14 AM</span>
              </p>
              <p className={s.msgText}>
                Refund <b>$64.00</b> to Ivy C. for order #10482? Candle arrived cracked; photo on ticket #4471. Policy allows a refund; the amount is over the $50 limit.
              </p>
              {b >= 4 ? (
                <p className={s.msgDone}>
                  <Tick done /> Approved by Odette
                </p>
              ) : (
                <p className={s.msgActions}>
                  <span className={s.msgApprove} data-at="approve">
                    Approve refund
                  </span>
                  <span className={s.msgBtn}>Edit</span>
                  <span className={s.msgBtn}>Reply myself</span>
                </p>
              )}
            </div>
          </div>
        </div>

        <Cursor scene={scene} at={film.still ? null : cursor} click={cursor !== null} />
      </div>
      <figcaption className={s.caption}>
        <span>A home fragrance brand’s support queue: the agent works the tickets, a person approves the refund, and anything outside its rules goes to a person.</span>
        {!film.still && <PlayButton playing={film.playing} ended={film.ended} onClick={film.toggle} />}
      </figcaption>
    </figure>
  );
}
