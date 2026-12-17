"use client";

import type { CSSProperties, ReactNode } from "react";
import { SlackMark } from "@/components/flows/SlackMark";
import { brand } from "@/config/brand";
import { Film, type ActDef } from "../Film";
import { Logo, usd } from "../parts";
import s from "./system.module.css";

/*
 * /services hero: the three pillars on one client, a wholesale coffee
 * roaster, each act a few of its real screens moving at once.
 *
 *   Build      the wholesale portal cafés order in: a café adds a line and
 *              makes it a standing order; the roast plan and the orders
 *              API move with it.
 *   Automate   an order that arrives by email instead: an agent reads it,
 *              maps it to the catalog, finds a delivery day off the route
 *              and asks a person in Slack before it creates the order.
 *   Grow       how the next café finds the roaster: search queries and
 *              positions, the wholesale page's applications, and the new
 *              account moving through the CRM toward the portal.
 *
 * The numbers are the roaster's, inside its own tools; they add up.
 */

const ACTS: ActDef[] = [
  { key: "build", label: "Build", caption: "The portal cafés order in", beats: 5, delay: (b) => (b === 0 ? 900 : 850) },
  { key: "automate", label: "Automate", caption: "Orders that come by email", beats: 6, delay: (b) => (b === 0 ? 700 : 820) },
  { key: "grow", label: "Grow", caption: "How the next café finds it", beats: 5, delay: (b) => (b === 0 ? 700 : 820) },
];

/* Tall enough on phones for each act's last line. */
const PHONE = 660;

export function SystemDemo() {
  return (
    <Film
      id="demo"
      label={`${brand.name} services, demonstration: one roaster's portal, automation and growth`}
      acts={ACTS}
      product={brand.name}
      opening="finished"
      phoneHeight={PHONE}
      project={{ mark: "T", name: "Tidecombe Coffee", sub: "Wholesale · Portland, ME" }}
      tone={{ "--f-chrome-a": "#2a2d33", "--f-chrome-b": "#1d1f24", "--f-accent": "#3a5bd0", "--f-focus": "#9fb3ff" } as CSSProperties}
      render={(act, beat) => (act === 0 ? <Build beat={beat} /> : act === 1 ? <Automate beat={beat} /> : <Grow beat={beat} />)}
    />
  );
}

/* A window of one of the roaster's tools: its mark, its name, where it is. */
function Win({ mark, app, where, className, children }: { mark: ReactNode; app: string; where: string; className?: string; children: ReactNode }) {
  return (
    <div className={`${s.win} ${className ?? ""}`}>
      <p className={s.winBar}>
        {mark}
        <b>{app}</b>
        <span className={s.where}>{where}</span>
      </p>
      <div className={s.winBody}>{children}</div>
    </div>
  );
}

const Mark = ({ letter, bg }: { letter: string; bg: string }) => (
  <span className={s.mark} style={{ background: bg }} aria-hidden="true">
    {letter}
  </span>
);

/* ---- act one: build ---------------------------------------------------------------- */
const PRICE = { harbor: 59, guji: 78, decaf: 66 };

function Build({ beat }: { beat: number }) {
  const added = beat >= 1;
  const standing = beat >= 2;
  const placed = beat >= 3;
  const planned = beat >= 4;
  const logged = beat >= 5;
  const lines = [
    { name: "Harbor Blend", size: "5 lb bag", qty: 4, price: PRICE.harbor },
    ...(added ? [{ name: "Ethiopia Guji, washed", size: "5 lb bag", qty: 1, price: PRICE.guji, fresh: true }] : []),
    { name: "Decaf, Swiss Water", size: "5 lb bag", qty: 1, price: PRICE.decaf },
  ];
  const total = lines.reduce((t, x) => t + x.qty * x.price, 0);
  return (
    <div className={s.scene}>
      <Win className={s.main} mark={<Mark letter="T" bg="#2f4a3a" />} app="Tidecombe Wholesale" where="wholesale.tidecombe.example/orders/new">
        <div className={s.orderHead}>
          <div>
            <p className={s.cust}>Larch Street Café</p>
            <p className={s.sub}>Account 1042 · Portland, ME · delivery Thursday</p>
          </div>
          <span className={s.state} data-tone={placed ? "ok" : undefined}>
            {placed ? "Placed · SM-2207" : "Draft"}
          </span>
        </div>
        <table className={s.lines}>
          <thead>
            <tr>
              <th scope="col">Coffee</th>
              <th scope="col">Qty</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((x) => (
              <tr key={x.name} data-fresh={"fresh" in x ? "" : undefined}>
                <td>
                  <b>{x.name}</b>
                  <span>
                    {x.size} · {usd(x.price)}
                  </span>
                </td>
                <td>{x.qty}</td>
                <td>{usd(x.qty * x.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={s.orderFoot}>
          <span className={s.toggle} data-on={standing ? "" : undefined}>
            <span className={s.switch} aria-hidden="true" />
            Repeat every Thursday
          </span>
          <span className={s.total}>
            Total <b>{usd(total)}</b>
          </span>
        </div>
      </Win>

      <Win className={s.side1} mark={<Mark letter="R" bg="#6b4a2b" />} app="Roast plan" where="Thursday · Roaster 2">
        <ul className={s.batches} role="list">
          {[
            { name: "Harbor Blend", lb: 140, add: 20 },
            { name: "Ethiopia Guji", lb: 30, add: added ? 5 : 0 },
            { name: "Decaf, Swiss Water", lb: 20, add: 5 },
          ].map((x) => {
            const lb = x.lb + (planned ? x.add : 0);
            return (
              <li key={x.name}>
                <span>{x.name}</span>
                <span className={s.meter} aria-hidden="true">
                  <span style={{ width: `${(lb / 180) * 100}%` }} />
                </span>
                <b data-up={planned && x.add ? "" : undefined}>{lb} lb</b>
              </li>
            );
          })}
        </ul>
        <p className={s.plan}>Roasts Thursday at 6 AM, packed and on the route by 11.</p>
      </Win>

      <Win className={s.side2} mark={<Logo slug="nodedotjs" size={13} color="#3c873a" />} app="orders-api" where="production · logs">
        <ol className={s.log} role="list">
          <li data-on={placed ? "" : undefined}>
            <time>9:14:02</time> POST /v1/orders <b>201</b> · 118 ms
          </li>
          <li data-on={planned ? "" : undefined}>
            <time>9:14:02</time> roast_plan.add Thu · 3 lines
          </li>
          <li data-on={logged ? "" : undefined}>
            <time>9:14:03</time> quickbooks.invoice <b>draft</b> INV-3381
          </li>
          <li data-on={logged ? "" : undefined}>
            <time>9:14:03</time> email.confirmation queued
          </li>
        </ol>
      </Win>
    </div>
  );
}

/* ---- act two: automate --------------------------------------------------------------- */
const STEPS = [
  { label: "Read the email", done: "Reorder, one change, a date" },
  { label: "Match the account", done: "Larch Street Café · 1042" },
  { label: "Map to the catalog", done: "Harbor ×3, Guji ×2, Decaf ×1" },
  { label: "Check the delivery day", done: "Wednesday is off the route", ask: true },
  { label: "Create the order", done: "SM-2214 · reply drafted" },
];

function Automate({ beat }: { beat: number }) {
  // Beats: 1–3 the first three steps, 4 the ask, 5 approved, 6 order created.
  const asked = beat >= 4;
  const approved = beat >= 5;
  const created = beat >= 6;
  const stateOf = (i: number) => (i < 3 ? (beat >= i + 1 ? "done" : beat === i ? "run" : "wait") : i === 3 ? (approved ? "done" : asked ? "ask" : beat === 3 ? "run" : "wait") : created ? "done" : approved ? "run" : "wait");
  return (
    <div className={s.scene}>
      <Win className={s.main} mark={<Logo slug="gmail" size={14} color="#c5221f" />} app="Wholesale inbox" where="orders@tidecombe.example">
        <div className={s.mail}>
          <p className={s.mailHead}>
            <b>Re: Thursday order</b>
            <span>Noor · Larch Street Café · 8:51 AM</span>
          </p>
          <div className={s.mailBody}>
            <p>Hi! Same as usual this week, but swap one Harbor for a second bag of the Guji.</p>
            <p>Could it come Wednesday? We have an event first thing Thursday.</p>
            <p>Thanks, Noor</p>
          </div>
          <dl className={s.usual}>
            <div>
              <dt>Their usual, every Thursday</dt>
              <dd>Harbor Blend ×4 · Ethiopia Guji ×1 · Decaf ×1</dd>
            </div>
            <div className={s.read} data-on={beat >= 3 ? "" : undefined}>
              <dt>This week, as the agent read it</dt>
              <dd>Harbor Blend ×3 · Ethiopia Guji ×2 · Decaf ×1 · Wednesday</dd>
            </div>
          </dl>
          <p className={s.draft} data-on={created ? "" : undefined}>
            <b>Draft reply</b> Wednesday works: a courier drops it by 2 PM, $18. Order SM-2214 is in the portal.
          </p>
        </div>
      </Win>

      <Win className={s.side1} mark={<Mark letter="A" bg="#3a4150" />} app="Order agent" where="run 4417 · reads, then asks">
        <ol className={s.steps} role="list">
          {STEPS.map((x, i) => {
            const st = stateOf(i);
            return (
              <li key={x.label} data-st={st}>
                <span className={s.dot} aria-hidden="true" />
                <b>{x.label}</b>
                <span>{st === "done" ? x.done : st === "ask" ? "Asked in #wholesale" : st === "run" ? "Working" : ""}</span>
              </li>
            );
          })}
        </ol>
      </Win>

      <Win className={s.side2} mark={<SlackMark size={13} />} app="# wholesale" where="Slack">
        <div className={s.slack} data-on={asked ? "" : undefined}>
          <p className={s.slackText}>
            Larch Street Café asks for <b>Wednesday</b>. Their route runs Thursday. Add a courier drop for <b>{usd(18)}</b>?
          </p>
          <p className={s.buttons}>
            <span className={s.btnPrimary} data-on={approved ? "" : undefined}>
              {approved ? "Approved" : "Approve"}
            </span>
            <span className={s.btn}>Keep Thursday</span>
          </p>
          <p className={s.who} data-on={approved ? "" : undefined}>
            Ellis M. approved · 9:02 AM
          </p>
        </div>
      </Win>
    </div>
  );
}

/* ---- act three: grow ----------------------------------------------------------------- */
const CLICKS = [38, 41, 44, 52, 57, 63, 71, 76, 88, 97, 104, 118];
const QUERIES = [
  { q: "wholesale coffee roaster maine", from: 7.8, to: 3.1, clicks: 214 },
  { q: "maine coffee roaster wholesale", from: 6.4, to: 2.4, clicks: 151 },
  { q: "coffee beans for cafes portland", from: 11.2, to: 4.6, clicks: 96 },
];
const STAGES = ["Applied", "Samples sent", "Tasting booked", "Portal account"];

function Grow({ beat }: { beat: number }) {
  const shown = Math.min(CLICKS.length, 6 + beat * 2);
  const pts = CLICKS.slice(0, shown);
  const W = 300;
  const H = 70;
  const x = (i: number) => (i / (CLICKS.length - 1)) * W;
  const y = (v: number) => H - 4 - (v / 130) * (H - 10);
  const moved = beat >= 2;
  /* The deal moves a stage a beat; at the end every stage is behind it. */
  const stage = Math.max(0, Math.min(STAGES.length, beat - 1));
  return (
    <div className={s.scene}>
      <Win className={s.main} mark={<Mark letter="G" bg="#3c6fd8" />} app="Search Console" where="tidecombe.example · last 12 weeks">
        <div className={s.perf}>
          <p className={s.perfHead}>
            <span>
              Clicks a week <b>{pts[pts.length - 1]}</b>
            </span>
            <span>
              Wholesale page <b>/wholesale</b>
            </span>
          </p>
          <svg className={s.chart} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {[40, 80, 120].map((g) => (
              <line key={g} x1="0" x2={W} y1={y(g)} y2={y(g)} />
            ))}
            <path d={pts.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("")} vectorEffect="non-scaling-stroke" />
          </svg>
          <table className={s.queries}>
            <thead>
              <tr>
                <th scope="col">Query</th>
                <th scope="col">Position</th>
                <th scope="col">Clicks</th>
              </tr>
            </thead>
            <tbody>
              {QUERIES.map((r) => (
                <tr key={r.q}>
                  <td>{r.q}</td>
                  <td data-up={moved ? "" : undefined}>{(moved ? r.to : r.from).toFixed(1)}</td>
                  <td>{moved ? r.clicks : Math.round(r.clicks * 0.4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Win>

      <Win className={s.side1} mark={<Mark letter="A" bg="#e37400" />} app="Analytics" where="/wholesale · last 90 days">
        <dl className={s.funnel}>
          {[
            { k: "Page views", v: 3980 },
            { k: "Applications started", v: beat >= 1 ? 212 : 168 },
            { k: "Applications sent", v: beat >= 1 ? 74 : 51 },
          ].map((r) => (
            <div key={r.k}>
              <dt>{r.k}</dt>
              <dd>
                <span className={s.meter} aria-hidden="true">
                  <span style={{ width: `${Math.max(3, (r.v / 3980) * 100)}%` }} />
                </span>
                <b>{r.v.toLocaleString("en-US")}</b>
              </dd>
            </div>
          ))}
        </dl>
        <p className={s.plan}>Of the {beat >= 1 ? 74 : 51} sent, {beat >= 1 ? 52 : 33} came from organic search.</p>
      </Win>

      <Win className={s.side2} mark={<Logo slug="hubspot" size={13} color="#ff7a59" />} app="Wholesale pipeline" where="HubSpot">
        <div className={s.deal}>
          <p className={s.dealName}>
            <b>Bakery in Bath, ME</b>
            <span>Sam K. · from /wholesale · 2 cafés</span>
          </p>
          <ol className={s.stages} role="list">
            {STAGES.map((x, i) => (
              <li key={x} data-st={i < stage ? "done" : i === stage ? "now" : undefined}>
                {x}
              </li>
            ))}
          </ol>
          <p className={s.who} data-on={beat >= 5 ? "" : undefined}>
            Portal account 1088 opened · first order Thursday
          </p>
        </div>
      </Win>
    </div>
  );
}
