import { ProductUI, StillLife } from "../windows/Art";
import { Audit } from "../windows/Audit";
import { Builder } from "../windows/Builder";
import { Funnel, Test } from "../windows/Experiment";
import { Flow } from "../windows/Flow";
import { Report } from "../windows/Report";
import { Icon, Mark } from "../windows/ui";
import { analytics, crawl } from "./combos-seo";
import type { Demo } from "./types";

/*
 * Web design for a software company, conversion work for a skincare store
 * and email for a coffee roaster. Every business here is fictional.
 */

export const OTHER_DEMOS: Record<string, Demo> = {
  /* A data pipeline product: messaging before layouts, product visuals that stay current, templates marketing runs. */
  "web-design/b2b-saas": {
    tagline: "The product, made legible.",
    label: "Web design demonstration: a data pipeline company's site, its page templates and how fast it loads",
    identity: { mark: "G", name: "Gantrywise", line: "gantrywise.example", color: "#4338ca" },
    scenes: [
      {
        key: "pages",
        label: "Pages",
        caption: "Messaging before layouts",
        duration: 4600,
        view: (
          <Audit
            scene="pages"
            plain
            app={crawl(["Messages", "Pages", "Templates"])}
            title="What each page has to say"
            meta="Home, pricing, 3 audiences"
            score={{ from: 3, to: 11, label: "Pages with one clear job", max: 12 }}
            rows={[
              { path: "Home", kind: "Message", issue: "Leads with features, not the job", fix: "The job, the proof, then the product", at: 900, open: "Problem" },
              { path: "Pricing", kind: "Message", issue: "Doesn't say what counts as a row", fix: "Usage explained with three examples", at: 1350, open: "Problem" },
              { path: "Product screenshots", kind: "Visuals", issue: "Two releases out of date", fix: "Coded from the product's components", at: 1800, open: "Problem" },
              { path: "Landing pages", kind: "Publishing", issue: "Each one needs an engineer", fix: "Templates marketing can publish", at: 2250, open: "Problem" },
              { path: "Security page", kind: "Message", issue: "Buyers ask for it on every call", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Audiences", items: [{ k: "Data engineers", v: "Evaluate" }, { k: "Analytics leads", v: "Champion" }, { k: "Finance", v: "Approve" }, { k: "Security", v: "Review" }] }}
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
        caption: "Fast pages, more trials",
        duration: 4200,
        view: (
          <Report
            scene="launch"
            app={analytics(["Pages", "Web vitals"])}
            title="The site after relaunch"
            range="8 weeks before and after"
            filters={["All traffic", "75th percentile, phones"]}
            kpis={[
              { label: "Largest paint", value: 1.9, from: 4.1, decimals: 1, suffix: " s", delta: "−2.2 s", tone: "good" },
              { label: "Interaction delay", value: 140, from: 380, suffix: " ms", delta: "−240 ms", tone: "good" },
              { label: "Days to publish a page", value: 1, from: 9, delta: "−8", tone: "good" },
            ]}
            chart={{
              label: "Trials started per week",
              series: [41, 43, 40, 44, 42, 45, 58, 63, 66, 70, 72, 74],
              compare: [41, 42, 41, 43, 42, 43, 44, 43, 45, 44, 45, 46],
              compareLabel: "Same weeks last year",
              xs: ["Aug", "Sep", "Oct"],
              mark: { i: 6, text: "New site live" },
            }}
            table={{
              head: ["Page type", "Trials", "Change"],
              rows: [
                { label: "Integration pages", value: "212", delta: "+118" },
                { label: "Pricing", value: "164", delta: "+57" },
                { label: "Home", value: "131", delta: "+22" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A skincare store: find the leak by device, test the fix, judge on revenue. */
  "cro/ecommerce": {
    tagline: "Evidence before fixes.",
    label: "Conversion demonstration: a skincare store's funnel by device, a test on its product page and revenue per visitor",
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
        key: "revenue",
        label: "Revenue",
        caption: "Judged on revenue per visitor",
        duration: 4200,
        view: (
          <Report
            scene="revenue"
            app={analytics(["Revenue", "Tests"])}
            title="Store results after three shipped tests"
            range="Last 12 weeks"
            filters={["All traffic", "Net of returns"]}
            kpis={[
              { label: "Revenue per visitor", value: 3.18, from: 2.79, decimals: 2, prefix: "$", delta: "+$0.39" },
              { label: "Phone checkouts completed", value: 6120, from: 4380, delta: "+1,740" },
              { label: "Tests with a clear result", value: 5, from: 1, suffix: " of 7" },
            ]}
            chart={{
              label: "Revenue per visitor, weekly",
              series: [2.78, 2.8, 2.79, 2.83, 2.95, 3.02, 3.04, 3.1, 3.13, 3.15, 3.17, 3.19],
              compare: [2.77, 2.79, 2.78, 2.8, 2.79, 2.81, 2.8, 2.79, 2.81, 2.8, 2.82, 2.81],
              compareLabel: "Before testing",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 4, text: "Threshold shipped" },
            }}
            table={{
              head: ["Shipped test", "Revenue per visitor", "Change"],
              rows: [
                { label: "Delivery threshold", value: "$3.21", delta: "+$0.37" },
                { label: "Ingredient tab first", value: "$3.04", delta: "+$0.11" },
                { label: "Guest checkout default", value: "$3.12", delta: "+$0.16" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A coffee roaster: flows triggered by what customers do, a healthy list, revenue measured against holdouts. */
  "email-marketing/ecommerce": {
    tagline: "The channel you own.",
    label: "Email demonstration: a coffee roaster's reorder flow, its list health and revenue against a holdout",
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
        key: "revenue",
        label: "Revenue",
        caption: "Measured against a holdout",
        duration: 4200,
        view: (
          <Report
            scene="revenue"
            app={analytics(["Flows", "Holdouts"])}
            title="Email revenue, against a holdout group"
            range="Last 12 weeks"
            filters={["Flows and campaigns", "Holdout: 1 in 10 subscribers"]}
            kpis={[
              { label: "Revenue per recipient", value: 0.42, from: 0.27, decimals: 2, prefix: "$", delta: "+$0.15" },
              { label: "Incremental revenue", value: 61800, from: 0, prefix: "$", delta: "Over holdout" },
              { label: "Repeat buyers, subscribed", value: 4120, from: 3010, delta: "+1,110" },
            ]}
            chart={{
              label: "Flow revenue per week",
              series: [9, 9, 10, 10, 12, 14, 15, 16, 17, 17, 18, 18],
              compare: [9, 9, 9, 10, 9, 10, 10, 9, 10, 10, 10, 10],
              compareLabel: "Holdout, scaled",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 4, text: "Reorder flow branched" },
            }}
            table={{
              head: ["Flow", "Per recipient", "Change"],
              rows: [
                { label: "Reorder", value: "$1.12", delta: "+$0.48" },
                { label: "Welcome", value: "$0.86", delta: "+$0.21" },
                { label: "Browse abandon", value: "$0.31", delta: "+$0.09" },
              ],
            }}
          />
        ),
      },
    ],
  },
};
