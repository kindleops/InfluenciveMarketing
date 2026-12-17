"use client";

import type { CSSProperties } from "react";
import { SlackMark } from "@/components/flows/SlackMark";
import { brand } from "@/config/brand";
import { Count } from "@/components/bench/seo/motion";
import { Film, type ActDef } from "../Film";
import { Logo, delay, usd } from "../parts";
import s from "./demo.module.css";

/*
 * /services/ai-automation hero: one morning of a distributor's
 * accounts-payable inbox, automated. Three acts:
 *
 *   Inbox     each message is sorted as it is read: rules take the ones a
 *             rule can decide (a statement, a tax form); a model reads the
 *             rest (an invoice PDF, a customer's question).
 *   Check     one invoice, its fields read off the PDF and checked against
 *             the books; the total is over the purchase order, so it goes
 *             to a person instead of being posted.
 *   Approve   the person sees why in Slack and approves; the bill lands in
 *             QuickBooks; the run's tally (and what it cost) is logged.
 */

const MAIL = [
  { from: "Varrow Fasteners", subject: "Invoice 20417 for PO-4471", snippet: "Please find attached invoice 20417 for the order shipped Monday.", time: "9:41 AM", file: "INV-20417.pdf", kind: "Invoice", by: "Model", to: "Checked against QuickBooks" },
  { from: "Brakewater Packaging", subject: "November statement", snippet: "Your account statement for November is attached.", time: "9:12 AM", file: "Statement-Nov.pdf", kind: "Statement", by: "Rule", to: "Filed to the vendor folder" },
  { from: "Hesketh Pallet", subject: "Re: pallets delivered Tuesday", snippet: "Can you confirm when invoice HP-1176 will be paid?", time: "8:57 AM", kind: "Question", by: "Model", to: "Reply drafted for review" },
  { from: "Hesketh Pallet", subject: "Invoice HP-1182", snippet: "Invoice for 240 pallets, net 30. Thank you for the order.", time: "8:40 AM", file: "HP-1182.pdf", kind: "Invoice", by: "Model", to: "Matched to PO-4466, posted" },
  { from: "Brakewater Packaging", subject: "Updated W-9 for 2027", snippet: "Attached is our updated W-9.", time: "8:02 AM", file: "W9-2027.pdf", kind: "Tax form", by: "Rule", to: "Vendor record updated" },
] as const;

const LINES = [
  { item: "Hex bolt 3/8 in. × 2 in., box of 100", qty: 40, each: 38.5 },
  { item: "Flange nut 3/8 in., box of 100", qty: 30, each: 29.75 },
  { item: "Threaded rod 3/8 in. × 6 ft", qty: 120, each: 17 },
];
const GOODS = LINES.reduce((t, l) => t + l.qty * l.each, 0);
const FREIGHT = 300;
const TOTAL = GOODS + FREIGHT;

const FIELDS = [
  { key: "vendor", label: "Vendor", read: "Varrow Fasteners", check: "On file since 2021", ok: true },
  { key: "number", label: "Invoice", read: "20417", check: "Not paid before", ok: true },
  { key: "po", label: "PO", read: "PO-4471", check: "Open, approved", ok: true },
  { key: "lines", label: "Lines", read: "3 items received", check: "Quantities match the receipt", ok: true },
  { key: "total", label: "Total", read: usd(TOTAL), check: `PO total is ${usd(GOODS)}`, ok: false },
] as const;

const ACTS: ActDef[] = [
  { key: "inbox", label: "Inbox", caption: "Sorted as it is read", beats: MAIL.length + 1, delay: (b) => (b === 0 ? 650 : 380) },
  { key: "check", label: "Check", caption: "Read, then checked", beats: FIELDS.length + 1, delay: (b) => (b === 0 ? 500 : 360) },
  { key: "approve", label: "Approve", caption: "A person signs off", beats: 3, delay: (b) => (b === 0 ? 900 : 700) },
];

export function AutomationDemo() {
  return (
    <Film
      id="demo"
      label={`${brand.name} automation run, demonstration: Corlane Supply, accounts payable`}
      acts={ACTS}
      product={brand.name}
      project={{ mark: "C", name: "Corlane Supply", sub: "Accounts payable · Columbus, OH" }}
      tone={{ "--f-chrome-a": "#2a2f38", "--f-chrome-b": "#1d2128", "--f-accent": "#2f45c8" } as CSSProperties}
      render={(act, beat) => (act === 0 ? <Inbox beat={beat} /> : act === 1 ? <Check beat={beat} /> : <Approve beat={beat} />)}
    />
  );
}

function Inbox({ beat }: { beat: number }) {
  const sorted = Math.min(beat, MAIL.length);
  const byRule = MAIL.slice(0, sorted).filter((m) => m.by === "Rule").length;
  return (
    <div className={s.inbox}>
      <div className={s.mailTop}>
        <span className={s.app}>
          <Logo slug="gmail" size={16} color="#c5221f" />
          <b>Inbox</b>
          <span className={s.addr}>ap@corlanesupply.example</span>
        </span>
        <span className={s.tally} aria-live="off">
          <span>
            <b>
              <Count value={sorted} />
            </b>{" "}
            of {MAIL.length} sorted
          </span>
          <span className={s.hideS}>
            <b>
              <Count value={byRule} />
            </b>{" "}
            by rule
          </span>
          <span className={s.hideS}>
            <b>
              <Count value={sorted - byRule} />
            </b>{" "}
            by model
          </span>
        </span>
      </div>
      <ol className={s.mail} role="list">
        {MAIL.map((m, i) => {
          const done = i < sorted;
          return (
            <li key={m.subject} className={s.msg} data-done={done ? "" : undefined} data-reading={i === sorted && beat < MAIL.length ? "" : undefined}>
              <span className={s.from}>{m.from}</span>
              <span className={s.subject}>
                <b>{m.subject}</b>
                <span className={s.snippet}> · {m.snippet}</span>
              </span>
              <span className={s.file}>{"file" in m ? m.file : ""}</span>
              <span className={s.time}>{m.time}</span>
              <span className={s.verdict}>
                <span className={s.kind} data-k={m.kind}>
                  {m.kind}
                </span>
                <span className={s.by} data-by={m.by}>
                  {m.by}
                </span>
                <span className={s.to}>{m.to}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className={s.inboxFoot} data-on={beat > MAIL.length ? "" : undefined}>
        Rules decide what a rule can. A model reads only the attachments and questions a rule can’t.
      </p>
    </div>
  );
}

function Check({ beat }: { beat: number }) {
  const shown = Math.min(beat, FIELDS.length);
  const verdict = beat > FIELDS.length;
  const hi = beat >= 1 && beat <= FIELDS.length ? FIELDS[beat - 1].key : null;
  return (
    <div className={s.check}>
      <div className={s.pdfWrap}>
        <div className={s.pdf} aria-label="Invoice 20417 from Varrow Fasteners">
          <div className={s.pdfHead}>
            <div data-hl={hi === "vendor" ? "" : undefined} className={s.pdfVendor}>
              <b>Varrow Fasteners</b>
              <span>1180 Kenton Ave · Dayton, OH 45402</span>
            </div>
            <div className={s.pdfMeta}>
              <b>INVOICE</b>
              <span data-hl={hi === "number" ? "" : undefined}>No. 20417</span>
              <span>Dec 17, 2026</span>
              <span data-hl={hi === "po" ? "" : undefined}>PO-4471</span>
            </div>
          </div>
          <table className={s.pdfTable} data-hl={hi === "lines" ? "" : undefined}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {LINES.map((l) => (
                <tr key={l.item}>
                  <td>{l.item}</td>
                  <td>{l.qty}</td>
                  <td>{usd(l.qty * l.each)}</td>
                </tr>
              ))}
              <tr className={s.freight} data-flag={verdict ? "" : undefined}>
                <td>Freight</td>
                <td>1</td>
                <td>{usd(FREIGHT)}</td>
              </tr>
            </tbody>
          </table>
          <p className={s.pdfTotal} data-hl={hi === "total" ? "" : undefined}>
            <span>Total due</span>
            <b>{usd(TOTAL)}</b>
          </p>
        </div>
      </div>
      <div className={s.fields}>
        <p className={s.fieldsHead}>
          <span>Read from the PDF</span>
          <span className={s.qb}>
            <Logo slug="quickbooks" size={14} color="#2ca01c" /> Checked in QuickBooks
          </span>
        </p>
        <ol className={s.fieldList} role="list">
          {FIELDS.map((f, i) => (
            <li key={f.key} className={s.field} data-on={i < shown ? "" : undefined} data-ok={f.ok ? "" : undefined} style={delay(0)}>
              <span className={s.fLabel}>{f.label}</span>
              <span className={s.fRead}>{f.read}</span>
              <span className={s.fCheck}>
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  {f.ok ? <path d="M3 7.4 5.8 10 11 4.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M7 3.2v4.6M7 10.4v.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
                </svg>
                {f.check}
              </span>
            </li>
          ))}
        </ol>
        <div className={s.route} data-on={verdict ? "" : undefined}>
          <b>Sent to a person, not posted</b>
          <span>The total is {usd(FREIGHT)} over the PO. The difference is a freight line the PO doesn’t cover.</span>
        </div>
      </div>
    </div>
  );
}

function Approve({ beat }: { beat: number }) {
  const approved = beat >= 1;
  const posted = beat >= 2;
  const logged = beat >= 3;
  return (
    <div className={s.approve}>
      <div className={s.slack}>
        <p className={s.slackTop}>
          <SlackMark size={14} /> <b># ap-review</b>
        </p>
        <div className={s.post}>
          <span className={s.bot} aria-hidden="true">
            C
          </span>
          <div className={s.postBody}>
            <p className={s.postWho}>
              <b>AP automation</b> <span className={s.appTag}>App</span> <span className={s.postTime}>9:42 AM</span>
            </p>
            <p className={s.postText}>
              Invoice 20417 from <b>Varrow Fasteners</b> is <b>{usd(FREIGHT)}</b> over PO-4471. The extra is a freight line.
            </p>
            <dl className={s.postFacts}>
              <div>
                <dt>Invoice</dt>
                <dd>{usd(TOTAL)}</dd>
              </div>
              <div>
                <dt>PO</dt>
                <dd>{usd(GOODS)}</dd>
              </div>
              <div>
                <dt>Due</dt>
                <dd>Jan 16, 2027</dd>
              </div>
            </dl>
            <div className={s.buttons} data-approved={approved ? "" : undefined}>
              <span className={s.btnPrimary}>{approved ? "Approved" : "Approve"}</span>
              <span className={s.btn}>Hold</span>
              <span className={s.btn}>Open PDF</span>
            </div>
            <p className={s.who} data-on={approved ? "" : undefined}>
              Maya R. approved: freight agreed by phone on Dec 12.
            </p>
          </div>
        </div>
      </div>
      <div className={s.bill} data-on={posted ? "" : undefined}>
        <p className={s.billTop}>
          <Logo slug="quickbooks" size={16} color="#2ca01c" />
          <b>Bill</b>
          <span className={s.billState}>{posted ? "Open" : "Draft"}</span>
        </p>
        <dl className={s.billGrid}>
          <div>
            <dt>Vendor</dt>
            <dd>Varrow Fasteners</dd>
          </div>
          <div>
            <dt>Bill no.</dt>
            <dd>20417</dd>
          </div>
          <div>
            <dt>Terms</dt>
            <dd>Net 30</dd>
          </div>
          <div>
            <dt>Due date</dt>
            <dd>01/16/2027</dd>
          </div>
        </dl>
        <table className={s.billLines}>
          <tbody>
            <tr>
              <td>Inventory · fasteners</td>
              <td>{usd(GOODS)}</td>
            </tr>
            <tr>
              <td>Freight in</td>
              <td>{usd(FREIGHT)}</td>
            </tr>
            <tr className={s.billTotal}>
              <td>Total</td>
              <td>{usd(TOTAL)}</td>
            </tr>
          </tbody>
        </table>
        <p className={s.attach}>INV-20417.pdf attached · approval linked</p>
      </div>
      <div className={s.run} data-on={logged ? "" : undefined}>
        <span>
          <b>5</b> messages
        </span>
        <span>
          <b>2</b> by rule
        </span>
        <span>
          <b>3</b> read by a model
        </span>
        <span>
          <b>1</b> to a person
        </span>
        <span className={s.cost}>
          Model cost <b>$0.04</b>
        </span>
      </div>
    </div>
  );
}
