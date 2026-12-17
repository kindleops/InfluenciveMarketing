"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { reduced } from "@/components/bench/seo/motion";
import s from "./switchboard.module.css";

/*
 * The /services hero: every service on one board. Pick one (or let the
 * board walk through them) and the stage shows a small piece of that
 * discipline's real work, from the same invented client its own page
 * uses where it has one: a deploy log, a budget report, a trace, a test.
 */

export type Board = { title: string; items: { slug: string; href: string; label: string; thesis?: string }[] }[];

type Artifact = { title: string; sub: string; note?: string } & (
  | { kind: "rows"; items: [string, string, ("ok" | "warn" | "bad")?][] }
  | { kind: "bars"; items: [string, number, string][] }
  | { kind: "log"; items: [string, string, ("ok" | "warn" | "bad")?][] }
);

const ART: Record<string, Artifact> = {
  "web-app-development": {
    note: "Each merge deploys on its own, and the build before it stays warm for a one-click rollback.",
    kind: "log",
    title: "Production deployment",
    sub: "Haddon Freightworks · shipper portal",
    items: [
      ["Cloning", "main @ 7c1e2a9 · Merge #412"],
      ["Building", "next build · 38 routes · 26.4 s"],
      ["Migrating", "0042_add_appointments · applied"],
      ["Deploying", "Promoted to production · 3 regions", "ok"],
    ],
  },
  "frontend-development": {
    note: "Every pull request is measured on a mid-range phone profile and has to fit the budgets to merge.",
    kind: "bars",
    title: "Budgets on pull request #88",
    sub: "Pinemark · cabin search",
    items: [
      ["Largest paint", 1.9 / 2.5, "1.9 s of 2.5 s"],
      ["Response to input", 140 / 200, "140 ms of 200 ms"],
      ["Layout shift", 0.03 / 0.1, "0.03 of 0.10"],
      ["JavaScript", 176 / 200, "176 KB of 200 KB"],
    ],
  },
  "backend-development": {
    note: "The app retried after losing signal. The idempotency key turned the second send into the stored reply.",
    kind: "rows",
    title: "POST /v1/orders, sent twice",
    sub: "Nettlefield Market · orders API",
    items: [
      ["Attempt 1", "201 · ord_8HX2 · reply lost"],
      ["Attempt 2, same key", "201 · ord_8HX2 · replayed"],
      ["Orders created", "1", "ok"],
      ["Cards charged", "1", "ok"],
    ],
  },
  "web-design": {
    note: "Reviewed against what a visitor on a phone needs first: what you do, where, and how to reach you.",
    kind: "rows",
    title: "Homepage, design review",
    sub: "Thistlerock Heating & Air",
    items: [
      ["Headline", "Says what, where, how fast"],
      ["Call to action", "Above the fold on a phone"],
      ["Body text contrast", "Passes AA", "ok"],
      ["Service area pages", "6 of 6 drafted"],
    ],
  },
  branding: {
    note: "The identity ships as tokens and components, so the site and the product draw from one source.",
    kind: "rows",
    title: "Identity system",
    sub: "Pinemark · cabin booking",
    items: [
      ["Wordmark", "Final, 3 lockups", "ok"],
      ["Color tokens", "8, each checked for contrast"],
      ["Type", "2 families, 7 sizes"],
      ["Usage guide", "In review"],
    ],
  },
  "ai-automation": {
    note: "Rules handle what they can. The model reads only what they can’t, and a person approves the exception.",
    kind: "log",
    title: "Accounts payable run",
    sub: "Corlane Supply · Columbus, OH",
    items: [
      ["Rule", "Invoice 20417 matched to PO 7731"],
      ["Model", "Freight line $300.00 not on the PO", "warn"],
      ["Slack", "Sent to #ap-review"],
      ["Person", "Maya R. approved · bill created", "ok"],
    ],
  },
  "ai-agent-development": {
    note: "The agent can draft a refund but not issue one over its limit. That step waits for a person.",
    kind: "rows",
    title: "Trace · refund request",
    sub: "Quarrow Outfitters · support agent",
    items: [
      ["orders.lookup", "Order found · 0.3 s"],
      ["policy.search", "Within 30-day window · 0.4 s"],
      ["refunds.draft", "$189.00 drafted"],
      ["approval", "Waiting for a person", "warn"],
    ],
  },
  "workflow-automation": {
    note: "A rate limit on the accounting API is retried with backoff under one idempotency key, so nothing posts twice.",
    kind: "log",
    title: "Execution 88213",
    sub: "Thistlerock Heating & Air · new request",
    items: [
      ["Form", "Request received"],
      ["HubSpot", "Contact found"],
      ["QuickBooks", "429 · retrying in 2 s", "warn"],
      ["QuickBooks", "200 · estimate drafted", "ok"],
    ],
  },
  "custom-ai-development": {
    note: "Every change to prompts, retrieval or model is scored on the same real questions before it ships.",
    kind: "bars",
    title: "Evaluation · 120 real questions",
    sub: "Wrenfield Instruments · service assistant",
    items: [
      ["Correct", 108 / 120, "108 of 120"],
      ["Cites a source", 116 / 120, "116 of 120"],
      ["Says it doesn’t know", 14 / 16, "14 of 16"],
    ],
  },
  seo: {
    note: "Technical issues are fixed in order of how many pages they keep out of the index.",
    kind: "rows",
    title: "Crawl · 1,204 URLs",
    sub: "Pinemark · cabin booking",
    items: [
      ["Indexable", "1,118"],
      ["Redirect chains", "12, fixed", "ok"],
      ["Missing canonical", "0", "ok"],
      ["Thin location pages", "9, merged into 3", "warn"],
    ],
  },
  "local-seo": {
    note: "Listings that disagree on name, address or phone are found and corrected at the source.",
    kind: "rows",
    title: "Business Profile · Raleigh, NC",
    sub: "Thistlerock Heating & Air",
    items: [
      ["Primary category", "HVAC contractor"],
      ["Reviews answered", "48 of 48", "ok"],
      ["Listings matching", "31 of 33", "warn"],
      ["Service areas", "6 cities"],
    ],
  },
  "paid-media": {
    note: "The ad platform learns from quotes the CRM marks qualified, not from every form fill.",
    kind: "rows",
    title: "Conversions, imported from the CRM",
    sub: "Haddon Freightworks · quote requests",
    items: [
      ["Quote forms", "214"],
      ["Qualified in HubSpot", "61"],
      ["Sent back to Google Ads", "61, with deal value", "ok"],
      ["Bidding on", "Qualified quotes"],
    ],
  },
  cro: {
    note: "The test runs to the sample size planned before it started, not until it looks good.",
    kind: "rows",
    title: "Test · shorter checkout",
    sub: "Pinemark · booking flow",
    items: [
      ["Visitors per arm", "4,210 of 6,000 planned"],
      ["Completed, control", "131"],
      ["Completed, variant", "162"],
      ["Decision", "Waiting for the planned sample", "warn"],
    ],
  },
  "marketing-automation": {
    note: "A lead is scored, routed and given a follow-up task in the CRM moments after the form.",
    kind: "log",
    title: "Lead routing",
    sub: "Wrenfield Instruments · demo requests",
    items: [
      ["Form", "Demo request · lab manager"],
      ["Score", "42 · marketing qualified"],
      ["Route", "Assigned to Jordan K."],
      ["Task", "Follow-up created in HubSpot", "ok"],
    ],
  },
  "email-marketing": {
    note: "Each email in the series is triggered by what the subscriber did, not by a calendar.",
    kind: "rows",
    title: "Welcome series · 4 emails",
    sub: "Quarrow Outfitters",
    items: [
      ["Sent", "1,920"],
      ["Delivered", "1,904", "ok"],
      ["Replies", "31"],
      ["Unsubscribed", "6"],
    ],
  },
  "social-media": {
    note: "Posts move from draft to review to scheduled in one shared calendar.",
    kind: "rows",
    title: "Calendar · week of Dec 14",
    sub: "Quarrow Outfitters",
    items: [
      ["Mon", "Short video · scheduled", "ok"],
      ["Wed", "Customer story · in review", "warn"],
      ["Fri", "Gear check · draft"],
      ["Sat", "Community replies · daily"],
    ],
  },
  "content-marketing": {
    note: "Briefs start from what the searcher is trying to decide, and cite primary sources.",
    kind: "rows",
    title: "Brief · what a heat pump costs",
    sub: "Thistlerock Heating & Air",
    items: [
      ["Search intent", "Cost research before a quote"],
      ["Outline", "7 sections"],
      ["Sources", "3 cited, all primary"],
      ["Status", "In edit", "warn"],
    ],
  },
  "marketing-analytics": {
    note: "Pipeline is counted from CRM deals, joined back to the source of the first visit.",
    kind: "bars",
    title: "Qualified pipeline by source, Q4",
    sub: "Haddon Freightworks",
    items: [
      ["Organic search", 0.92, "46 deals"],
      ["Paid search", 0.62, "31 deals"],
      ["Referral", 0.36, "18 deals"],
      ["Email", 0.18, "9 deals"],
    ],
  },
};

/* "Web app development" reads "web app development" mid-sentence; "SEO" and "AI automation" keep their capitals. */
const lower = (t: string) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);

const fallback = (label: string, thesis?: string): Artifact => ({ kind: "rows", title: label, sub: thesis ?? "", items: [] });

function Stage({ art, href, label }: { art: Artifact; href: string; label: string }) {
  return (
    <div className={s.stage}>
      <p className={s.stageHead}>
        <span>
          <b>{art.title}</b>
          <small>{art.sub}</small>
        </span>
      </p>
      {art.kind === "bars" ? (
        <ul className={s.bars} role="list">
          {art.items.map(([k, v, t], i) => (
            <li key={k} style={{ "--i": i } as CSSProperties}>
              <span>{k}</span>
              <span className={s.track}>
                <span style={{ width: `${Math.min(1, v) * 100}%` }} />
              </span>
              <b>{t}</b>
            </li>
          ))}
        </ul>
      ) : (
        <ul className={art.kind === "log" ? s.log : s.rows} role="list">
          {art.items.map(([k, v, tone], i) => (
            <li key={`${k}${i}`} data-tone={tone} style={{ "--i": i } as CSSProperties}>
              <span>{k}</span>
              <b>{v}</b>
            </li>
          ))}
        </ul>
      )}
      {art.note && <p className={s.note}>{art.note}</p>}
      <Link href={href} className={s.open}>
        Open the {lower(label)} page
      </Link>
    </div>
  );
}

export function Switchboard({ board }: { board: Board }) {
  const all = board.flatMap((g) => g.items);
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(false);
  const [touched, setTouched] = useState(false);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  /* Under reduced motion the board never moves on its own. */
  useEffect(() => {
    if (!reduced()) return;
    const raf = requestAnimationFrame(() => setStill(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || touched || reduced()) return;
    const io = new IntersectionObserver(([e]) => setAuto(!!e?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [touched]);

  useEffect(() => {
    if (!auto || touched || still) return;
    const t = window.setTimeout(() => setAt((n) => (n + 1) % all.length), 2600);
    return () => window.clearTimeout(t);
  }, [auto, touched, still, at, all.length]);

  const pick = (i: number) => {
    setTouched(true);
    setAuto(false);
    setAt(i);
  };

  const cur = all[at];
  const art = ART[cur.slug] ?? fallback(cur.label, cur.thesis);
  const groupOf = (slug: string) => board.findIndex((g) => g.items.some((x) => x.slug === slug));
  const curGroup = groupOf(cur.slug);
  const indexOf = (slug: string) => all.findIndex((x) => x.slug === slug);

  return (
    <div className={s.board} ref={root} id="board" data-playing={auto && !touched && !still ? "" : undefined} data-still={still ? "" : undefined}>
      <div className={s.groups}>
        {board.map((g, gi) => (
          <div key={g.title} className={s.group} data-on={gi === curGroup ? "" : undefined}>
            <p className={s.groupTitle}>{g.title}</p>
            <ul role="list">
              {g.items.map((x) => {
                const i = indexOf(x.slug);
                return (
                  <li key={x.slug}>
                    <button type="button" className={s.item} aria-pressed={i === at} aria-controls="board-stage" onClick={() => pick(i)}>
                      {x.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className={s.right} id="board-stage" aria-live={touched ? "polite" : "off"}>
        <div className={s.stageTop}>
          <p className={s.thesis}>
            <span>{board[curGroup].title}</span>
            {cur.thesis}
          </p>
          {!touched && !still && (
            <button type="button" className={s.pause} onClick={() => setTouched(true)}>
              Stop the tour
            </button>
          )}
        </div>
        <Stage key={cur.slug} art={art} href={cur.href} label={cur.label} />
      </div>
    </div>
  );
}
