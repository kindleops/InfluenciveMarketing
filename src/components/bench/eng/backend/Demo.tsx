"use client";

import type { CSSProperties } from "react";
import { brand } from "@/config/brand";
import { Film, type ActDef } from "../Film";
import { Logo } from "../parts";
import s from "./demo.module.css";

/*
 * /services/backend-development hero: a regional food marketplace's
 * back end, through three things that go wrong in production and what
 * the code does about each. Three acts:
 *
 *   Retry       a checkout request whose response never reaches the
 *               phone; the app retries with the same idempotency key and
 *               gets the stored answer. One order, one charge.
 *   Outage      the CRM starts failing; sync jobs back off and retry, the
 *               ones that run out of attempts wait in a dead-letter queue,
 *               and when the CRM recovers the queue drains and they replay.
 *   Migration   a column added to a 1.3 million row table while the store
 *               stays open: added empty, filled in batches, indexed
 *               concurrently, then made required.
 */

const ACTS: ActDef[] = [
  { key: "retry", label: "Retry", caption: "One order, however many sends", beats: 5, delay: (b) => (b === 0 ? 600 : 800) },
  { key: "outage", label: "Outage", caption: "The CRM fails, nothing is lost", beats: 8, delay: (b) => (b === 0 ? 500 : 520) },
  { key: "migration", label: "Migration", caption: "Schema change, store open", beats: 8, delay: (b) => (b === 0 ? 500 : 560) },
];

/* Tall enough on phones for each act's last line. */
const PHONE = 560;

export function BackendDemo() {
  return (
    <Film
      id="demo"
      label={`${brand.name} back-end console, demonstration: Nettlefield Market orders API`}
      acts={ACTS}
      product={brand.name}
      ground="cool"
      opening="finished"
      phoneHeight={PHONE}
      project={{ mark: "N", name: "Nettlefield Market", sub: "Orders API · Burlington, VT" }}
      tone={{ "--f-chrome-a": "#1f2630", "--f-chrome-b": "#171c24", "--f-accent": "#2f6fd6", "--f-focus": "#9cc0ff" } as CSSProperties}
      render={(act, beat) => (act === 0 ? <Retry beat={beat} /> : act === 1 ? <Outage beat={beat} /> : <Migration beat={beat} />)}
    />
  );
}

const spark = (arr: number[], lo: number, hi: number, w = 300, h = 60) =>
  arr.map((v, i) => `${i ? "L" : "M"}${((i / (arr.length - 1)) * w).toFixed(1)} ${(h - 2 - ((v - lo) / (hi - lo)) * (h - 4)).toFixed(1)}`).join("");

/* ---- act 1: retry ------------------------------------------------------------------ */
const P95 = [104, 98, 112, 101, 96, 108, 115, 99, 103, 110, 97, 102, 106, 100, 109, 98, 104, 101, 111, 99];

function Retry({ beat }: { beat: number }) {
  const first = beat >= 1;
  const resent = beat >= 2;
  const replayed = beat >= 3;
  const checked = beat >= 4;
  return (
    <div className={s.retry}>
      <div className={s.console}>
        <p className={s.req}>
          <span className={s.method}>POST</span>
          <code>/v1/orders</code>
          <span className={s.from}>Nettlefield app · iOS</span>
        </p>
        <pre className={s.code}>
          <span>
            <i>Idempotency-Key:</i> 3f6c1e0a-77b2-4d1e-9a0c-58e2d1b4c907
          </span>
          <span>{"{"}</span>
          <span>{`  "cart": "cart_51kq",`}</span>
          <span>{`  "pickup": "Church St · Sat 9–11 AM",`}</span>
          <span>{`  "total": 8640`}</span>
          <span>{"}"}</span>
        </pre>
        <ol className={s.attempts} role="list">
          <li data-on={first ? "" : undefined}>
            <span className={s.n}>1</span>
            <p>
              <b>201 Created</b> · order <code>ord_8HX2</code> · 412 ms
              <span>The phone lost signal; the app never saw the reply.</span>
            </p>
          </li>
          <li data-on={resent ? "" : undefined}>
            <span className={s.n}>2</span>
            <p>
              <b>{replayed ? "201 Created" : "Sent again, same key"}</b>
              {replayed ? (
                <>
                  {" "}
                  · order <code>ord_8HX2</code> · 9 ms
                </>
              ) : null}
              <span>{replayed ? "Stored reply returned. Idempotent-Replayed: true" : "Retrying after 2 s"}</span>
            </p>
          </li>
        </ol>
        <ol className={s.log} role="list" aria-label="Server log">
          <li data-on={first ? "" : undefined}>
            <time>2:02:11.204</time> orders.create key=3f6c… <b>committed</b> ord_8HX2
          </li>
          <li data-on={first ? "" : undefined}>
            <time>2:02:11.230</time> payments.charge $86.40 <b>succeeded</b>
          </li>
          <li data-on={replayed ? "" : undefined}>
            <time>2:02:13.618</time> orders.create key=3f6c… <b>replayed</b> stored 201
          </li>
        </ol>
      </div>
      <div className={s.side}>
        <div className={s.card}>
          <p className={s.cardHead}>
            <Logo slug="postgresql" size={14} color="#336791" />
            <b>What the database holds</b>
          </p>
          <dl className={s.rows}>
            <div>
              <dt>orders for cart_51kq</dt>
              <dd>{first ? 1 : 0}</dd>
            </div>
            <div>
              <dt>card charges</dt>
              <dd>{first ? "1 · $86.40" : 0}</dd>
            </div>
            <div>
              <dt>idempotency keys</dt>
              <dd>{first ? "1, kept 24 h" : 0}</dd>
            </div>
          </dl>
          <p className={s.ok} data-on={checked ? "" : undefined}>
            {checked ? "Two sends, one order, one charge." : "Checking…"}
          </p>
        </div>
        <div className={s.card}>
          <p className={s.cardHead}>
            <b>POST /v1/orders, last hour</b>
          </p>
          <div className={s.lat}>
            <span>
              p50 <b>41 ms</b>
            </span>
            <span>
              p95 <b>104 ms</b>
            </span>
            <span>
              p99 <b>238 ms</b>
            </span>
          </div>
          <svg className={s.spark} viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
            <path d={spark(P95, 60, 140)} vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ---- act 2: outage ----------------------------------------------------------------- */
const DEPTH = [12, 10, 14, 60, 180, 420, 760, 1100, 1380, 1520, 1210, 700, 240, 40, 12, 10];
const JOBS = [
  { id: "crm.sync_contact 8841", attempt: 3, note: "503 · retry in 8 s" },
  { id: "crm.sync_order 8843", attempt: 2, note: "503 · retry in 4 s" },
  { id: "crm.sync_contact 8846", attempt: 5, note: "Out of attempts · dead letters" },
  { id: "email.receipt 8847", attempt: 1, note: "Sent · not affected" },
];

function Outage({ beat }: { beat: number }) {
  const upto = Math.min(DEPTH.length, 2 + beat * 2);
  const down = beat >= 1 && beat < 5;
  const back = beat >= 5;
  const drained = beat >= 7;
  const pts = DEPTH.slice(0, upto);
  const W = 520;
  const H = 150;
  const x = (i: number) => (i / (DEPTH.length - 1)) * W;
  const y = (v: number) => H - 4 - (v / 1600) * (H - 12);
  return (
    <div className={s.outage}>
      <div className={s.chartCard}>
        <p className={s.cardHead}>
          <Logo slug="redis" size={14} color="#d82c20" />
          <b>Queue depth · crm-sync</b>
          <span className={s.status} data-tone={back ? "ok" : down ? "bad" : undefined}>
            {back ? "HubSpot responding" : down ? "HubSpot returning 503" : "Healthy"}
          </span>
        </p>
        <svg className={s.depth} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {[400, 800, 1200].map((g) => (
            <line key={g} x1="0" x2={W} y1={y(g)} y2={y(g)} />
          ))}
          <path d={pts.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join("")} vectorEffect="non-scaling-stroke" />
        </svg>
        <p className={s.axis} aria-hidden="true">
          <span>2:00 PM</span>
          <span>2:15</span>
          <span>2:30</span>
          <span>2:45</span>
        </p>
        <dl className={s.stats}>
          <div>
            <dt>Waiting</dt>
            <dd>{pts[pts.length - 1].toLocaleString("en-US")}</dd>
          </div>
          <div>
            <dt>Dead letters</dt>
            <dd>{drained ? "0 · 3 replayed" : beat >= 3 ? "3" : "0"}</dd>
          </div>
          <div>
            <dt>Checkout</dt>
            <dd>Unaffected</dd>
          </div>
        </dl>
      </div>
      <div className={s.jobs}>
        <p className={s.cardHead}>
          <b>Jobs</b>
          <span className={s.muted}>backoff 1 s, 2 s, 4 s, 8 s, 16 s</span>
        </p>
        <ol role="list">
          {JOBS.map((j, i) => {
            const on = beat >= 1 + Math.min(i, 2);
            const done = drained && i < 3;
            const retrying = back && !drained && i < 3;
            return (
              <li key={j.id} data-on={on || i === 3 ? "" : undefined} data-done={done ? "" : undefined}>
                <code>{j.id}</code>
                <span>{done ? "Delivered after recovery" : retrying ? (i === 2 ? "Replaying from dead letters" : "Retrying now, HubSpot back") : on ? `Attempt ${j.attempt} · ${j.note}` : "Queued"}</span>
              </li>
            );
          })}
        </ol>
        <p className={s.note}>Checkout writes the order first and queues the CRM update, so a CRM outage never blocks a sale.</p>
      </div>
    </div>
  );
}

/* ---- act 3: migration ---------------------------------------------------------------- */
const STEPS = [
  { sql: "alter table orders add column pickup_window_id bigint;", note: "Instant: no rewrite, no default" },
  { sql: "update orders set pickup_window_id = … where id between $1 and $2;", note: "Backfill in batches of 5,000" },
  { sql: "create index concurrently orders_pickup_window_idx on orders (pickup_window_id);", note: "Built without blocking writes" },
  { sql: "alter table orders add constraint pickup_window_required check (pickup_window_id is not null) not valid;", note: "Applies to new rows at once" },
  { sql: "alter table orders validate constraint pickup_window_required;", note: "Checks existing rows without blocking writes" },
];
const TOTAL = 1_284_000;
const LIVE = [108, 112, 104, 110, 115, 109, 113, 106, 111, 118, 110, 107, 112, 109, 105, 111];
/* Orders placed a minute through the migration: a Saturday-morning rush, unbroken. */
const PER_MIN = [14, 16, 15, 18, 21, 19, 22, 24, 23, 26, 25, 27, 24, 26, 28, 27];

function Migration({ beat }: { beat: number }) {
  // Beats: 1 add column, 2–4 backfill, 5 index, 6 constraint, 7 validate, 8 done.
  const step = beat <= 0 ? -1 : beat === 1 ? 0 : beat <= 4 ? 1 : beat - 3;
  const filled = beat < 2 ? 0 : beat >= 5 ? TOTAL : Math.round((TOTAL * (beat - 1)) / 3.4 / 1000) * 1000;
  const done = beat >= 8;
  return (
    <div className={s.migration}>
      <div className={s.steps}>
        <p className={s.cardHead}>
          <Logo slug="postgresql" size={14} color="#336791" />
          <b>0058_pickup_windows</b>
          <span className={s.status} data-tone={done ? "ok" : undefined}>
            {done ? "Applied" : "Running"}
          </span>
        </p>
        <ol role="list">
          {STEPS.map((x, i) => {
            const st = done || i < step ? "done" : i === step ? "run" : "wait";
            return (
              <li key={x.sql} data-st={st}>
                <span className={s.mark} aria-hidden="true" />
                <div>
                  <code>{x.sql}</code>
                  <span>{st === "wait" ? "Next" : x.note}</span>
                  {i === 1 && (
                    <span className={s.progress}>
                      <span style={{ width: `${(filled / TOTAL) * 100}%` }} />
                      <small>
                        {filled.toLocaleString("en-US")} of {TOTAL.toLocaleString("en-US")} rows
                      </small>
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className={s.live}>
        <p className={s.cardHead}>
          <b>The store, meanwhile</b>
        </p>
        <div className={s.liveRow}>
          <span>Checkout p95</span>
          <b>{LIVE[Math.min(LIVE.length - 1, beat * 2)]} ms</b>
        </div>
        <svg className={s.spark} viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
          <path d={spark(LIVE.slice(0, Math.max(2, beat * 2 + 2)), 60, 160, (300 * (Math.max(2, beat * 2 + 2) - 1)) / (LIVE.length - 1))} vectorEffect="non-scaling-stroke" />
        </svg>
        <dl className={s.rows}>
          <div>
            <dt>Longest lock</dt>
            <dd>{beat >= 1 ? "38 ms" : "–"}</dd>
          </div>
          <div>
            <dt>Replica lag</dt>
            <dd>{beat >= 2 ? "under 1 s" : "–"}</dd>
          </div>
          <div>
            <dt>Batches</dt>
            <dd>
              {Math.ceil(filled / 5000)} of {Math.ceil(TOTAL / 5000)}
            </dd>
          </div>
          <div>
            <dt>Orders placed</dt>
            <dd>{(214 + beat * 9).toLocaleString("en-US")}</dd>
          </div>
        </dl>
        <div className={s.perMin}>
          <p className={s.liveRow}>
            <span>Orders a minute</span>
            <b>{PER_MIN[Math.min(PER_MIN.length - 1, beat * 2)]}</b>
          </p>
          <ul className={s.bars} role="list" aria-label="Orders a minute through the migration, never interrupted">
            {PER_MIN.map((v, i) => (
              <li key={i} data-on={i <= beat * 2 ? "" : undefined} style={{ height: `${(v / 30) * 100}%` }} />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
