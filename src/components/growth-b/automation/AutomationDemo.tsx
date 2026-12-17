"use client";

import type { CSSProperties, ReactNode } from "react";
import { Count } from "@/components/bench/seo/motion";
import { brand } from "@/config/brand";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { BarLead, Workspace, type ActDef } from "../kit/Workspace";
import s from "./automation.module.css";

/*
 * The /services/marketing-automation hero: a commercial solar installer's
 * lead handling in its CRM, one request followed through.
 *
 *   Workflow  the routing workflow; a site-assessment request enters, is
 *             enriched, takes the commercial branch and is given an owner;
 *             an AI-drafted reply waits for that owner's approval.
 *   Scoring   the contact's record: fit and engagement scored line by line,
 *             the lifecycle stage moving from Lead to MQL, then to SQL when
 *             sales accepts it.
 *   Sequence  the follow-up sequence: the drafted email approved and sent,
 *             the reply detected, the contact unenrolled and the
 *             assessment booked.
 */

const ACTS: ActDef[] = [
  {
    key: "flow",
    label: "Workflow",
    caption: "Capture, enrich, route",
    delays: [1100, 1300, 1500],
  },
  {
    key: "score",
    label: "Scoring",
    caption: "Fit, engagement, stage",
    delays: [1300, 1600],
  },
  {
    key: "seq",
    label: "Sequence",
    caption: "Approve, send, stop on reply",
    delays: [1300, 1700],
  },
];

export function AutomationDemo({ id }: { id: string }) {
  return (
    <Workspace
      id={id}
      label={`${brand.name} marketing automation, demonstration: Tovarra Solar, commercial solar, Phoenix, in HubSpot`}
      acts={ACTS}
      theme={s.theme}
      chrome="hub"
      bar={
        <BarLead
          product={brand.name}
          initial="T"
          name={
            <span className={s.portal}>
              Tovarra Solar
              <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                <path d="m2 3.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          }
          host="Workflows › Site-assessment routing"
          tint="linear-gradient(160deg, #f4ad55, #e08a2a)"
          ink="#1d1206"
        />
      }
    >
      {(film) => (
        <>
          {film.act === 0 && <FlowAct beat={film.beat} />}
          {film.act === 1 && <ScoreAct beat={film.beat} />}
          {film.act === 2 && <SeqAct beat={film.beat} />}
        </>
      )}
    </Workspace>
  );
}

function Hub({ children }: { children: ReactNode }) {
  return (
    <p className={s.hub}>
      <BrandLogo slug="hubspot" size={14} />
      {children}
    </p>
  );
}

/* ---- workflow ----------------------------------------------------------------- */

type Tone = "trigger" | "data" | "branch" | "owner" | "ai" | "list";
function Node({
  tone,
  title,
  sub,
  lit,
  dim,
  children,
}: {
  tone: Tone;
  title: string;
  sub: string;
  lit?: boolean;
  dim?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={s.node}
      data-tone={tone}
      data-lit={lit ? "" : undefined}
      data-dim={dim ? "" : undefined}
    >
      <span className={s.nodeIcon} aria-hidden="true" />
      <span className={s.nodeText}>
        <b>{title}</b>
        <span>{sub}</span>
      </span>
      {children}
    </div>
  );
}

const LOG = [
  { t: "10:02:14 AM", text: "Enrolled from the assessment form" },
  {
    t: "10:02:15 AM",
    text: "Enriched: warehouse, owner-occupied, 64,000 sq ft roof",
  },
  { t: "10:02:15 AM", text: "Branch: roof over 20,000 sq ft" },
  { t: "10:02:16 AM", text: "Owner: Marco D., East Valley" },
  { t: "10:02:21 AM", text: "Reply drafted, waiting for Marco" },
];

function FlowAct({ beat }: { beat: number }) {
  const shown = [1, 2, 4, 5][Math.min(beat, 3)];
  const enriched = beat >= 1;
  const routed = beat >= 2;
  const drafted = beat >= 3;
  return (
    <div className={s.flow}>
      <div
        className={s.graph}
        aria-label="Workflow: route site-assessment requests"
      >
        <Hub>Workflow · Route site-assessment requests</Hub>
        <div className={s.chain}>
          <Node
            tone="trigger"
            title="Form submitted"
            sub="Request a site assessment"
            lit={beat >= 0}
          />
          <span className={s.wire} data-on={enriched ? "" : undefined} />
          <Node
            tone="data"
            title="Enrich company"
            sub="Building type, ownership, roof area"
            lit={enriched}
          />
          <span className={s.wire} data-on={routed ? "" : undefined} />
          <Node
            tone="branch"
            title="Roof area over 20,000 sq ft?"
            sub="Commercial or small business"
            lit={routed}
          />
          <div className={s.split}>
            <div className={s.arm} data-on={routed ? "" : undefined}>
              <span className={s.armLabel}>Yes</span>
              <Node
                tone="owner"
                title="Rotate owner"
                sub="By territory"
                lit={routed}
              >
                {routed && <span className={s.pill}>Marco D.</span>}
              </Node>
              <span className={s.wire} data-on={drafted ? "" : undefined} />
              <Node
                tone="ai"
                title="Draft first reply"
                sub="AI draft, owner approves"
                lit={drafted}
              >
                {drafted && (
                  <span className={s.pill} data-wait="">
                    Waiting
                  </span>
                )}
              </Node>
            </div>
            <div className={s.arm} data-no="">
              <span className={s.armLabel}>No</span>
              <Node
                tone="list"
                title="Small business list"
                sub="Monthly savings email"
                dim={routed}
              >
                {routed && (
                  <span className={s.pill} data-skip="">
                    Not taken
                  </span>
                )}
              </Node>
            </div>
          </div>
        </div>
      </div>

      <aside className={s.side} aria-label="Test enrollment">
        <p className={s.sideHead}>Enrollment history</p>
        <div className={s.contact}>
          <span className={s.avatar} aria-hidden="true">
            AR
          </span>
          <span>
            <b>Alicia R.</b>
            <small>Facilities Director · warehouse, Tempe</small>
          </span>
        </div>
        <ol className={s.log}>
          {LOG.slice(0, shown).map((l) => (
            <li key={l.text}>
              <span className={s.logT}>{l.t}</span>
              {l.text}
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

/* ---- scoring --------------------------------------------------------------------- */

const FIT = [
  { what: "Roof area 64,000 sq ft", pts: 30 },
  { what: "Owner-occupied building", pts: 20 },
  { what: "Facilities or finance role", pts: 10 },
];
const ENGAGE = [
  { what: "Viewed the financing page twice", pts: 10 },
  { what: "Opened the savings estimate", pts: 10 },
  { what: "Asked for a site assessment", pts: 5 },
];
const STAGES = ["Subscriber", "Lead", "MQL", "SQL", "Opportunity"];
const HISTORY = [10, 10, 20, 30, 30, 40, 60, 60, 60, 85];

/** Score over the last ten days against the threshold, drawn when scored. */
function History({ on }: { on: boolean }) {
  const W = 300;
  const H = 70;
  const x = (i: number) => 4 + (i * (W - 8)) / (HISTORY.length - 1);
  const y = (v: number) => H - 4 - (v / 100) * (H - 8);
  const d = HISTORY.map(
    (v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`,
  ).join("");
  return (
    <figure className={s.history} data-on={on ? "" : undefined}>
      <figcaption>
        <span>Last 10 days</span>
        <span>Threshold 70</span>
      </figcaption>
      <span className={s.plot}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label="Score rose from 10 to 85 over ten days, crossing 70 today"
        >
          <line x1="0" x2={W} y1={y(70)} y2={y(70)} className={s.threshold} />
          <path d={d} pathLength={1} className={s.line} />
        </svg>
        <span className={s.end} style={{ top: y(85) - 4 }} aria-hidden="true" />
      </span>
    </figure>
  );
}

function ScoreAct({ beat }: { beat: number }) {
  const scored = beat >= 1;
  const accepted = beat >= 2;
  const stage = accepted ? 3 : scored ? 2 : 1;
  const total = scored ? 85 : 0;
  return (
    <div className={s.score}>
      <div className={s.record}>
        <div className={s.contact}>
          <span className={s.avatar} aria-hidden="true">
            AR
          </span>
          <span>
            <b>Alicia R.</b>
            <small>Facilities Director</small>
          </span>
        </div>
        <dl className={s.props}>
          <div>
            <dt>Company</dt>
            <dd>Cold-storage warehouse</dd>
          </div>
          <div>
            <dt>City</dt>
            <dd>Tempe, AZ</dd>
          </div>
          <div>
            <dt>Roof area</dt>
            <dd>64,000 sq ft</dd>
          </div>
          <div>
            <dt>Owner</dt>
            <dd>Marco D.</dd>
          </div>
          <div>
            <dt>Source</dt>
            <dd>Organic search</dd>
          </div>
        </dl>
      </div>

      <div className={s.card}>
        <Hub>Lead score</Hub>
        <p className={s.total}>
          <b>
            <Count value={total} ms={900} />
          </b>
          <span>of 100 · sales threshold 70</span>
        </p>
        <span className={s.meter} aria-hidden="true">
          <i style={{ width: `${total}%` }} />
          <em />
        </span>
        <div className={s.parts} data-on={scored ? "" : undefined}>
          <div>
            <p className={s.partHead}>Fit</p>
            <ul>
              {FIT.map((f, i) => (
                <li key={f.what} style={{ "--i": i } as CSSProperties}>
                  <span>{f.what}</span>
                  <b>+{f.pts}</b>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={s.partHead}>Engagement</p>
            <ul>
              {ENGAGE.map((f, i) => (
                <li key={f.what} style={{ "--i": i + 3 } as CSSProperties}>
                  <span>{f.what}</span>
                  <b>+{f.pts}</b>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <History on={scored} />
      </div>

      <div className={s.card}>
        <p className={s.partHead}>Lifecycle stage</p>
        <ol className={s.stages}>
          {STAGES.map((st, i) => (
            <li
              key={st}
              data-past={i < stage ? "" : undefined}
              data-now={i === stage ? "" : undefined}
            >
              <span className={s.dot} aria-hidden="true" />
              {st}
              {i === stage && (
                <span className={s.stageNote}>
                  {accepted
                    ? "Accepted by Marco D."
                    : scored
                      ? "Score passed 70"
                      : "From the form"}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---- sequence ------------------------------------------------------------------ */

const STEPS = [
  { day: "Day 0", what: "Email: assessment request received", state: "Sent" },
  { day: "Day 1", what: "Task: call and qualify", state: "Done" },
  { day: "Day 3", what: "Email: savings estimate for your roof", state: "" },
  { day: "Day 7", what: "Email: financing options", state: "" },
];

function SeqAct({ beat }: { beat: number }) {
  const sent = beat >= 1;
  const replied = beat >= 2;
  return (
    <div
      className={s.seq}
      data-sent={sent ? "" : undefined}
      data-replied={replied ? "" : undefined}
    >
      <div className={s.steps}>
        <Hub>Sequence · Commercial assessment</Hub>
        <ol>
          {STEPS.map((st, i) => {
            const state =
              i < 2
                ? st.state
                : i === 2
                  ? sent
                    ? "Sent"
                    : "Needs approval"
                  : replied
                    ? "Stopped"
                    : "Scheduled";
            return (
              <li key={st.day} data-now={i === 2 ? "" : undefined}>
                <span className={s.day}>{st.day}</span>
                <span className={s.stepWhat}>{st.what}</span>
                <span
                  className={s.state}
                  data-state={state.toLowerCase().replace(/\s+/g, "-")}
                >
                  {state}
                </span>
              </li>
            );
          })}
        </ol>
        <p className={s.unenroll}>Unenrolled: contact replied</p>
      </div>

      <div className={s.mail}>
        <p className={s.mailHead}>
          <span>To Alicia R.</span>
          <span className={s.aiTag}>AI draft · edited by Marco D.</span>
        </p>
        <p className={s.subject}>Your roof, and what it could produce</p>
        <p className={s.body}>
          Hi Alicia, from the aerial survey your roof has room for roughly 600
          kW. I put a savings estimate together using your last twelve months of
          bills. Could I walk the roof with your maintenance lead this week?
        </p>
        <p className={s.sign}>Marco D. · Tovarra Solar</p>
        <span className={s.approve}>
          {sent ? "Approved and sent 10:41 AM" : "Approve and send"}
        </span>

        <div className={s.reply} aria-hidden={replied ? undefined : true}>
          <p className={s.replyWho}>Alicia R. · 11:06 AM</p>
          <p>Thursday morning works. Gate 3, ask for Luis.</p>
        </div>
      </div>

      <div className={s.booked} aria-hidden={replied ? undefined : true}>
        <p className={s.bookedHead}>
          <BrandLogo slug="googlecalendar" size={14} /> Booked
        </p>
        <p className={s.bookedWhat}>Site assessment</p>
        <p className={s.bookedWhen}>Thu, Dec 17 · 9:00 AM · Tempe</p>
        <p className={s.deal}>
          <span>Deal created</span>
          <b>Rooftop array, 64,000 sq ft</b>
          <span>Stage: Assessment scheduled</span>
        </p>
      </div>
    </div>
  );
}
