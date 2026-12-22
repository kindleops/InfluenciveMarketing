import type { OrganicSite } from "./types";

/*
 * /services/seo itself: the roofing company of the page's film
 * (bench/seo/model.ts), on the addresses that film crawls. Invented, with
 * reviewers as roles and every figure simulated.
 */
export const roofing: OrganicSite = {
  host: "pellmoraroofing.example",
  outcome: "a booked inspection",
  intro:
    "The roofing site from the film above, opened up. Take it through the nine stages yourself: what a crawler finds, which searches each page should answer, how the pages connect, how an estimator corrects the cost guide, and which search a booked inspection began with.",
  pages: {
    home: { path: "/", title: "Pellmora Roofing: Denver, Aurora and Lakewood" },
    p1: { path: "/hail-damage", title: "Hail damage roof repair in Denver" },
    p2: { path: "/roof-replacement", title: "Roof replacement in Denver" },
    p3: { path: "/roof-repair", title: "Roof leaks and repairs" },
    c11: { path: "/hail-damage/insurance-claims", title: "Hail claims: what insurance covers and what you pay" },
    c12: { path: "/hail-damage/signs", title: "What hail damage looks like on a roof" },
    c13: { path: "/hail-damage/after-a-storm", title: "What to do after a hailstorm" },
    c21: { path: "/roof-replacement/cost", title: "Roof Replacement Cost in Denver: A Price Guide by Material" },
    c22: { path: "/roof-replacement/how-long", title: "How long does a roof replacement take?" },
    c23: { path: "/roof-replacement/metal", title: "Is a metal roof worth it in Colorado?" },
    c31: { path: "/roof-repair/pricing", title: "Roof repair cost: flashing, shingles and valleys" },
    c32: { path: "/roof-repair/repair-or-replace", title: "Repair the roof or replace it?" },
    c33: { path: "/roof-repair/leak-when-it-rains", title: "Why a roof leaks only when it rains" },
    bio: { path: "/about/estimators", title: "Our estimators" },
    cost: { path: "/financing-options", title: "Ways to pay for a new roof" },
    book: { path: "/contact", title: "Book a roof inspection" },
    blog: { path: "/blog/hail-season-checklist", title: "Hail season checklist" },
    tag: { path: "/blog/tag/storms", title: "Posts tagged storms" },
    dup: { path: "/hail-damage?ref=mailer", title: "Hail damage (mailer link)" },
    redirect: { path: "/hail-repair-denver", title: "An old hail page" },
    gone: { path: "/spring-specials-2023", title: "An expired offer" },
    blocked: { path: "/estimate-portal/", title: "Customer estimates" },
    orphan: { path: "/locations/littleton", title: "Roofing in Littleton, CO" },
  },
  issues: {
    dup: "A link from a mailer with a parameter, canonical to the hail page.",
    redirect: "An old hail page, redirected and still linked from a blog post.",
    gone: "A 2023 offer, deleted but still linked from the blog.",
    blocked: "Customer estimates, kept out of the crawl on purpose.",
    orphan: "The Littleton page: in the sitemap, but nothing links to it.",
    tag: "A thin tag archive, kept out of the index with noindex.",
  },
  clusters: [
    { intent: "Informational", label: "Questions after a storm", queries: ["what does hail damage look like on a roof", "repair or replace roof", "how long does a roof replacement take"] },
    { intent: "Commercial", label: "Comparing what it costs", queries: ["roof replacement cost denver", "metal roof cost colorado", "roof repair cost"] },
    { intent: "Transactional", label: "Ready for an inspection", queries: ["hail damage roof repair denver", "roof inspection aurora co", "roof replacement denver"] },
    { intent: "Navigational", label: "The company by name", queries: ["pellmora roofing", "pellmora roofing reviews", "pellmora roofing phone"] },
  ],
  conflict: {
    query: "what does hail damage look like on a roof",
    fix: "The blog post now covers getting ready for the season and links to the guide, which answers the question.",
  },
  schema: {
    page: "p2",
    types: "RoofingContractor",
    lines: [
      { d: 0, code: "{" },
      { d: 1, code: '"@context": "https://schema.org",' },
      { d: 1, code: '"@type": "RoofingContractor",' },
      { d: 1, code: '"name": "Pellmora Roofing",' },
      { d: 1, code: '"telephone": "+1-303-555-0162",' },
      { d: 1, code: '"openingHours": "7am-6pm",', bad: { level: "error", note: "Expected days and 24-hour times", fixed: '"openingHours": "Mo-Fr 07:00-18:00",' } },
      { d: 1, code: '"address": "Denver",', bad: { level: "warning", note: "Text where an address is read field by field", fixed: '"address": { "@type": "PostalAddress", … },' } },
      { d: 1, code: '"areaServed": "Colorado"', bad: { level: "warning", note: "Wider than the cities the site has pages for", fixed: '"areaServed": ["Denver", "Aurora", "Lakewood"]' } },
      { d: 0, code: "}" },
    ],
    note: "The markup says who the company is, where it works and when it answers. It promises no feature in results, and says nothing the page does not.",
  },
  vitals: {
    template: "Service page template",
    lcp: [4.8, 1.6],
    inp: [310, 140],
    cls: [0.24, 0.04],
    fixes: ["Roof photos served at display size", "Chat widget loads after the page can be used", "Space reserved for the storm notice"],
  },
  serp: [
    {
      cluster: 1,
      page: "c21",
      title: "Roof Replacement Cost in Denver: A Price Guide by Material",
      snippet: "What a new roof costs in Denver by material and roof size, what hail insurance usually covers, and how financing works.",
    },
    {
      cluster: 0,
      page: "c12",
      title: "What hail damage looks like on a roof",
      snippet: "Bruised shingles, missing granules and dented vents, with photos from the ground. What you can check safely, and what needs a ladder and an estimator.",
    },
    {
      cluster: 2,
      page: "p1",
      title: "Hail damage roof repair in Denver",
      snippet: "How an inspection works, what goes to your insurer, and what happens if the roof only needs a repair.",
    },
  ],
  revision: {
    page: "c21",
    reviewer: "Senior estimator",
    doc: [
      { kind: "meta", runs: ["Cost guide · /roof-replacement/cost"] },
      { kind: "h1", runs: ["Roof replacement cost in Denver"] },
      {
        kind: "p",
        runs: [
          {
            del: "Hail damage? Get a free roof. We cover your deductible.",
            ins: "If a hail claim is approved, your insurer pays under your policy and you pay the deductible.",
          },
        ],
      },
      { kind: "h2", runs: ["What changes the price"] },
      { kind: "li", runs: ["The material, and the size and pitch of the roof"] },
      { kind: "li", runs: ["Old layers to remove, and ", { flag: "decking that turns out to be damaged" }] },
      { kind: "h2", runs: ["Permits"] },
      { kind: "p", runs: ["Denver asks for a permit for a roof replacement. ", { ins: "We apply for it, and the city inspects the work." }] },
    ],
    comments: [
      { at: 2, text: "Take this out. Colorado doesn't let a roofer waive or pay the deductible." },
      { at: 5, text: "We only see the decking once the old roof is off. Say so before the quote, not after." },
    ],
    checks: [
      { label: "No offer to pay a deductible", detail: "Who pays what, instead" },
      { label: "Prices as ranges, with their date", detail: "Not a quote" },
      { label: "Surprises named up front", detail: "Decking, and old layers" },
      { label: "Reviewer and date shown", detail: "On the page and in its structured data" },
    ],
    signed: "Reviewed by the senior estimator · Aug 20, 2026",
  },
  attribution: {
    conversion: "Inspection booked",
    via: "book",
    counted: "A booked inspection, from the form or a tracked call, with the page that started the visit.",
    kept: "Addresses, claim numbers and policy details stay with the office.",
    paths: [
      { cluster: 1, landing: "c21", count: 11 },
      { cluster: 0, landing: "c12", count: 6 },
      { cluster: 2, landing: "p1", count: 9 },
    ],
  },
};
