import { ProductUI, StillLife } from "../windows/Art";
import { Note, Stat } from "../windows/Aside";
import { Builder } from "../windows/Builder";
import { Chat, Events } from "../windows/Chat";
import { Cms } from "../windows/Cms";
import { Funnel, Test } from "../windows/Experiment";
import { Flow } from "../windows/Flow";
import { Icon, Mono } from "../windows/ui";
import { analytics } from "./combos-seo";
import type { Demo } from "./types";

/*
 * Web design for software, conversion work and email for online stores.
 * Each film ends where the team would check the result: the analytics
 * debug stream at launch, the channel where a test's decision is written
 * down, and a holdout that shows what a flow adds.
 * Every business here is fictional.
 */

export const OTHER_DEMOS: Record<string, Demo> = {
  /* A product analytics company: pages marketing can edit, a landing page without an engineer, then launch with its events verified. */
  "web-design/b2b-saas": {
    film: "A landing page that marketing builds itself",
    label: "Web design demonstration: a software company’s page system, a landing page build and launch tracking",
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
    film: "A leak in the checkout, found and tested",
    label: "Conversion demonstration: a tableware store’s funnel by device, a delivery cost test, and the decision posted to the team",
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
            result={{ status: "B wins", text: "The ranges don’t overlap. B ships to all phones; desktop gets its own test.", at: 2400 }}
          />
        ),
      },
      {
        key: "decision",
        label: "Decision",
        caption: "The result, written down and shipped",
        duration: 5000,
        view: (
          <Chat
            workspace="Saltmere"
            channel="tests"
            channels={["general", "tests", "merchandising", "support"]}
            topic="Every test: what we changed, what happened, what we decided"
            msgs={[
              { who: "Experiments", color: "#e3e7f4", role: "App", when: "9:02 AM", text: "Free delivery threshold on the product page has finished: B wins on phones.", attach: { icon: "chart", title: "Revenue per visitor, phones", sub: "A $2.84 · B $3.21 · ranges don’t overlap" } },
              { who: "Ecommerce lead", color: "#ead9cf", role: "Saltmere", when: "9:20 AM", text: "Shipping B to every phone today. Desktop gets its own test; the gap there is smaller.", at: 1100, tag: { text: "Decided", tone: "good" } },
              { who: "Developer", color: "#dde7e1", role: "Saltmere", when: "11:45 AM", text: "Live on phones. Checkout events checked in the debug view before and after.", at: 2300, attach: { icon: "link", title: "Product template · threshold block", sub: "Published" } },
              { who: "Support", color: "#efe6d2", role: "Saltmere", when: "2:10 PM", text: "Fewer “how much is shipping?” chats since lunch. Will keep an eye on it.", at: 3300 },
            ]}
          />
        ),
        aside: (
          <Stat
            scene="decision"
            app="Shopify · Analytics"
            title="Checkouts completed on phones"
            value={1720}
            from={1180}
            label="Last 30 days"
            spark={[38, 40, 37, 41, 39, 42, 47, 52, 55, 57, 58, 60]}
          />
        ),
        asideAt: 1800,
      },
    ],
  },

  /* A coffee roaster: a reorder flow by behavior, then a holdout that shows what it adds, on a clean list. */
  "email-marketing/ecommerce": {
    film: "A reorder email, measured against a holdout",
    label: "Email demonstration: a coffee roaster’s reorder flow and the holdout test that shows what it adds",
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
        key: "holdout",
        label: "Holdout",
        caption: "What the flow adds, against a holdout",
        duration: 5200,
        view: (
          <Test
            scene="holdout"
            app={{ name: "Email flows", mark: <Icon name="mail" size={16} />, nav: ["Flows", "Experiments", "Segments"] }}
            name="Reorder flow vs. a 1 in 10 holdout"
            meta="90 days · 21,400 delivered orders"
            a={{ label: "Held out: no reorder emails", art: <StillLife kind="bag" bg="#ece7e0" accent="#8a7f73" /> }}
            b={{ label: "Got the reorder flow", art: <StillLife kind="bag" bg="#efe4d6" accent="#5b3a29" /> }}
            metric={{ label: "Reordered within 45 days, per 100 customers", a: 29, b: 38, lowA: 26, highA: 32, lowB: 37, highB: 39, min: 20, max: 45 }}
            result={{ status: "Flow adds orders", text: "About nine more reorders per 100 customers. The flow stays; the discount version is retired.", at: 2600 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Klaviyo · sending health", icon: "shield", color: "#232426" }}
            title="The list behind the result"
            lines={[
              { k: "Domain", v: "DMARC, SPF, DKIM aligned", tone: "good" },
              { k: "Unengaged 180 days", v: "Sunset, then suppressed", at: 3200 },
              { k: "Consent at checkout", v: "Unchecked, logged", at: 3600 },
            ]}
          />
        ),
        asideAt: 3000,
      },
    ],
  },
};
