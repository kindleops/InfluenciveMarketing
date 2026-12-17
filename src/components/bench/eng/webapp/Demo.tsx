"use client";

import type { CSSProperties } from "react";
import { brand } from "@/config/brand";
import { Film, type ActDef } from "../Film";
import { Logo } from "../parts";
import s from "./demo.module.css";

/*
 * /services/web-app-development hero: a freight company's shipper portal,
 * one feature from pull request to production. Three acts:
 *
 *   Pull request  the change on GitHub: checks run (lint, types, unit and
 *                 end-to-end tests, a preview deploy), a review approves,
 *                 it merges.
 *   Preview       the feature in the preview build: a shipper books a dock
 *                 appointment for a shipment, and the table updates.
 *   Ship          the production deploy's log, then the first half hour
 *                 watched: traffic, errors, the slowest requests, with the
 *                 previous build one click away.
 */

const CHECKS = [
  { name: "Lint", detail: "eslint · 0 problems", t: "18s" },
  { name: "Types", detail: "tsc · no errors", t: "41s" },
  { name: "Unit tests", detail: "312 passed", t: "1m 12s" },
  { name: "End-to-end", detail: "48 passed · Chromium, WebKit", t: "3m 05s" },
  { name: "Preview", detail: "Deployed to preview-412", t: "1m 48s" },
];

const SHIPMENTS = [
  { id: "HF-20931", lane: "Memphis, TN → Dallas, TX", pallets: 22, ready: "Dec 18", appt: "Booked · Fri 8–10 AM" },
  { id: "HF-20944", lane: "Memphis, TN → Atlanta, GA", pallets: 14, ready: "Dec 18", appt: "" },
  { id: "HF-20952", lane: "Jackson, MS → Memphis, TN", pallets: 26, ready: "Dec 19", appt: "Booked · Mon 1–3 PM" },
  { id: "HF-20967", lane: "Memphis, TN → St. Louis, MO", pallets: 9, ready: "Dec 20", appt: "" },
];
const SLOTS = ["Thu 8–10 AM", "Thu 10 AM–12 PM", "Thu 1–3 PM", "Fri 8–10 AM"];

const LOG = [
  ["Cloning", "main @ 7c1e2a9 · Merge #412"],
  ["Installing", "pnpm install · 1,204 packages · cache hit"],
  ["Building", "next build · 38 routes · 26.4 s"],
  ["Migrating", "0042_add_appointments · applied"],
  ["Deploying", "Promoted to production · 3 regions"],
  ["Smoke test", "/shipments, /quotes, /login · 200"],
  ["Aliasing", "portal.haddonfreight.example"],
];

const ACTS: ActDef[] = [
  { key: "pr", label: "Pull request", caption: "Checked, reviewed, merged", beats: CHECKS.length + 2, delay: (b) => (b === 0 ? 500 : 330) },
  { key: "preview", label: "Preview", caption: "The feature, before it ships", beats: 4, delay: (b) => (b === 0 ? 700 : 600) },
  { key: "ship", label: "Ship", caption: "Deployed, then watched", beats: LOG.length + 1, delay: (b) => (b === 0 ? 400 : 330) },
];

/* Tall enough on phones for each act's last line. */
const PHONE = 570;

export function WebAppDemo() {
  return (
    <Film
      id="demo"
      label={`${brand.name} delivery view, demonstration: Haddon Freightworks shipper portal`}
      acts={ACTS}
      product={brand.name}
      ground="cool"
      phoneHeight={PHONE}
      project={{ mark: "H", name: "Haddon Freightworks", sub: "Shipper portal · Memphis, TN" }}
      tone={{ "--f-chrome-a": "#22272e", "--f-chrome-b": "#161a1f", "--f-accent": "#1f6feb", "--f-focus": "#7fb0ff" } as CSSProperties}
      render={(act, beat) => (act === 0 ? <PullRequest beat={beat} /> : act === 1 ? <Preview beat={beat} /> : <Ship beat={beat} />)}
    />
  );
}

/* The release being replaced, for the half hour before the new one goes live. */
const PREV_RPM = [248, 255, 251, 262, 258, 266, 259, 270, 264, 272, 266, 275, 269, 273, 268];
const PREV_P95 = [312, 318, 306, 314, 309, 316, 305, 311, 308, 314, 303, 310, 307, 312, 309];

function PullRequest({ beat }: { beat: number }) {
  const passed = Math.min(beat, CHECKS.length);
  const approved = beat > CHECKS.length;
  const merged = beat > CHECKS.length + 1;
  return (
    <div className={s.pr}>
      <div className={s.prHead}>
        <p className={s.repo}>
          <Logo slug="github" size={16} color="#1f2328" />
          <span>haddon / shipper-portal</span>
        </p>
        <p className={s.prTitle}>
          Add dock appointments to shipments <span>#412</span>
        </p>
        <p className={s.prMeta}>
          <span className={s.state} data-merged={merged ? "" : undefined}>
            {merged ? "Merged" : "Open"}
          </span>
          <span>
            <code>feat/appointments</code> into <code>main</code> · 9 commits · 23 files
          </span>
        </p>
      </div>
      <div className={s.prBody}>
        <div className={s.checks}>
          <p className={s.checksHead}>
            <b>{passed === CHECKS.length ? "All checks have passed" : "Some checks haven’t completed yet"}</b>
            <span>
              {passed} of {CHECKS.length}
            </span>
          </p>
          <ol className={s.checkList} role="list">
            {CHECKS.map((c, i) => {
              const st = i < passed ? "ok" : i === passed ? "run" : "wait";
              return (
                <li key={c.name} data-st={st}>
                  <span className={s.mark} aria-hidden="true" />
                  <b>{c.name}</b>
                  <span className={s.detail}>{st === "ok" ? c.detail : st === "run" ? "In progress" : "Queued"}</span>
                  <span className={s.t}>{st === "ok" ? c.t : ""}</span>
                </li>
              );
            })}
          </ol>
        </div>
        <aside className={s.review}>
          <p className={s.reviewer} data-on={approved ? "" : undefined}>
            <span className={s.avatar} aria-hidden="true">
              PN
            </span>
            <span>
              <b>Priya N.</b> {approved ? "approved these changes" : "requested as reviewer"}
            </span>
          </p>
          <p className={s.comment} data-on={approved ? "" : undefined}>
            Booked slots lock per dock, and the migration is additive. Good to go.
          </p>
          <span className={s.merge} data-merged={merged ? "" : undefined} data-ready={approved ? "" : undefined}>
            {merged ? "Merged into main" : "Squash and merge"}
          </span>
        </aside>
      </div>
    </div>
  );
}

function Preview({ beat }: { beat: number }) {
  const open = beat >= 1 && beat < 3;
  const picked = beat >= 2;
  const booked = beat >= 3;
  const toast = beat >= 4;
  return (
    <div className={s.preview}>
      <div className={s.browser}>
        <p className={s.url}>
          <span className={s.lock} aria-hidden="true" />
          <span className={s.addr}>preview-412.haddonfreight.example/shipments</span>
          <span className={s.badge}>Preview</span>
        </p>
        <div className={s.portal}>
          <nav className={s.side} aria-hidden="true">
            <b>Haddon</b>
            <span data-on="">Shipments</span>
            <span>Quotes</span>
            <span>Invoices</span>
            <span>Documents</span>
          </nav>
          <div className={s.main}>
            <p className={s.mainHead}>
              <b>Shipments</b>
              <span>Ready this week</span>
            </p>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">Shipment</th>
                  <th scope="col" className={s.hideS}>
                    Lane
                  </th>
                  <th scope="col">Pallets</th>
                  <th scope="col">Dock appointment</th>
                </tr>
              </thead>
              <tbody>
                {SHIPMENTS.map((r, i) => {
                  const target = i === 1;
                  return (
                    <tr key={r.id} data-target={target ? "" : undefined} data-flash={target && booked ? "" : undefined}>
                      <th scope="row">{r.id}</th>
                      <td className={s.hideS}>{r.lane}</td>
                      <td>{r.pallets}</td>
                      <td>
                        {r.appt ? (
                          <span className={s.booked}>{r.appt}</span>
                        ) : target && booked ? (
                          <span className={s.booked}>Booked · Thu 10 AM–12 PM</span>
                        ) : (
                          <span className={s.book} data-press={target && beat >= 1 ? "" : undefined}>
                            Book appointment
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className={s.picker} data-on={open ? "" : undefined}>
              <p>
                <b>HF-20944</b> · Memphis dock 3
              </p>
              <div className={s.slots}>
                {SLOTS.map((x, i) => (
                  <span key={x} data-pick={picked && i === 1 ? "" : undefined} data-full={i === 0 ? "" : undefined}>
                    {x}
                    {i === 0 ? " · full" : ""}
                  </span>
                ))}
              </div>
              <span className={s.confirm} data-ready={picked ? "" : undefined}>
                Confirm
              </span>
            </div>
            <p className={s.toast} data-on={toast ? "" : undefined}>
              Appointment booked. The carrier and the Memphis dock have been notified.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Ship({ beat }: { beat: number }) {
  const lines = Math.min(beat, LOG.length);
  const live = beat > LOG.length;
  /* Requests a minute over the first half hour, and the slowest requests (p95, ms). */
  const rpm = [212, 220, 218, 231, 240, 236, 252, 249, 258, 266, 262, 271, 268, 280, 276];
  const p95 = [318, 322, 305, 311, 296, 302, 309, 298, 301, 295, 304, 299, 293, 297, 301];
  const path = (arr: number[], lo: number, hi: number) => arr.map((v, i) => `${i ? "L" : "M"}${(i / (arr.length - 1)) * 300} ${60 - ((v - lo) / (hi - lo)) * 56}`).join("");
  return (
    <div className={s.ship}>
      <div className={s.log}>
        <p className={s.logHead}>
          <Logo slug="vercel" size={14} color="#15161a" />
          <b>Production deployment</b>
          <span className={s.logState}>{live ? "Ready" : "Building"}</span>
        </p>
        <ol className={s.logList} role="list">
          {LOG.map(([k, v], i) => (
            <li key={k} data-on={i < lines ? "" : undefined}>
              <span className={s.k}>{k}</span>
              <span className={s.v}>{v}</span>
            </li>
          ))}
        </ol>
        <p className={s.rollback}>
          Previous build <code>3f9d0b1</code> kept warm · <span>Instant rollback</span>
        </p>
      </div>
      <div className={s.watch} data-on="">
        <p className={s.watchHead}>
          <b>{live ? "First 30 minutes" : "Last 30 minutes"}</b>
          <span>{live ? "since 2:14 PM" : "build 3f9d0b1, still serving"}</span>
        </p>
        <div className={s.tiles}>
          <div className={s.tile}>
            <span>Requests a minute</span>
            <b>{live ? 276 : 268}</b>
            <svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
              <path d={path(live ? rpm : PREV_RPM, 180, 300)} vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <div className={s.tile}>
            <span>Slowest requests (p95)</span>
            <b>{live ? "301 ms" : "309 ms"}</b>
            <svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
              <path d={path(live ? p95 : PREV_P95, 250, 360)} vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <div className={s.tile}>
            <span>Server errors</span>
            <b>0</b>
            <em>{live ? "None since release" : "None in the last hour"}</em>
          </div>
          <div className={s.tile}>
            <span>Appointments booked</span>
            <b>{live ? 17 : "None"}</b>
            <em>{live ? "New feature, in use" : "Ships in this release"}</em>
          </div>
        </div>
        <ul className={s.events} role="list" data-on={live ? "" : undefined}>
          <li>
            <Logo slug="sentry" size={14} color="#362d59" />
            <span>No new issues in error tracking</span>
          </li>
          <li>
            <Logo slug="github" size={14} color="#15161a" />
            <span>Release notes posted to #412 for the dispatch team</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
