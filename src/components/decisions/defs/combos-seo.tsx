import { Note } from "../windows/Aside";
import { Console } from "../windows/Console";
import { Serp } from "../windows/Serp";
import { Store } from "../windows/Store";
import { Icon, Mark } from "../windows/ui";
import type { Demo } from "./types";

/*
 * SEO for an online store: the index (what Search Console says is in it and
 * why), the results page the store wants, and the store's own admin, where
 * the sessions and sales from search show up. Every business here is
 * fictional.
 */

export const crawl = (nav = ["Issues", "Pages", "Links"]) => ({ name: "Site crawler", mark: <Icon name="search" size={16} />, nav });
export const analytics = (nav = ["Reports", "Explore"]) => ({ name: "Reporting", mark: <Icon name="chart" size={16} />, nav });

export const SEO_DEMOS: Record<string, Demo> = {
  /* A cookware store: thousands of filter URLs, collections that should rank, products that share a manufacturer's copy. */
  "seo/ecommerce": {
    film: "A collection climbs into the top three",
    label: "SEO demonstration: a cookware store’s index, a results page and its sales from search",
    identity: { mark: "B", name: "Brenning & Lusk", line: "brenninglusk.example", color: "#7a3b2a" },
    scenes: [
      {
        key: "index",
        label: "Index",
        caption: "Filter pages out, collections in",
        duration: 5200,
        view: (
          <Console
            scene="index"
            site="brenninglusk.example"
            mode="indexing"
            indexed={{ from: 4286, to: 6940 }}
            excluded={{ from: 41480, to: 40910 }}
            bars={[
              { ok: 42, no: 300 },
              { ok: 43, no: 330 },
              { ok: 43, no: 360 },
              { ok: 44, no: 390 },
              { ok: 46, no: 405 },
              { ok: 52, no: 410 },
              { ok: 58, no: 409 },
              { ok: 64, no: 409 },
              { ok: 67, no: 409 },
              { ok: 69, no: 409 },
            ]}
            reasons={[
              { reason: "Duplicate without user-selected canonical", source: "Website", from: 18940, to: 420, at: 1300, tone: "good" },
              { reason: "Crawled, currently not indexed", source: "Google systems", from: 21300, to: 1140, at: 1900, tone: "good" },
              { reason: "Excluded by noindex tag (filters, on purpose)", source: "Website", from: 1030, to: 39344, at: 2500 },
              { reason: "Not found (404), sold-out products", source: "Website", from: 210, to: 6, at: 3100, tone: "good" },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Shopify · Online Store", mark: <Mark slug="shopify" size={12} />, color: "#fff" }}
            title="Theme published: collection template"
            lines={[
              { k: "Filter URLs", v: "noindex, follow", at: 1400 },
              { k: "Canonical", v: "the collection", at: 1700 },
              { k: "Sold-out products", v: "kept live", at: 2000 },
            ]}
            status={{ text: "Live", tone: "good", at: 900 }}
          />
        ),
        asideAt: 500,
      },
      {
        key: "search",
        label: "Search",
        caption: "A collection into the top three",
        duration: 4400,
        view: (
          <Serp
            scene="search"
            query="carbon steel skillet"
            tabs={["All", "Shopping", "Images", "Videos", "Forums"]}
            answer={{ lines: ["Carbon steel skillets heat faster than cast iron and weigh about half as much. They need seasoning like cast iron and suit searing and eggs once seasoned."], cite: "Brenning & Lusk" }}
            climb={{ from: 11, at: 600 }}
            results={[
              { site: "Kitchen gear reviews", crumb: "kitchengear.example › skillets", title: "The best carbon steel skillets, tested", snippet: "We seared, fried and baked in eleven pans over three months." },
              { site: "Brenning & Lusk", crumb: "brenninglusk.example › collections › skillets", title: "Carbon Steel Skillets: 8, 10 and 12 inch", snippet: "Pre-seasoned carbon steel from 8 to 12 inches, with weights, oven limits and care notes.", target: true, mark: "B", markColor: "#7a3b2a" },
              { site: "Home cook forum", crumb: "homecook.example › threads", title: "Carbon steel vs. cast iron for a first pan?", snippet: "Lighter, faster to heat, but the seasoning takes a few weeks to settle." },
              { site: "Cookware outlet", crumb: "cookwareoutlet.example › pans", title: "Carbon Steel Pans on Sale", snippet: "Shop carbon steel pans from leading makers." },
            ]}
            tracker={{ label: "Tracked search", page: "/collections/skillets", from: 11, to: 2, note: "up from page two" }}
          />
        ),
      },
      {
        key: "sales",
        label: "Sales",
        caption: "Search, as the store counts it",
        duration: 4800,
        view: (
          <Store
            scene="sales"
            store="Brenning & Lusk"
            range="Last 90 days"
            kpis={[
              { label: "Sessions from search", value: 48120, from: 31400 },
              { label: "Orders from search", value: 1214, from: 760 },
              { label: "Sales from search", value: 168400, from: 104900, prefix: "$" },
            ]}
            breakdown={{
              title: "Sales by channel",
              rows: [
                { label: "Organic search", value: "$168,400", share: 0.82, at: 700, hot: true },
                { label: "Direct", value: "$96,200", share: 0.47 },
                { label: "Paid search", value: "$88,100", share: 0.43 },
                { label: "Email", value: "$60,180", share: 0.29 },
              ],
            }}
            list={{
              title: "Top landing pages from search",
              head: ["Page", "Sessions"],
              rows: [
                { label: "Carbon steel skillets", sub: "/collections/carbon-steel-skillets", value: "6,180", at: 1500 },
                { label: "Dutch ovens", sub: "/collections/dutch-ovens", value: "4,640", at: 1700 },
                { label: "Seasoning carbon steel", sub: "/guides/seasoning", value: "3,210", at: 1900 },
              ],
            }}
          />
        ),
      },
    ],
  },
};
