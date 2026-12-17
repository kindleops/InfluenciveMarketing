"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { DOMAIN, GMAIL_LIMIT, RECORDS, SPAM_RATE } from "./model";
import s from "./deliver.module.css";

/*
 * Act three: deliverability, in three tools at once. On the left, the
 * sending domain as the email platform lists its records; on the right,
 * Google Postmaster Tools' compliance status, a pass or a fail for each of
 * Gmail's sender requirements (it replaced the old reputation dashboards).
 * DMARC is missing and one-click unsubscribe is not in the marketing
 * emails' headers. The DMARC record is published in the domain's DNS, in a
 * window over the other two; Postmaster's next update passes DMARC and its
 * alignment; then the unsubscribe header goes in and the last row passes.
 */

export const DELIVER_BEATS = [900, 1100, 1000, 1000];
export const DELIVER_CUES = [null, null, "dv-save", "dv-dmarc", "dv-unsub"];

type Row = { name: string; ok: boolean; note: string; cue?: string };

export function DeliverAct({ beat }: Stage) {
  const dmarc = beat >= 2;
  const passed = beat >= 3;
  const unsub = beat >= 4;
  const records = [
    { key: "spf", name: "SPF", host: RECORDS[0].host, value: RECORDS[0].value, ok: true },
    { key: "dkim", name: "DKIM", host: RECORDS[1].host, value: RECORDS[1].value, ok: true },
    { key: "dmarc", name: "DMARC", host: RECORDS[2].host, value: dmarc ? RECORDS[2].value : RECORDS[2].before, ok: dmarc },
    { key: "unsub", name: "One-click unsubscribe", host: "List-Unsubscribe-Post header", value: unsub ? "List-Unsubscribe=One-Click" : "Not in marketing emails", ok: unsub, cue: "dv-unsub" },
  ];
  const rows: Row[] = [
    { name: "SPF and DKIM", ok: true, note: "Both pass" },
    { name: "DMARC", ok: passed, note: passed ? "Policy found" : "No record", cue: "dv-dmarc" },
    { name: "DMARC alignment", ok: passed, note: passed ? "From domain aligned" : "Needs DMARC" },
    { name: "TLS", ok: true, note: "All mail encrypted" },
    { name: "Spam rate", ok: true, note: `${SPAM_RATE} per 1,000, under ${GMAIL_LIMIT}` },
    { name: "One-click unsubscribe", ok: unsub, note: unsub ? "Header present" : "Header missing" },
  ];
  const failing = rows.filter((r) => !r.ok).length;
  return (
    <div className={s.app}>
      <section className={s.auth} aria-label="Sending domain">
        <header className={s.head}>
          <Mark name="envelope" size={18} />
          <b>Sending domain</b>
          <span className={s.domain}>{DOMAIN}</span>
        </header>
        <ul className={s.records} role="list">
          {records.map((r) => (
            <li key={r.key} data-ok={r.ok ? "" : undefined} data-cue={r.cue}>
              <span className={s.state} role="img" aria-label={r.ok ? "Passes" : "Fails"} />
              <span className={s.recordName}>
                <b>{r.name}</b>
                <small>{r.host}</small>
              </span>
              <code className={s.value}>{r.value}</code>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.postmaster} aria-label="Postmaster Tools compliance status">
        <header className={s.head}>
          <Mark name="google" size={18} />
          <b>Postmaster Tools</b>
          <span className={s.domain}>Compliance status</span>
          <span className={s.updated}>{unsub ? "Updated Dec 7" : passed ? "Updated Dec 3" : "Updated Nov 30"}</span>
        </header>
        <p className={s.verdict} data-ok={failing ? undefined : ""}>
          <span className={s.state} role="img" aria-label={failing ? "Not compliant" : "Compliant"} />
          {failing ? `halvorne.example: ${failing} of ${rows.length} requirements not met` : "halvorne.example meets Gmail’s sender requirements"}
        </p>
        <ul className={s.checks} role="list">
          {rows.map((r) => (
            <li key={r.name} data-ok={r.ok ? "" : undefined} data-cue={r.cue}>
              <span className={s.state} role="img" aria-label={r.ok ? "Compliant" : "Not compliant"} />
              <b>{r.name}</b>
              <small>{r.note}</small>
              <em>{r.ok ? "Compliant" : "Not compliant"}</em>
            </li>
          ))}
        </ul>
      </section>

      {beat === 1 && (
        <section className={s.dns} aria-label="DNS records">
          <header className={s.dnsHead}>
            <Mark name="tile" label="DNS" size={18} />
            <b>DNS records</b>
            <span>halvorne.example</span>
          </header>
          <table className={s.dnsTable}>
            <thead>
              <tr>
                <th scope="col">Type</th>
                <th scope="col">Name</th>
                <th scope="col">Content</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>TXT</td>
                <td>send</td>
                <td>{RECORDS[0].value}</td>
              </tr>
              <tr>
                <td>CNAME</td>
                <td>kl._domainkey.send</td>
                <td>dkim.klaviyo.example</td>
              </tr>
              <tr data-new="">
                <td>TXT</td>
                <td>_dmarc</td>
                <td>{RECORDS[2].value}</td>
              </tr>
            </tbody>
          </table>
          <p className={s.dnsFoot}>
            <span>Record added</span>
            <span className={s.dnsSave} data-cue="dv-save">
              Save
            </span>
          </p>
        </section>
      )}
    </div>
  );
}
