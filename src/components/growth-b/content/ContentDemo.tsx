"use client";

import type { CSSProperties } from "react";
import { Count } from "@/components/bench/seo/motion";
import { brand } from "@/config/brand";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { BarLead, Workspace, type ActDef } from "../kit/Workspace";
import s from "./content.module.css";

/*
 * The /services/content-marketing hero: a freight audit software company's
 * editorial program in the content studio, one piece followed through.
 *
 *   Plan        the editorial board by stage; one idea moves to Briefed and
 *               its brief fills in: the reader, the question, the expert
 *               and the interview, the search intent, the channels.
 *   Draft       the draft built from that interview, every claim numbered
 *               to its source; the expert corrects one line; the checks
 *               clear and it is ready to publish.
 *   Distribute  the published guide; each channel in its plan goes out;
 *               the CRM shows the accounts in pipeline that read it.
 */

const ACTS: ActDef[] = [
  { key: "plan", label: "Plan", caption: "Calendar and brief", delays: [1100, 1500] },
  { key: "draft", label: "Draft", caption: "Sourced and reviewed", delays: [1400, 1600] },
  { key: "ship", label: "Distribute", caption: "One piece, every channel", delays: [1200, 1600] },
];

const PIECE = "Where duplicate freight charges hide";

export function ContentDemo({ id }: { id: string }) {
  return (
    <Workspace
      id={id}
      label={`${brand.name} content studio, demonstration: Marrowline, freight audit software, Chicago`}
      acts={ACTS}
      theme={s.theme}
      chrome="light"
      bar={<BarLead product={brand.name} initial="M" name="Marrowline" host="Content studio" tint="linear-gradient(160deg, #2c7a63, #17483b)" />}
    >
      {(film) => (
        <>
          {film.act === 0 && <PlanAct beat={film.beat} />}
          {film.act === 1 && <DraftAct beat={film.beat} />}
          {film.act === 2 && <ShipAct beat={film.beat} />}
        </>
      )}
    </Workspace>
  );
}

/* ---- plan ------------------------------------------------------------------------ */

type Kind = "Guide" | "Analysis" | "Newsletter" | "Sales";
const KIND_COLOR: Record<Kind, string> = { Guide: "#1d5c4a", Analysis: "#6a3fa0", Newsletter: "#1f5f8b", Sales: "#9a4a12" };

const COLUMNS: { name: string; cards: { title: string; kind: Kind; who: string; when?: string }[] }[] = [
  {
    name: "Ideas",
    cards: [
      { title: "Detention charges, explained for AP", kind: "Guide", who: "From sales calls" },
      { title: "What carriers bill after the fact", kind: "Analysis", who: "From audit data" },
    ],
  },
  { name: "Briefed", cards: [{ title: "A year-end close checklist for freight", kind: "Sales", who: "Ruth A." }] },
  { name: "Drafting", cards: [{ title: "Fuel surcharge tables, read line by line", kind: "Guide", who: "Owen P.", when: "Due Dec 12" }] },
  { name: "Scheduled", cards: [{ title: "December audit notes", kind: "Newsletter", who: "Owen P.", when: "Dec 16" }] },
];

function Card({ title, kind, who, when, moved }: { title: string; kind: Kind; who: string; when?: string; moved?: boolean }) {
  return (
    <li className={s.card} data-moved={moved ? "" : undefined}>
      <span className={s.kind} style={{ "--k": KIND_COLOR[kind] } as CSSProperties}>
        {kind}
      </span>
      <span className={s.cardTitle}>{title}</span>
      <span className={s.cardMeta}>
        <span>{who}</span>
        {when && <span>{when}</span>}
      </span>
    </li>
  );
}

function PlanAct({ beat }: { beat: number }) {
  const moved = beat >= 1;
  const filled = beat >= 2;
  return (
    <div className={s.plan} data-brief={moved ? "" : undefined}>
      <div className={s.board} aria-label="Editorial board, December">
        <p className={s.boardHead}>
          <b>Editorial board</b>
          <span>December</span>
        </p>
        <div className={s.columns}>
          {COLUMNS.map((c, ci) => (
            <section key={c.name} className={s.column} aria-label={c.name}>
              <p className={s.colName}>
                {c.name}
                <span>{c.cards.length + ((ci === 0 && !moved) || (ci === 1 && moved) ? 1 : 0)}</span>
              </p>
              <ul className={s.cards}>
                {ci === 0 && !moved && <Card title={PIECE} kind="Guide" who="From audit data" />}
                {ci === 1 && moved && <Card title={PIECE} kind="Guide" who="Ruth A." moved />}
                {c.cards.map((x) => (
                  <Card key={x.title} {...x} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>

      <aside className={s.brief} aria-label="Brief" aria-hidden={moved ? undefined : true}>
        <p className={s.briefHead}>
          <span className={s.kind} style={{ "--k": KIND_COLOR.Guide } as CSSProperties}>
            Guide
          </span>
          Brief
        </p>
        <p className={s.briefTitle}>{PIECE}</p>
        <dl className={s.fields}>
          <div>
            <dt>Reader</dt>
            <dd>AP and logistics managers at mid-size shippers</dd>
          </div>
          <div>
            <dt>The question</dt>
            <dd>&ldquo;Why are we paying twice for the same load?&rdquo;</dd>
          </div>
          <div data-on={filled ? "" : undefined}>
            <dt>Expert</dt>
            <dd className={s.expert}>
              Ruth A., Head of Audit
              <span className={s.booked}>
                Zoom interview · Tue 10:00 AM
              </span>
            </dd>
          </div>
          <div data-on={filled ? "" : undefined}>
            <dt>Search intent</dt>
            <dd>&ldquo;duplicate freight invoice&rdquo; · wants a checklist, not a pitch</dd>
          </div>
          <div data-on={filled ? "" : undefined}>
            <dt>Channels</dt>
            <dd>Newsletter, Ruth on LinkedIn, sales one-pager</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}

/* ---- draft ------------------------------------------------------------------------ */

const SOURCES = [
  { n: 1, what: "Interview with Ruth A., Head of Audit", note: "Recorded Nov 18, 42 min" },
  { n: 2, what: "Marrowline audit data, 2025 invoices", note: "Internal, checked by the data team" },
  { n: 3, what: "Rate confirmation checklist", note: "Audit team, current version" },
];

const CHECKS = ["Every claim has a source", "Expert has approved", "Answers the brief's question", "Title and description for search"];

function DraftAct({ beat }: { beat: number }) {
  const comment = beat >= 1;
  const done = beat >= 2;
  return (
    <div className={s.draft} data-comment={comment ? "" : undefined} data-done={done ? "" : undefined}>
      <article className={s.doc}>
        <p className={s.docKicker}>Guide · Draft 2</p>
        <h3 className={s.docTitle}>{PIECE}</h3>
        <p className={s.byline}>From an interview with Ruth A., Head of Audit</p>
        <p className={s.para}>
          Most duplicate charges are not the same invoice sent twice. They are the same shipment billed under two reference numbers,{" "}
          <span className={s.edit}>
            often <del>a week</del>
            <ins>weeks</ins> apart
          </span>
          , by a carrier and its broker.<sup>1</sup>
        </p>
        <p className={s.para}>
          In Marrowline&apos;s audit of 2025 invoices, most duplicates came from accessorials: detention, liftgate and redelivery charged on the original bill and again on a correction.<sup>2</sup>
        </p>
        <p className={s.para}>
          Three checks catch most of them before payment: match on shipment, not invoice number; compare accessorials with the rate confirmation; hold any correction until the original is voided.<sup>3</sup>
        </p>
      </article>

      <aside className={s.rail}>
        <div className={s.railBlock}>
          <p className={s.railHead}>Sources</p>
          <ol className={s.sources}>
            {SOURCES.map((x) => (
              <li key={x.n}>
                <span className={s.num}>{x.n}</span>
                <span>
                  {x.what}
                  <small>{x.note}</small>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className={s.comment} aria-hidden={comment ? undefined : true}>
          <p className={s.commentWho}>
            <span className={s.face} aria-hidden="true">
              R
            </span>
            Ruth A.
            <span className={s.commentState}>{done ? "Resolved" : "Suggested an edit"}</span>
          </p>
          <p className={s.commentText}>In our data it is weeks, not days. Changed it.</p>
        </div>
        <div className={s.checks} aria-hidden={done ? undefined : true}>
          <p className={s.railHead}>Ready to publish</p>
          <ul>
            {CHECKS.map((c, i) => (
              <li key={c} style={{ "--i": i } as CSSProperties}>
                <span className={s.tick} aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

/* ---- distribute ------------------------------------------------------------------- */

const CHANNELS: { name: string; detail: string; result: string; logo?: "mailchimp" | "hubspot" }[] = [
  { name: "Newsletter", detail: "December audit notes, lead story", result: "Sent Tue 8:00 AM", logo: "mailchimp" },
  { name: "LinkedIn", detail: "Ruth A., in her own words", result: "Posted" },
  { name: "Sales one-pager", detail: "The three checks, for open deals", result: "In the deal room" },
  { name: "Promotion", detail: "To the target account list", result: "Live, 240 accounts" },
];

const DEALS = [
  { account: "Food distributor, Columbus", stage: "Proposal", amount: 84000 },
  { account: "Beverage co-packer, Des Moines", stage: "Negotiation", amount: 72000 },
  { account: "Building supply, Milwaukee", stage: "Discovery", amount: 56000 },
];
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

function ShipAct({ beat }: { beat: number }) {
  const out = beat >= 1;
  const crm = beat >= 2;
  return (
    <div className={s.ship} data-out={out ? "" : undefined} data-crm={crm ? "" : undefined}>
      <div className={s.site}>
        <p className={s.url}>marrowline.example/guides/duplicate-freight-charges</p>
        <div className={s.page}>
          <p className={s.siteNav}>
            <span className={s.siteLogo}>Marrowline</span>
            <span>Product</span>
            <span>Guides</span>
          </p>
          <p className={s.siteKicker}>Guide</p>
          <p className={s.siteTitle}>{PIECE}</p>
          <p className={s.siteBy}>Ruth A., Head of Audit</p>
          <p className={s.siteLead}>Most duplicates are one load billed twice under two references. Three checks catch them before payment.</p>
          <ol className={s.siteList}>
            <li>Match on shipment, not invoice number</li>
            <li>Check accessorials against the rate confirmation</li>
            <li>Hold corrections until the original is voided</li>
          </ol>
          <span className={s.siteCta}>Run a sample audit</span>
        </div>
      </div>

      <div className={s.plan2}>
        <p className={s.railHead}>Distribution</p>
        <ul className={s.channels}>
          {CHANNELS.map((c, i) => (
            <li key={c.name} style={{ "--i": i } as CSSProperties}>
              <span className={s.chName}>
                {c.logo && <BrandLogo slug={c.logo} size={13} />}
                {c.name}
              </span>
              <span className={s.chDetail}>{c.detail}</span>
              <span className={s.chState}>{out ? c.result : "Planned"}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.crm} aria-hidden={crm ? undefined : true}>
        <p className={s.crmHead}>
          <BrandLogo slug="hubspot" size={14} /> Content influence
        </p>
        <div className={s.kpis}>
          <p>
            <b>
              <Count value={crm ? 14 : 0} ms={700} />
            </b>
            <span>accounts in pipeline read it</span>
          </p>
          <p>
            <b>
              <Count value={crm ? 212000 : 0} format={usd} ms={900} />
            </b>
            <span>in open deals touched</span>
          </p>
        </div>
        <ul className={s.deals}>
          {DEALS.map((d, i) => (
            <li key={d.account} style={{ "--i": i } as CSSProperties}>
              <span>{d.account}</span>
              <span className={s.stage}>{d.stage}</span>
              <span className={s.amount}>{usd(d.amount)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
