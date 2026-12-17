import { brand } from "@/config/brand";
import { Audit } from "../windows/Audit";
import { Report } from "../windows/Report";
import { Serp } from "../windows/Serp";
import { Icon, Mono } from "../windows/ui";
import type { Demo } from "./types";

/*
 * SEO for five industries. Each film runs in the same three places (our
 * crawl of the business's site, the results page it wants, and the report
 * that says whether it paid) but the site, the search and the measures are
 * the industry's own. Every business here is fictional.
 */

export const crawl = (nav = ["Issues", "Pages", "Links"]) => ({ name: `${brand.name} crawl`, mark: <Mono ch={brand.name[0]} color="#17191d" />, nav });
export const analytics = (nav = ["Reports", "Explore"]) => ({ name: "Analytics", mark: <Icon name="chart" size={16} />, nav });

export const SEO_DEMOS: Record<string, Demo> = {
  /* A cookware store: thousands of filter URLs, collections that should rank, products that share a manufacturer's copy. */
  "seo/ecommerce": {
    tagline: "Won in the template.",
    label: "SEO demonstration: a cookware store's catalog, crawled, ranked and reported",
    identity: { mark: "Q", name: "Quenby & Pell", line: "quenbypell.example", color: "#7a3b2a" },
    scenes: [
      {
        key: "crawl",
        label: "Crawl",
        caption: "Fix the templates, not the pages",
        duration: 4600,
        view: (
          <Audit
            scene="crawl"
            app={crawl(["Templates", "Facets", "Products"])}
            title="Catalog templates"
            meta="48,210 URLs read"
            score={{ from: 58, to: 81, label: "Catalog health" }}
            rows={[
              { path: "/collections/skillets?color=*&size=*", kind: "Filter combinations", issue: "3,412 filter URLs indexed", fix: "Noindexed; two facets kept as pages", at: 900, open: "Problem" },
              { path: "/collections/dutch-ovens", kind: "Collection", issue: "Title repeats the H1 template", fix: "Title from collection and top attribute", at: 1350, open: "Problem" },
              { path: "/products/carbon-steel-skillet-12in", kind: "Product", issue: "Maker's copy, shared by 40 sites", fix: "Spec table and care notes written", at: 1800, open: "Problem" },
              { path: "/products/enameled-dutch-oven-5qt", kind: "Product, sold out", issue: "Returns 404 when out of stock", fix: "Kept live with restock alert", at: 2250, open: "Problem" },
              { path: "/guides/seasoning-carbon-steel", kind: "Buying guide", issue: "No link to the skillet collection", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{
              title: "This crawl",
              items: [
                { k: "Collections", v: "214" },
                { k: "Products", v: "6,726" },
                { k: "Filter URLs", v: "41,270" },
                { k: "Meant to index", v: "6,940" },
              ],
            }}
          />
        ),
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
            answer={{ lines: ["Carbon steel skillets heat faster than cast iron and weigh about half as much. They need seasoning like cast iron and suit searing and eggs once seasoned."], cite: "Quenby & Pell" }}
            climb={{ from: 11, at: 600 }}
            results={[
              { site: "Kitchen gear reviews", crumb: "kitchengear.example › skillets", title: "The best carbon steel skillets, tested", snippet: "We seared, fried and baked in eleven pans over three months." },
              { site: "Quenby & Pell", crumb: "quenbypell.example › collections › skillets", title: "Carbon Steel Skillets: 8, 10 and 12 inch", snippet: "Pre-seasoned carbon steel from 8 to 12 inches, with weights, oven limits and care notes.", target: true, mark: "Q", markColor: "#7a3b2a" },
              { site: "Home cook forum", crumb: "homecook.example › threads", title: "Carbon steel vs. cast iron for a first pan?", snippet: "Lighter, faster to heat, but the seasoning takes a few weeks to settle." },
              { site: "Cookware outlet", crumb: "cookwareoutlet.example › pans", title: "Carbon Steel Pans on Sale", snippet: "Shop carbon steel pans from leading makers." },
            ]}
            tracker={{ label: "Tracked search", page: "/collections/skillets", from: 11, to: 2, note: "up from page two" }}
          />
        ),
      },
      {
        key: "revenue",
        label: "Revenue",
        caption: "Organic revenue by template",
        duration: 4200,
        view: (
          <Report
            scene="revenue"
            app={analytics()}
            title="Organic revenue by landing template"
            range="Last 16 weeks"
            filters={["Organic search", "Non-brand"]}
            kpis={[
              { label: "Organic revenue", value: 184200, from: 129000, prefix: "$", delta: "+$55,200" },
              { label: "Non-brand clicks to collections", value: 41300, from: 27900, delta: "+13,400" },
              { label: "Indexed of meant to index", value: 6812, from: 5120, suffix: " of 6,940" },
            ]}
            chart={{
              label: "Organic revenue",
              compare: [21, 22, 21, 23, 22, 22, 23, 22, 23, 24, 23, 24, 24, 23, 24, 25],
              compareLabel: "Same weeks last year",
              series: [22, 23, 22, 24, 23, 25, 26, 28, 30, 31, 33, 34, 36, 37, 38, 40],
              xs: ["Aug", "Sep", "Oct", "Nov"],
              mark: { i: 4, text: "Filter URLs noindexed" },
            }}
            table={{
              head: ["Template", "Revenue", "Change"],
              rows: [
                { label: "Collection", value: "$96,400", delta: "+$31,200" },
                { label: "Product", value: "$71,900", delta: "+$17,900" },
                { label: "Buying guide", value: "$15,900", delta: "+$6,100" },
              ],
            }}
          />
        ),
      },
    ],
  },
};
