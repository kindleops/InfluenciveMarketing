"use client";

import { useState, type ReactNode } from "react";
import s from "./folder.module.css";

/*
 * How the services connect, shown as what they share: one client file,
 * from the article that brought the client in to the first year's fees.
 * Each entry was written into the file by a service; the visitor opens one
 * and it expands in place, and the line above marks where it falls in the
 * fees the year earned against that first source. Wexcombe is fictional;
 * the client is named by its work.
 */

type Entry = { date: string; day: number; title: string; by: string; fee?: number; detail: ReactNode };

/** Day of the year (2027) for the fee line. */
const D = (m: number, d: number) => [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1] + d;

const ENTRIES: Entry[] = [
  {
    date: "Jan 14",
    day: D(1, 14),
    title: "Read the R&D credit guide, twice",
    by: "Search & content",
    detail: (
      <div className={s.doc}>
        <p className={s.kicker}>Insights · Tax</p>
        <p className={s.docTitle}>The R&amp;D credit for Minnesota manufacturers: what counts</p>
        <p className={s.small}>Mira Castell, Partner · 6 min read</p>
        <p className={s.para}>Shops that build custom fixtures, tooling or first-run parts often do the kind of work the credit was written for. Whether it can be claimed comes down to the records.</p>
        <p className={s.trail}>From a search for &ldquo;r&amp;d credit machine shop minnesota&rdquo; · read twice in two days</p>
      </div>
    ),
  },
  {
    date: "Jan 15",
    day: D(1, 15),
    title: "Booked twenty minutes with Mira Castell",
    by: "Website",
    detail: (
      <div className={s.rows}>
        <p><span>Filtered by</span> Manufacturing · R&amp;D tax credit</p>
        <p><span>Chose</span> Mira Castell, Partner, Tax</p>
        <p><span>Booked</span> Tue, Jan 19, 10:00 am · video</p>
        <p><span>Asked</span> &ldquo;We build our own fixtures. Does that count?&rdquo;</p>
      </div>
    ),
  },
  {
    date: "Jan 29",
    day: D(1, 29),
    title: "Proposal sent: a research credit study",
    by: "Brand",
    detail: (
      <div className={s.doc}>
        <p className={s.docTitle}>A research credit study, 2024 to 2026</p>
        <div className={s.rows}>
          <p><span>Question</span> Which projects and costs qualify, federal and Minnesota</p>
          <p><span>Approach</span> Interviews on the shop floor, then the records by project</p>
          <p><span>People</span> Mira Castell with one senior and one staff accountant</p>
          <p><span>Fee</span> $14,500, billed in two parts</p>
        </div>
      </div>
    ),
  },
  {
    date: "Feb 2",
    day: D(2, 2),
    title: "Engagement letter signed",
    by: "Automation",
    detail: (
      <div className={s.rows}>
        <p><span>Signed</span> by the owner, Tue, Feb 2, 4:12 pm, in the portal</p>
        <p><span>Read from it</span> Scope, the fee, the partner</p>
        <p><span>Set up</span> Portal folder, a 14-item request list, the first invoice for review</p>
        <p><span>Kickoff</span> Thu, Feb 4, 9:00 am, on Mira&rsquo;s calendar</p>
      </div>
    ),
  },
  {
    date: "Feb 3",
    day: D(2, 3),
    title: "Documents requested: 14 of 14 in by Feb 11",
    by: "AI agent & portal",
    detail: (
      <ul className={s.checks} role="list">
        <li>Payroll by employee, 2024 to 2026</li>
        <li>Project list with drawings and scrap logs</li>
        <li>Supplies used in prototypes</li>
        <li>Contractor 1099s · after one reminder, approved by Mira</li>
      </ul>
    ),
  },
  {
    date: "Mar 31",
    day: D(3, 31),
    title: "Invoice 1 · study delivered",
    by: "Billing",
    fee: 7250,
    detail: (
      <div className={s.rows}>
        <p><span>Line</span> Research credit study, first part</p>
        <p><span>Amount</span> $7,250 · paid Apr 12</p>
        <p><span>Source</span> The R&amp;D credit guide, first read Jan 14</p>
      </div>
    ),
  },
  {
    date: "Jun 30",
    day: D(6, 30),
    title: "Invoice 2 · credit claimed on the returns",
    by: "Billing",
    fee: 7250,
    detail: (
      <div className={s.rows}>
        <p><span>Line</span> Research credit study, second part</p>
        <p><span>Amount</span> $7,250 · paid Jul 9</p>
        <p><span>Source</span> The R&amp;D credit guide, first read Jan 14</p>
      </div>
    ),
  },
  {
    date: "Sep 15",
    day: D(9, 15),
    title: "Added work: estimate planning · $2,150",
    by: "Billing",
    fee: 2150,
    detail: (
      <div className={s.rows}>
        <p><span>Line</span> Quarterly estimates, with the credit in them</p>
        <p><span>Amount</span> $2,150</p>
        <p><span>Source</span> Same client, same first visit</p>
      </div>
    ),
  },
];

const W = 700;
const H = 92;
const MAX = 18000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const x = (day: number) => 8 + ((day - 1) / 364) * (W - 16);
const y = (v: number) => H - 18 - (v / MAX) * (H - 30);

function FeeLine({ pick }: { pick: number }) {
  let run = 0;
  const steps: { d: number; v: number }[] = [{ d: 1, v: 0 }];
  for (const e of ENTRIES) if (e.fee) steps.push({ d: e.day, v: (run += e.fee) });
  let path = `M${x(1)} ${y(0)}`;
  for (let i = 1; i < steps.length; i++) path += ` H${x(steps[i].d)} V${y(steps[i].v)}`;
  path += ` H${x(365)}`;
  const at = ENTRIES[pick];
  return (
    <svg className={s.line} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {MONTHS.map((m, i) => (
        <text key={m} x={x(D(i + 1, 1)) + 2} y={H - 4} className={s.tick}>
          {m}
        </text>
      ))}
      <line x1={x(1)} x2={x(365)} y1={y(0)} y2={y(0)} className={s.base} />
      <path d={path} className={s.step} />
      <line x1={x(at.day)} x2={x(at.day)} y1={6} y2={y(0)} className={s.here} />
      <circle cx={x(at.day)} cy={y(steps.filter((p) => p.d <= at.day).at(-1)!.v)} r={4.5} className={s.dot} />
    </svg>
  );
}

export function Folder() {
  const [pick, setPick] = useState(0);
  const total = ENTRIES.reduce((a, e) => a + (e.fee ?? 0), 0);
  return (
    <article className={s.file} aria-label="One engagement file, from first visit to first-year fees">
      <header className={s.head}>
        <p className={s.word}>Wexcombe</p>
        <p className={s.client}>
          <b>Machine shop, Anoka</b> · R&amp;D credit study · Mira Castell
        </p>
      </header>
      <div className={s.fees}>
        <p className={s.feesHead}>
          <span>First-year fees, against the first source: the R&amp;D credit guide</span>
          <b>${total.toLocaleString("en-US")}</b>
        </p>
        <FeeLine pick={pick} />
      </div>
      <div role="group" aria-label="Section of the file">
        <ol className={s.entries}>
          {ENTRIES.map((e, i) => (
            <li key={e.date + e.title} className={s.entry} data-open={i === pick ? "" : undefined}>
              <button type="button" className={s.row} aria-pressed={i === pick} onClick={() => setPick(i)}>
                <span className={s.date}>{e.date}</span>
                <span className={s.title}>{e.title}</span>
                <span className={s.by}>{e.by}</span>
              </button>
              {i === pick && <div className={s.detail}>{e.detail}</div>}
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}
