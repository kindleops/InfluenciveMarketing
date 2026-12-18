"use client";

import { Mark } from "../Mark";
import type { Stage } from "../film/Film";
import { DOMAIN, RECORDS } from "./model";
import s from "./deliver.module.css";

/*
 * Act three: deliverability, in three tools at once. On the left, the
 * sending domain as the email platform lists its records; on the right,
 * Google Postmaster Tools' compliance status for each of Gmail's sender
 * requirements, in its own words (it replaced the old reputation
 * dashboards). DMARC is missing and one-click unsubscribe is not in the
 * marketing emails' headers, so two rows need work and honoring
 * unsubscribes has no data. The DMARC record is published in the domain's
 * DNS, in a window over the other two; Postmaster's next update passes
 * DMARC; then the unsubscribe header goes in and the bulk rows pass.
 */

export const DELIVER_BEATS = [900, 1100, 1000, 1000];
export const DELIVER_CUES = [null, null, "dv-save", "dv-dmarc", "dv-unsub"];

type Status = "Compliant" | "Needs work" | "No data found";
type Row = { name: string; status: Status; cue?: string };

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
  /* Postmaster's own rows and words: five requirements for every sender,
     three more for bulk senders, each Compliant, Needs work or No data found. */
  const all: Row[] = [
    { name: "SPF and DKIM authentication", status: "Compliant" },
    { name: "DNS records", status: "Compliant" },
    { name: "Message formatting", status: "Compliant" },
    { name: "Encryption", status: "Compliant" },
    { name: "User-reported spam rate", status: "Compliant" },
  ];
  const bulk: Row[] = [
    { name: "DMARC authentication", status: passed ? "Compliant" : "Needs work", cue: "dv-dmarc" },
    { name: "One-click unsubscribe", status: unsub ? "Compliant" : "Needs work" },
    { name: "Honor-unsubscribe", status: unsub ? "Compliant" : "No data found" },
  ];
  const work = [...all, ...bulk].filter((r) => r.status === "Needs work").length;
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
        <p className={s.verdict} data-ok={work ? undefined : ""}>
          <span className={s.state} role="img" aria-label={work ? "Needs work" : "Compliant"} />
          {work ? `merrivane.example: ${work} requirements need work` : "merrivane.example meets Gmail’s sender requirements"}
        </p>
        {[
          { title: "All senders", rows: all },
          { title: "Bulk senders", rows: bulk },
        ].map((g) => (
          <div key={g.title} className={s.group}>
            <p className={s.groupHead}>{g.title}</p>
            <ul className={s.checks} role="list">
              {g.rows.map((r) => (
                <li key={r.name} data-status={r.status} data-cue={r.cue}>
                  <span className={s.state} role="img" aria-label={r.status} />
                  <b>{r.name}</b>
                  <em>{r.status}</em>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {beat === 1 && (
        <section className={s.dns} aria-label="DNS records">
          <header className={s.dnsHead}>
            <Mark name="tile" label="DNS" size={18} />
            <b>DNS records</b>
            <span>merrivane.example</span>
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
