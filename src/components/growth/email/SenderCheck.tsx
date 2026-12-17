"use client";

import { useState } from "react";
import { Field } from "../Field";
import t from "../tool.module.css";
import s from "./sender.module.css";

/*
 * "Will Gmail and Yahoo accept your mail?": the sender rules both mailbox
 * providers enforce, as a checklist on the visitor's own setup. Every
 * sender needs SPF or DKIM, a spam rate under 3 per 1,000 and valid DNS
 * for its sending servers; past 5,000 messages a day to Gmail, the bulk
 * rules add SPF and DKIM both, a DMARC record, a From address aligned with
 * them, and one-click unsubscribe. The answer lists what to fix, most
 * serious first. Worked out in the page.
 */

type Key = "spf" | "dkim" | "dmarc" | "aligned" | "unsub";
const ITEMS: { key: Key; label: string; fix: string; bulk: boolean }[] = [
  { key: "spf", label: "SPF record for the sending domain", fix: "Publish an SPF record that names your email platform.", bulk: false },
  { key: "dkim", label: "DKIM signing with your own domain", fix: "Turn on DKIM signing with your own domain, not the platform's.", bulk: false },
  { key: "dmarc", label: "A DMARC record", fix: "Publish a DMARC record. A policy of none is enough to start; reports show what to tighten.", bulk: true },
  { key: "aligned", label: "From address on the same domain as SPF or DKIM", fix: "Send from an address on the domain you authenticate.", bulk: true },
  { key: "unsub", label: "One-click unsubscribe in marketing email", fix: "Add one-click unsubscribe headers and honor them within two days.", bulk: true },
];
const START = { daily: 12000, spam: 1.4, on: { spf: true, dkim: true, dmarc: false, aligned: true, unsub: false } as Record<Key, boolean> };
const n0 = (x: number) => Math.round(x).toLocaleString("en-US");

export function SenderCheck({ guide }: { guide: string }) {
  const [v, setV] = useState(START);
  const bulk = v.daily >= 5000;
  const fixes: string[] = [];
  if (v.spam >= 3) fixes.push("Your spam rate is over Gmail's limit of 3 per 1,000. Send only to people who opened or clicked lately until it falls.");
  if (bulk) {
    for (const i of ITEMS) if (!v.on[i.key]) fixes.push(i.fix);
  } else if (!v.on.spf && !v.on.dkim) {
    fixes.push("Authenticate with SPF or DKIM, ideally both.");
  }
  const warn = v.spam >= 1 && v.spam < 3;
  const ready = fixes.length === 0;
  return (
    <div className={t.frame}>
      <div className={t.bar}>
        <span className={t.barTitle}>Sender check</span>
        <span className={t.barNote}>Worked out in your browser</span>
        <button type="button" className={t.reset} onClick={() => setV(START)}>
          Reset
        </button>
      </div>
      <div className={t.body}>
        <div className={t.fields}>
          <Field label="Messages a day to Gmail addresses" value={v.daily} min={100} max={50000} step={100} format={n0} onChange={(d) => setV((x) => ({ ...x, daily: d }))} />
          <Field label="Spam complaints per 1,000 delivered" value={v.spam} min={0} max={6} step={0.1} format={(x) => x.toFixed(1)} onChange={(d) => setV((x) => ({ ...x, spam: d }))} />
          <fieldset className={s.checks}>
            <legend>What your setup has</legend>
            {ITEMS.map((i) => (
              <label key={i.key} className={s.check} data-off={!bulk && i.bulk ? "" : undefined}>
                <input type="checkbox" checked={v.on[i.key]} onChange={(e) => setV((x) => ({ ...x, on: { ...x.on, [i.key]: e.target.checked } }))} />
                <span>{i.label}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className={t.out}>
          <p className={t.kicker}>{bulk ? "Bulk sender rules apply" : "Rules for every sender apply"}</p>
          <p className={t.answer}>
            <span className={t.answerValue}>{ready ? "Ready" : `${fixes.length} to fix`}</span>
          </p>
          <p className={t.sentence} aria-live="polite">
            {ready
              ? warn
                ? "Everything required is in place. Your spam rate is under the limit but above 1 per 1,000, where Gmail suggests staying."
                : "Everything required is in place, and your spam rate is well under the limit."
              : `${
                  bulk
                    ? `At ${n0(v.daily)} a day you are a bulk sender to Gmail. Until these are fixed, expect mail to be filtered or turned away.`
                    : "Under 5,000 a day, fewer rules apply. These still stand between you and the inbox."
                }${warn ? " Your spam rate is also above 1 per 1,000, where Gmail suggests staying." : ""}`}
          </p>
          {!ready && (
            <ol className={s.fixes}>
              {fixes.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ol>
          )}
          <p className={t.cta}>
            <a href={guide}>Is email still worth the effort?</a>
          </p>
        </div>
      </div>
    </div>
  );
}
