import { ProductUI, StillLife } from "../windows/Art";
import { Note, Stat } from "../windows/Aside";
import { Audit } from "../windows/Audit";
import { Builder } from "../windows/Builder";
import { Events } from "../windows/Chat";
import { Cms } from "../windows/Cms";
import { Funnel, Test } from "../windows/Experiment";
import { Flow } from "../windows/Flow";
import { Store } from "../windows/Store";
import { Icon, Mark, Mono } from "../windows/ui";
import { analytics } from "./combos-seo";
import type { Demo } from "./types";

/*
 * Web design for software, conversion work and email for online stores.
 * Each film ends where the team would check the result: the analytics
 * debug stream at launch, the store's admin after the tests and the flows.
 * Every business here is fictional.
 */

export const OTHER_DEMOS: Record<string, Demo> = {
  /* A product analytics company: pages marketing can edit, a landing page without an engineer, then launch with its events verified. */
  "web-design/b2b-saas": {
    tagline: "The product, made legible.",
    label: "Web design demonstration: a software company's page system, a landing page build and launch tracking",
    identity: { mark: "G", name: "Gantrywise", line: "gantrywise.example", color: "#4338ca" },
    scenes: [
      {
        key: "pages",
        label: "Pages",
        caption: "Components marketing can publish",
        duration: 5000,
        view: (
          <Cms
            app={{ name: "Site CMS", mark: <Mono ch="G" color="#4338ca" /> }}
            site="gantrywise.example"
            tree={[
              { label: "Product", status: "5" },
              { label: "Solutions", status: "4" },
              { label: "For finance teams", depth: 1, on: true, status: "Draft", tone: "warn" },
              { label: "For RevOps", depth: 1 },
              { label: "Customers", status: "12" },
              { label: "Pricing" },
            ]}
            page={{
              kicker: "Solutions · Finance",
              title: "See where revenue leaks between the product and the invoice",
              lines: ["Usage, plans and billing in one model, so finance stops reconciling three exports at month end."],
              art: <ProductUI color="#4338ca" />,
              blocks: ["Hero", "Product tour", "Proof", "Integrations", "Demo form"],
            }}
            fields={[
              { k: "Template", v: "Solution page", mono: true },
              { k: "Product tour", v: "Static image", to: "Interactive tour, 4 steps", at: 1500 },
              { k: "Form", v: "Contact us", to: "Demo request · routed by team size", at: 2400 },
              { k: "Needs an engineer", v: "Yes", to: "No", at: 3200 },
            ]}
            publish={{ at: 4000 }}
          />
        ),
      },
      {
        key: "build",
        label: "Build",
        caption: "A landing page, no engineer",
        duration: 5200,
        view: (
          <Builder
            app={{ name: "Site editor", mark: <Icon name="layers" size={16} />, nav: ["Pages", "Templates", "Blocks"] }}
            page={{
              brand: { name: "Gantrywise", color: "#4338ca" },
              nav: ["Product", "Integrations", "Pricing"],
              h1: "Snowflake pipelines your analysts can trust",
              sub: "Sync 300 sources into Snowflake with tests on every load.",
              cta: "Start a trial",
              visual: <ProductUI color="#4338ca" />,
              blocks: [
                { title: "Tested loads", body: "Every sync checks row counts and schema." },
                { title: "Alerts that explain", body: "Failures name the source and the fix." },
              ],
              added: { title: "Pricing, by usage", cells: [{ k: "Starter", v: "5M rows" }, { k: "Team", v: "50M rows", note: "Most teams" }, { k: "Scale", v: "Custom" }] },
            }}
            library={["Hero", "Logo row", "Integration grid", "Pricing table", "FAQ", "Security notes"]}
            drag={{ block: "Pricing table", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "Integration landing" }, { k: "Path", v: "/integrations/snowflake" }, { k: "Owner", v: "Marketing" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "launch",
        label: "Launch",
        caption: "Demo requests, tracked on day one",
        duration: 5000,
        view: (
          <Events
            device="Desktop · Chrome · Chicago"
            events={[
              { name: "page_view", when: "0:00", note: "/solutions/finance", at: 300 },
              { name: "tour_step", when: "0:18", note: "step 3 of 4", at: 900 },
              { name: "form_start", when: "0:41", note: "demo_request", at: 1500 },
              { name: "generate_lead", when: "1:06", key: true, note: "Key event", at: 2100 },
            ]}
            params={{
              title: "generate_lead · parameters",
              at: 2300,
              rows: [
                { k: "form_id", v: "demo_request" },
                { k: "team_size", v: "51–200" },
                { k: "page_template", v: "solution" },
                { k: "crm_sync", v: "Sent to HubSpot", tone: "good", at: 2900 },
              ],
            }}
          />
        ),
        aside: (
          <Stat
            scene="launch"
            app="PageSpeed · mobile"
            title="/solutions/finance after launch"
            value={1.9}
            from={4.6}
            decimals={1}
            suffix=" s"
            label="Largest paint"
            spark={[4.6, 4.5, 4.4, 3.1, 2.2, 2.0, 1.9]}
            lines={[
              { k: "Interaction delay", v: "90 ms" },
              { k: "Layout shift", v: "0.02" },
            ]}
          />
        ),
        asideAt: 1000,
      },
    ],
  },

  /* A kitchen and tableware store: the leak by device, a test on delivery cost, then the admin. */
  "cro/ecommerce": {
    tagline: "Evidence before fixes.",
    label: "Conversion demonstration: a tableware store's funnel by device, a delivery cost test and its admin",
    identity: { mark: "S", name: "Saltmere", line: "saltmere.example", color: "#6b4f3f" },
    scenes: [
      {
        key: "funnel",
        label: "Funnel",
        caption: "Find the leak by device",
        duration: 4400,
        view: (
          <Funnel
            app={analytics(["Funnels", "Segments"])}
            title="Product view to order"
            meta="Last 30 days · 412,000 sessions"
            steps={[
              { label: "Viewed a product", a: 100, b: 100 },
              { label: "Added to cart", a: 11, b: 14 },
              { label: "Started checkout", a: 7, b: 10 },
              { label: "Saw delivery cost", a: 3, b: 7 },
              { label: "Ordered", a: 2, b: 6 },
            ]}
            leak={{ step: 3, text: "On phones, more than half leave when the delivery cost first appears.", at: 1600 }}
          />
        ),
      },
      {
        key: "test",
        label: "Test",
        caption: "Delivery cost, shown earlier",
        duration: 4600,
        view: (
          <Test
            scene="test"
            app={{ name: "Experiments", mark: <Icon name="split" size={16} />, nav: ["Tests", "Results", "Ideas"] }}
            name="Free delivery threshold on the product page"
            meta="Phones · 21 days · 96,400 visitors"
            a={{ label: "A: cost at checkout", art: <StillLife kind="jar" bg="#ece5dc" accent="#6b4f3f" /> }}
            b={{ label: "B: threshold under the price", art: <StillLife kind="jar" bg="#e4e9e4" accent="#3f6b55" /> }}
            metric={{ label: "Revenue per visitor", a: 2.84, b: 3.21, prefix: "$", decimals: 2, lowA: 2.71, highA: 2.97, lowB: 3.07, highB: 3.35, min: 2.5, max: 3.5 }}
            result={{ status: "B wins", text: "The ranges don't overlap. B ships to all phones; desktop gets its own test.", at: 2400 }}
          />
        ),
      },
      {
        key: "checkout",
        label: "Checkout",
        caption: "Phone checkouts, in the admin",
        duration: 4800,
        view: (
          <Store
            scene="checkout"
            store="Saltmere"
            range="Last 30 days vs. prior"
            kpis={[
              { label: "Sessions on phones", value: 61200, from: 59800 },
              { label: "Checkouts completed on phones", value: 1720, from: 1180 },
              { label: "Average order value", value: 84, from: 79, prefix: "$" },
            ]}
            breakdown={{
              title: "Where phone shoppers left",
              rows: [
                { label: "Product page", value: "41,300", share: 0.68 },
                { label: "Cart", value: "6,120", share: 0.31, at: 700 },
                { label: "Shipping step", value: "1,940", share: 0.12, at: 900, hot: true },
                { label: "Payment step", value: "810", share: 0.06, at: 1100 },
              ],
            }}
            list={{
              title: "Shipped changes",
              head: ["Change", "Status"],
              rows: [
                { label: "Delivery cost on the product page", value: "Live", at: 1500 },
                { label: "Express wallets first on phones", value: "Live", at: 1700 },
                { label: "Guest checkout as default", value: "Live", at: 1900 },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A coffee roaster: a reorder flow by behavior, a list that reaches the inbox, then email sales in the admin. */
  "email-marketing/ecommerce": {
    tagline: "The channel you own.",
    label: "Email demonstration: a coffee roaster's reorder flow, list health and email sales in the admin",
    identity: { mark: "O", name: "Okenfold Coffee", line: "okenfold.example", color: "#5b3a29" },
    scenes: [
      {
        key: "flow",
        label: "Flow",
        caption: "A reorder flow, by behavior",
        duration: 4800,
        view: (
          <Flow
            app={{ name: "Email flows", mark: <Icon name="mail" size={16} />, nav: ["Flows", "Campaigns", "Segments"] }}
            name="Reorder: whole bean, 12 oz"
            meta="Live · synced from the store"
            trigger="Order delivered"
            wait="Wait 11 days"
            split={{ label: "Ordered again?", at: 1400 }}
            yes={{ title: "Brew guide for their roast", note: "No discount; just the recipe" }}
            no={{ title: "Reorder reminder", note: "Their roast, one tap to reorder" }}
            preview={{
              from: "Okenfold Coffee",
              subject: "About a week of Low Ridge left",
              art: <StillLife kind="bag" bg="#efe4d6" accent="#5b3a29" />,
              lines: ["A 12 oz bag lasts most people about two weeks.", "Your last order was Low Ridge, whole bean."],
              cta: "Reorder Low Ridge",
            }}
          />
        ),
      },
      {
        key: "list",
        label: "List",
        caption: "A list that reaches the inbox",
        duration: 4600,
        view: (
          <Audit
            scene="list"
            plain
            app={{ name: "Deliverability", mark: <Mark slug="mailchimp" size={16} />, nav: ["Domains", "Segments", "Sources"] }}
            title="Sending health"
            meta="38,400 subscribers"
            score={{ from: 52, to: 90, label: "Sending health" }}
            rows={[
              { path: "mail.okenfold.example", kind: "Domain", issue: "No DMARC policy published", fix: "DMARC, SPF and DKIM aligned", at: 900, open: "Problem" },
              { path: "Unengaged 180 days", kind: "Segment", issue: "9,800 still on every campaign", fix: "Sunset flow, then suppressed", at: 1350, open: "Problem" },
              { path: "Checkout checkbox", kind: "Source", issue: "Pre-ticked consent", fix: "Unticked; consent logged", at: 1800, open: "Problem" },
              { path: "Wholesale contacts", kind: "Segment", issue: "Getting retail sale emails", fix: "Own segment and calendar", at: 2250, open: "Problem" },
              { path: "Spam complaints", kind: "Health", issue: "Watch after each campaign", fix: "", tone: "warn", open: "Watch" },
            ]}
            side={{ title: "List", items: [{ k: "Subscribers", v: "38,400" }, { k: "Engaged, 90 days", v: "21,700" }, { k: "Sources", v: "4, all consented" }, { k: "Complaints", v: "Under 1 in 1,000" }] }}
          />
        ),
      },
      {
        key: "sales",
        label: "Sales",
        caption: "Reorders, by channel",
        duration: 4800,
        view: (
          <Store
            scene="sales"
            store="Okenfold Coffee"
            range="Last 90 days"
            kpis={[
              { label: "Orders from email", value: 3480, from: 2210 },
              { label: "Repeat customers", value: 2915, from: 2040 },
              { label: "Sales from flows", value: 97300, from: 58400, prefix: "$" },
            ]}
            breakdown={{
              title: "Sales by channel",
              rows: [
                { label: "Email · flows", value: "$97,300", share: 0.74, at: 700, hot: true },
                { label: "Direct", value: "$81,900", share: 0.62 },
                { label: "Email · campaigns", value: "$38,600", share: 0.29, at: 900 },
                { label: "Organic search", value: "$31,200", share: 0.24 },
              ],
            }}
            list={{
              title: "Flows by sales",
              head: ["Flow", "Sales"],
              rows: [
                { label: "Reorder: whole bean, 12 oz", sub: "Timed to the bag running out", value: "$41,800", at: 1500 },
                { label: "Welcome series", value: "$22,400", at: 1700 },
                { label: "Cart abandonment", value: "$19,700", at: 1900 },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Klaviyo · holdout", icon: "split", color: "#232426" }}
            title="Reorder flow vs. a 1 in 10 holdout"
            lines={[
              { k: "Reordered, got the flow", v: "38 in 100" },
              { k: "Reordered, held out", v: "29 in 100" },
              { k: "Read", v: "The flow adds orders", tone: "good", at: 2600 },
            ]}
          />
        ),
        asideAt: 1900,
      },
    ],
  },
};
