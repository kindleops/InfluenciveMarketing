import { SlackMark } from "@/components/flows/SlackMark";
import o from "@/components/optic/optic.module.css";
import { LOGOS, type LogoSlug } from "@/content/logos";
import s from "./integrations.module.css";

/*
 * Twelve systems an agent usually has to talk to, and the three things a
 * buyer wants to know about each: what it reads there, what it writes there
 * and what waits for a person. Common integration targets, not partnerships
 * or endorsements.
 *
 * On a phone the twelve marks are keys and the list shows the chosen one;
 * the radios and the CSS do that, so there is no script.
 */

/** Brands that don't permit redistribution of their mark keep a monogram. */
type System = { name: string; mark: LogoSlug | "slack" | { mono: string }; reads: string; writes: string; waits: string };

const SYSTEMS: System[] = [
  { name: "HubSpot", mark: "hubspot", reads: "Contacts, companies and deals", writes: "Notes, tasks and a deal\u2019s stage", waits: "A discount, or a deal marked lost" },
  { name: "Salesforce", mark: { mono: "Sf" }, reads: "Accounts, opportunities and their history", writes: "New leads, with an owner and a next step", waits: "A change to a closed opportunity" },
  { name: "Gmail", mark: "gmail", reads: "A shared inbox, thread by thread", writes: "Labels and drafts", waits: "The first email to a new contact" },
  { name: "Slack", mark: "slack", reads: "The channels it is invited to", writes: "Updates, and the approval requests", waits: "A post to the whole company" },
  { name: "Zendesk", mark: "zendesk", reads: "Tickets, macros and help articles", writes: "Tags, priority and a suggested reply", waits: "The reply to a complaint" },
  { name: "Stripe", mark: "stripe", reads: "Payments, invoices and disputes", writes: "Draft invoices and payment links", waits: "Every refund and credit" },
  { name: "QuickBooks", mark: "quickbooks", reads: "Vendors, bills and open invoices", writes: "Bills, coded and matched to their orders", waits: "Paying one" },
  { name: "Shopify", mark: "shopify", reads: "Orders, stock and customers", writes: "Order notes, tags and holds", waits: "A cancellation, or a change of price" },
  { name: "Notion", mark: "notion", reads: "The pages and databases you share with it", writes: "Meeting notes, briefs and page updates", waits: "Anything published outside the team" },
  { name: "Airtable", mark: "airtable", reads: "The tables and views you choose", writes: "New records and changed fields", waits: "Bulk edits and deletions" },
  { name: "PostgreSQL", mark: "postgresql", reads: "Views made for it, not whole tables", writes: "Rows in its own tables", waits: "Any change to the schema" },
  { name: "Snowflake", mark: "snowflake", reads: "Approved models and metrics", writes: "Nothing. It only asks questions there", waits: "A query over its cost limit" },
];

function Mark({ mark, size }: { mark: System["mark"]; size: number }) {
  if (mark === "slack") return <SlackMark size={size} />;
  if (typeof mark !== "string") return <b className={s.mono}>{mark.mono}</b>;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={`#${LOGOS[mark].hex}`} aria-hidden="true" focusable="false">
      <path d={LOGOS[mark].path} />
    </svg>
  );
}

export function Integrations() {
  return (
    <div className={s.systems}>
      <fieldset className={s.keys}>
        <legend className="sr-only">Choose a system</legend>
        {SYSTEMS.map((x, i) => (
          <label key={x.name}>
            <input type="radio" name="home-system" value={i} defaultChecked={i === 0} aria-label={x.name} />
            <Mark mark={x.mark} size={22} />
          </label>
        ))}
      </fieldset>
      <p className={s.columns} aria-hidden="true">
        <span>Reads</span>
        <span>Writes</span>
        <span>Waits for a person</span>
      </p>
      <ul className={s.list} role="list" aria-label="Systems we commonly integrate with">
        {SYSTEMS.map((x) => (
          <li key={x.name}>
            <span className={s.mark}>
              <Mark mark={x.mark} size={22} />
            </span>
            <h3>{x.name}</h3>
            <dl>
              <div>
                <dt>Reads</dt>
                <dd>{x.reads}</dd>
              </div>
              <div>
                <dt>Writes</dt>
                <dd>{x.writes}</dd>
              </div>
              <div>
                <dt>Waits for a person</dt>
                <dd>{x.waits}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      <p className={`${o.fine} ${s.note}`}>And anything else with an API or webhooks. Logos and names belong to their owners and show common integration targets, not partnerships or endorsements.</p>
    </div>
  );
}
