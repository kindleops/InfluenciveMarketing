"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { SlackMark } from "@/components/flows/SlackMark";
import { brand } from "@/config/brand";
import { Film, type ActDef } from "../Film";
import { Logo, usd } from "../parts";
import s from "./system.module.css";

/*
 * /services hero: the three pillars on one client, a wholesale coffee
 * roaster in Tacoma, each act a few of its real tools open at once, the
 * way they sit on a desk: one large window, one behind it, one in front,
 * and a pointer working across them. The window being worked in comes
 * forward.
 *
 *   Build      the wholesale portal cafés order in: a café adds a coffee,
 *              makes it a standing order and places it; the roast plan and
 *              the orders API's log move with it.
 *   Automate   an order that arrives by email instead: an agent reads it,
 *              maps it to the catalog, finds the day is off the route and
 *              asks in Slack; a person approves; the reply is drafted.
 *   Grow       how the next café finds the roaster: Search Console's
 *              clicks and positions, the wholesale page's applications in
 *              Analytics, and the new account's deal record in HubSpot.
 *
 * The numbers are the roaster's, inside its own tools; they add up. What
 * has not happened yet is absent or marked with an empty circle, never
 * faded text.
 */

const ACTS: ActDef[] = [
  { key: "build", label: "Build", caption: "The portal cafés order in", beats: 5, delay: (b) => (b === 0 ? 450 : 1100) },
  { key: "automate", label: "Automate", caption: "Orders that come by email", beats: 6, delay: (b) => (b === 0 ? 800 : b === 4 ? 1400 : 1000) },
  { key: "grow", label: "Grow", caption: "How the next café finds it", beats: 5, delay: (b) => (b === 0 ? 800 : 1100) },
];

/* Tall enough on phones for each act's main window and its payoff. */
const PHONE = 700;

export function SystemDemo() {
  return (
    <Film
      id="demo"
      label={`${brand.name} services, demonstration: one roaster's portal, automation and growth`}
      acts={ACTS}
      fill
      phoneHeight={PHONE}
      project={{ name: "Quintrell Coffee", sub: "Wholesale · Tacoma, WA" }}
      tone={{ "--f-accent": "#3a5bd0", "--f-focus": "#9fb3ff" } as CSSProperties}
      render={(act, beat) => (act === 0 ? <Build beat={beat} /> : act === 1 ? <Automate beat={beat} /> : <Grow beat={beat} />)}
    />
  );
}

/* ---- the desk ------------------------------------------------------------------------ */

type Place = "main" | "back" | "front";

/* A window of one of the roaster's tools. Web apps get a browser bar with their address;
   desktop apps bring their own chrome. */
function Win({ place, active, url, dark, className, children }: { place: Place; active?: boolean; url?: string; dark?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={`${s.win} ${s[place]} ${className ?? ""}`} data-active={active ? "" : undefined} data-dark={dark ? "" : undefined}>
      {url && (
        <p className={s.browser} aria-hidden="true">
          <span className={s.nav}>
            <svg width="22" height="10" viewBox="0 0 22 10">
              <path d="M5 1 1 5l4 4M17 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className={s.url}>{url}</span>
        </p>
      )}
      {children}
    </div>
  );
}

/* The pointer: it presses where it is, then glides to whatever its act works on next. */
function Cursor({ to, press }: { to?: string; press?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const scene = el?.parentElement;
    if (!el || !scene) return;
    const place = () => {
      const t = to ? scene.querySelector<HTMLElement>(`[data-target="${to}"]`) : null;
      if (!t || t.getClientRects().length === 0) {
        el.style.opacity = "0";
        return;
      }
      const a = scene.getBoundingClientRect();
      const b = t.getBoundingClientRect();
      // The film is enlarged on wide screens (zoom): the scene's own lengths are smaller than the screen's.
      const z = a.width / scene.offsetWidth || 1;
      el.style.opacity = "1";
      el.style.transform = `translate(${Math.round((b.left - a.left + Math.min(b.width * 0.55, 46)) / z)}px, ${Math.round((b.top - a.top + b.height * 0.55) / z)}px)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(scene);
    return () => ro.disconnect();
  }, [to]);
  return (
    <span ref={ref} className={s.cursor} aria-hidden="true">
      {press !== undefined && <span key={press} className={s.press} />}
      <svg width="18" height="22" viewBox="0 0 18 22">
        <path d="M1.5 1.5v16.2l4.3-4.1 2.9 6.6 3-1.3-2.9-6.5h6z" fill="#15161a" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

const Check = ({ on }: { on: boolean }) => (
  <span className={s.check} data-on={on ? "" : undefined} aria-hidden="true">
    {on && (
      <svg width="10" height="10" viewBox="0 0 10 10">
        <path d="M2 5.2 4.1 7.2 8 2.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
  </span>
);

const Avatar = ({ letter, bg, round }: { letter: string; bg: string; round?: boolean }) => (
  <span className={s.avatar} data-round={round ? "" : undefined} style={{ background: bg }} aria-hidden="true">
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
  const to = beat === 0 ? "add" : beat === 1 ? "repeat" : beat === 2 ? "place" : beat === 3 ? "place" : "plan";
  return (
    <div className={s.scene}>
      <Win place="main" url="quintrell.example/wholesale/orders/new" active={beat < 4}>
        <div className={s.portal}>
          <nav className={s.portalNav} aria-hidden="true">
            <b className={s.brandRow}>
              <span className={s.qMark}>Q</span> Quintrell
            </b>
            <span data-on="">New order</span>
            <span>Standing orders</span>
            <span>Invoices</span>
            <span>Account</span>
          </nav>
          <div className={s.order}>
            <div className={s.orderHead}>
              <div>
                <p className={s.cust}>Larch Street Café</p>
                <p className={s.sub}>Account 1042 · Tacoma, WA · delivery Thursday</p>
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
            {!added && (
              <p className={s.suggest}>
                <span>
                  Often added: <b>Ethiopia Guji, washed</b> · {usd(PRICE.guji)}
                </span>
                <span className={s.addBtn} data-target="add">
                  + Add
                </span>
              </p>
            )}
            <div className={s.orderFoot}>
              <span className={s.toggle} data-on={standing ? "" : undefined} data-target="repeat">
                <span className={s.switch} aria-hidden="true" />
                Repeat every Thursday
              </span>
              <span className={s.total}>
                Total <b>{usd(total)}</b>
              </span>
              <span className={s.placeBtn} data-on={placed ? "" : undefined} data-target="place">
                {placed ? "Placed" : "Place order"}
              </span>
            </div>
          </div>
        </div>
      </Win>

      <Win place="back" dark active={beat >= 5}>
        <p className={s.termBar}>
          <Logo slug="nodedotjs" size={13} color="#5fa04e" />
          <b>orders-api</b>
          <span>production · live log</span>
        </p>
        <ol className={s.term} role="list">
          <li>
            <time>9:13:58</time> GET /v1/catalog <b data-tone="ok">200</b> 41 ms
          </li>
          <li>
            <time>9:14:00</time> PUT /v1/carts/1042 <b data-tone="ok">200</b> 36 ms
          </li>
          {placed && (
            <li data-new="">
              <time>9:14:02</time> POST /v1/orders <b data-tone="ok">201</b> 118 ms
            </li>
          )}
          {planned && (
            <li data-new="">
              <time>9:14:02</time> roast_plan.add Thu · 3 lines
            </li>
          )}
          {logged && (
            <>
              <li data-new="">
                <time>9:14:03</time> quickbooks.invoice <b data-tone="warn">draft</b> INV-3381
              </li>
              <li data-new="">
                <time>9:14:03</time> email.confirmation sent to Larch Street
              </li>
            </>
          )}
        </ol>
      </Win>

      <Win place="front" active={beat === 4} className={s.roast}>
        <p className={s.appBar}>
          <span className={s.appMark} style={{ background: "#6b4a2b" }}>
            R
          </span>
          <b>Roast plan</b>
          <span>Thursday · Roaster 2 · 6:00 AM</span>
        </p>
        <ul className={s.batches} role="list" data-target="plan">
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
        <p className={s.foot}>Packed by 10, on the route by 11.</p>
      </Win>
      <Cursor to={to} press={beat >= 1 && beat <= 3 ? beat : undefined} />
    </div>
  );
}

/* ---- act two: automate --------------------------------------------------------------- */
const STEPS = [
  { label: "Read the email", done: "Reorder, one change, a date" },
  { label: "Match the account", done: "Larch Street Café · 1042" },
  { label: "Map to the catalog", done: "Harbor ×3, Guji ×2, Decaf ×1" },
  { label: "Check the delivery day", done: "Wednesday is off the route" },
  { label: "Create the order", done: "SM-2214 · reply drafted" },
];

function Automate({ beat }: { beat: number }) {
  // Beats: 1–3 the first three steps, 4 the ask in Slack, 5 approved, 6 order created and reply drafted.
  const asked = beat >= 4;
  const approved = beat >= 5;
  const created = beat >= 6;
  const doneSteps = beat >= 6 ? 5 : beat >= 5 ? 4 : Math.min(beat, 3);
  const to = beat === 4 || beat === 5 ? "approve" : beat >= 6 ? "send" : undefined;
  return (
    <div className={s.scene}>
      <Win place="main" url="mail.google.com/mail/u/0/#inbox" active={beat < 4 || created}>
        <div className={s.gmail}>
          <nav className={s.gNav} aria-hidden="true">
            <span className={s.compose}>
              <Logo slug="gmail" size={14} color="#c5221f" /> Compose
            </span>
            <span data-on="">
              Inbox <b>4</b>
            </span>
            <span>Starred</span>
            <span>Sent</span>
            <span>Drafts {created ? <b>1</b> : null}</span>
          </nav>
          <div className={s.gMsg}>
            <p className={s.gSubject}>Re: Thursday order</p>
            <div className={s.gFrom}>
              <Avatar letter="M" bg="#7b5ea7" round />
              <p>
                <b>Maeve</b> <span>maeve@larchstreet.example</span>
                <small>to orders@quintrell.example</small>
              </p>
              <time>8:51 AM</time>
            </div>
            <div className={s.gBody}>
              <p>Hi! Same as usual this week, but swap one Harbor for a second bag of the Guji.</p>
              <p>Could it come Wednesday? We have an event first thing Thursday.</p>
              <p>Thanks, Maeve</p>
            </div>
            {created && (
              <div className={s.gReply} data-new="">
                <p>
                  <b>Draft reply</b> Wednesday works: a courier drops it by 2 PM, {usd(18)}. Order SM-2214 is in the portal.
                </p>
                <span className={s.gSend} data-target="send">
                  Send
                </span>
              </div>
            )}
          </div>
        </div>
      </Win>

      <Win place="back" active={beat >= 1 && beat <= 3} className={s.agent}>
        <p className={s.appBar}>
          <span className={s.appMark} style={{ background: "#3a4150" }}>
            A
          </span>
          <b>Order agent</b>
          <span>run 4417 · reads, then asks</span>
        </p>
        <ol className={s.steps} role="list">
          {STEPS.map((x, i) => {
            const done = i < doneSteps;
            const waiting = i === 3 && asked && !approved;
            return (
              <li key={x.label}>
                <Check on={done} />
                <b>{x.label}</b>
                {done ? <span>{x.done}</span> : waiting ? <span className={s.asked}>Asked in #wholesale</span> : null}
              </li>
            );
          })}
        </ol>
      </Win>

      <Win place="front" active={asked && !created} className={s.slackWin}>
        <div className={s.slack}>
          <nav className={s.sSide} aria-hidden="true">
            <b>Quintrell</b>
            <span># deliveries</span>
            <span># roastery</span>
            <span data-on=""># wholesale</span>
          </nav>
          <div className={s.sMain}>
            <p className={s.sHead}>
              <SlackMark size={13} /> <b># wholesale</b>
            </p>
            <div className={s.sMsgs}>
              <div className={s.sMsg}>
                <Avatar letter="M" bg="#2c7a7b" />
                <div>
                  <p className={s.sWho}>
                    <b>Marco D.</b> <time>8:40 AM</time>
                  </p>
                  <p>Thursday route is 14 stops. The van leaves at 11.</p>
                </div>
              </div>
              {asked && (
                <div className={s.sMsg} data-new="">
                  <Avatar letter="A" bg="#3a4150" />
                  <div>
                    <p className={s.sWho}>
                      <b>Order agent</b> <span className={s.app}>APP</span> <time>8:52 AM</time>
                    </p>
                    <p>
                      Larch Street Café asks for <b>Wednesday</b>. Their route runs Thursday. Add a courier drop for <b>{usd(18)}</b>?
                    </p>
                    <p className={s.sButtons}>
                      <span className={s.sApprove} data-on={approved ? "" : undefined} data-target="approve">
                        {approved ? "Approved" : "Approve"}
                      </span>
                      <span className={s.sBtn}>Keep Thursday</span>
                    </p>
                    {approved && (
                      <p className={s.sThread} data-new="">
                        <Avatar letter="E" bg="#b4561c" /> <b>1 reply</b> Ellis M.: approved, courier booked
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Win>
      <Cursor to={to} press={beat === 5 ? beat : undefined} />
    </div>
  );
}

/* ---- act three: grow ----------------------------------------------------------------- */
const CLICKS = [38, 41, 44, 52, 57, 63, 71, 76, 88, 97, 104, 118];
const IMPRESSIONS = [1900, 2050, 2120, 2400, 2500, 2700, 2950, 3100, 3350, 3500, 3700, 3900];
const WEEKS = ["Sep 29", "Oct 27", "Nov 24", "Dec 15"];
const QUERIES = [
  { q: "wholesale coffee roaster tacoma", from: 7.8, to: 3.1, clicks: 214, imp: 2410 },
  { q: "tacoma coffee roaster wholesale", from: 6.4, to: 2.4, clicks: 151, imp: 1730 },
  { q: "coffee beans for cafes tacoma", from: 11.2, to: 4.6, clicks: 96, imp: 1520 },
];
const ACTIVITY = [
  { at: "Nov 18", what: "Applied on /wholesale", from: "Organic search" },
  { at: "Nov 20", what: "Samples shipped", from: "Harbor, Guji, Decaf" },
  { at: "Nov 25", what: "Tasting booked", from: "Tue 10 AM at the roastery" },
  { at: "Dec 2", what: "Portal account 1088 opened", from: "First order Thursday" },
];

function Grow({ beat }: { beat: number }) {
  const shown = Math.min(CLICKS.length, 6 + beat * 2);
  const W = 300;
  const H = 80;
  const x = (i: number) => (i / (CLICKS.length - 1)) * W;
  const yC = (v: number) => H - 4 - (v / 130) * (H - 12);
  const yI = (v: number) => H - 4 - (v / 4200) * (H - 12);
  const line = (arr: number[], y: (v: number) => number) => arr.slice(0, shown).map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const moved = beat >= 2;
  const clicks = CLICKS.slice(0, shown).reduce((a, b) => a + b, 0);
  const imps = IMPRESSIONS.slice(0, shown).reduce((a, b) => a + b, 0);
  /* One activity a beat from 2; the last is the stage change. */
  const acts = Math.max(1, Math.min(ACTIVITY.length, beat - 1));
  const won = beat >= 5;
  const to = beat < 3 ? undefined : beat === 3 ? "activity" : "stage";
  return (
    <div className={s.scene}>
      <Win place="main" url="search.google.com/search-console/performance" active={beat < 3}>
        <div className={s.gsc}>
          <p className={s.gscHead}>
            <b>Performance on Search results</b>
            <span>quintrell.example · last 12 weeks</span>
          </p>
          <div className={s.tiles}>
            <p className={s.tile} data-k="clicks">
              <span>Total clicks</span>
              <b>{clicks.toLocaleString("en-US")}</b>
            </p>
            <p className={s.tile} data-k="imps">
              <span>Total impressions</span>
              <b>{(imps / 1000).toFixed(1)}K</b>
            </p>
            <p className={s.tile} data-k="pos">
              <span>Average position</span>
              <b>{moved ? "3.4" : "7.1"}</b>
            </p>
          </div>
          <div className={s.chartBox}>
            <svg className={s.chart} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              {[0.25, 0.5, 0.75].map((g) => (
                <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} />
              ))}
              <path d={line(IMPRESSIONS, yI)} data-k="imps" vectorEffect="non-scaling-stroke" />
              <path d={line(CLICKS, yC)} data-k="clicks" vectorEffect="non-scaling-stroke" />
            </svg>
            <p className={s.axis} aria-hidden="true">
              {WEEKS.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </p>
          </div>
          <table className={s.queries}>
            <thead>
              <tr>
                <th scope="col">Top queries</th>
                <th scope="col">Clicks</th>
                <th scope="col">Impressions</th>
                <th scope="col">Position</th>
              </tr>
            </thead>
            <tbody>
              {QUERIES.map((r) => (
                <tr key={r.q}>
                  <td>{r.q}</td>
                  <td>{moved ? r.clicks : Math.round(r.clicks * 0.4)}</td>
                  <td>{(moved ? r.imp : Math.round(r.imp * 0.7)).toLocaleString("en-US")}</td>
                  <td data-up={moved ? "" : undefined}>{(moved ? r.to : r.from).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Win>

      <Win place="back" url="analytics.google.com" active={beat >= 1 && beat <= 2} className={s.ga}>
        <div className={s.gaBody}>
          <p className={s.gaHead}>
            <b>/wholesale</b>
            <span>last 90 days</span>
          </p>
          <dl className={s.gaStats}>
            <div>
              <dt>Views</dt>
              <dd>3,980</dd>
            </div>
            <div>
              <dt>Applications started</dt>
              <dd>{beat >= 1 ? 212 : 168}</dd>
            </div>
            <div>
              <dt>Applications sent</dt>
              <dd>{beat >= 1 ? 74 : 51}</dd>
            </div>
          </dl>
          <p className={s.gaNote}>
            <b>{beat >= 1 ? 52 : 33}</b> of the {beat >= 1 ? 74 : 51} applications came from organic search
          </p>
        </div>
      </Win>

      <Win place="front" url="app.hubspot.com/contacts/deals/7714" active={beat >= 3} className={s.hub}>
        <div className={s.deal}>
          <p className={s.dealCrumb}>
            <Logo slug="hubspot" size={13} color="#ff7a59" /> Deals · Wholesale pipeline
          </p>
          <p className={s.dealName}>Gig Harbor bakery, two cafés</p>
          <dl className={s.dealProps}>
            <div>
              <dt>Deal stage</dt>
              <dd className={s.select} data-won={won ? "" : undefined} data-target="stage">
                {won ? "Closed won" : acts >= 3 ? "Tasting booked" : acts >= 2 ? "Samples sent" : "Applied"}
                <svg width="9" height="9" viewBox="0 0 9 9" aria-hidden="true">
                  <path d="M1.5 3 4.5 6l3-3" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>
                <Avatar letter="W" bg="#516f90" round /> Wen L.
              </dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>Organic search</dd>
            </div>
          </dl>
          <ol className={s.activity} role="list" data-target="activity">
            {ACTIVITY.slice(0, won ? 4 : acts).map((a, i) => (
              <li key={a.what} data-new={i > 0 ? "" : undefined}>
                <time>{a.at}</time>
                <b>{a.what}</b>
                <span>{a.from}</span>
              </li>
            ))}
          </ol>
        </div>
      </Win>
      <Cursor to={to} press={beat === 5 ? beat : undefined} />
    </div>
  );
}
