/*
 * DEVELOPER FIXTURE — "Halden Light Co." is a fictional client used to
 * exercise every surface of the portal. None of this is real work, people,
 * results or money. It is only reachable when portalMode() === "fixtures".
 */
import type {
  ActivityEvent,
  Approval,
  Billing,
  Campaign,
  ClientTask,
  ClientUser,
  ContentItem,
  CreativeAsset,
  Deliverable,
  Experiment,
  Insight,
  Integration,
  MessageThread,
  Notification,
  OnboardingStep,
  Opportunity,
  Workstream,
  Client,
} from "../../model";
import { formatMetric, money, percent } from "../../format";
import { clock } from "./kit";
import { buildDaily, DEVICES, windowValue, type CampaignShare, type ChannelSpec } from "./metrics";
import type { Figures, World } from "./world";

export function buildHalden(now: number): World {
  const { at, h } = clock(now);
  // Early access opens on a Thursday roughly seven weeks out.
  const EA = (() => {
    for (let i = 50; i < 57; i++) if (new Date(at(i)).getUTCDay() === 4) return i;
    return 50;
  })();
  const day = (iso: string) =>
    new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "America/New_York" }).format(new Date(iso));
  /** Month and quarter names come from the fixture clock, never from the copy. */
  const monthOf = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "America/New_York" }).format(new Date(iso));
  const shortDay = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" }).format(new Date(iso));

  const client: Client = {
    id: "halden",
    name: "Halden Light Co.",
    monogram: "HL",
    industry: "Architectural lighting",
    website: "haldenlight.example",
    accent: "gold",
    timezone: "America/New_York",
    currency: "USD",
    engagementStart: at(-214),
    metrics: ["revenue", "conversions", "qualified_leads", "roas", "cac", "conversion_rate", "sessions", "aov"],
    labels: { conversions: "Orders", qualified_leads: "Trade inquiries" },
  };

  const users: ClientUser[] = [
    { id: "u-morgan", name: "Morgan Hale", email: "morgan@haldenlight.example", title: "VP, Marketing", role: "owner" },
    { id: "u-dana", name: "Dana Ruiz", email: "dana@haldenlight.example", title: "Ecommerce Manager", role: "admin" },
    { id: "u-chris", name: "Chris Adler", email: "chris@haldenlight.example", title: "Brand Manager", role: "member" },
    { id: "u-pat", name: "Pat Imrie", email: "pat@haldenlight.example", title: "Finance", role: "viewer" },
  ];

  /* ---- Analytics ---------------------------------------------------- */
  const specs: ChannelSpec[] = [
    { id: "paid_social", label: "Paid social · Meta", sessions: 360, cr: 0.0105, aov: 380, spend: 520, lift: 0.34, reach: 0.22 },
    { id: "paid_search", label: "Paid search · Google", sessions: 250, cr: 0.019, aov: 445, spend: 430, lift: 0.22, reach: 0.3, leads: 0.004 },
    { id: "organic", label: "Organic search", sessions: 420, cr: 0.0125, aov: 430, spend: 0, lift: 0.18, reach: 0.52, leads: 0.003 },
    { id: "email", label: "Email · Klaviyo", sessions: 120, cr: 0.031, aov: 360, spend: 0, lift: 0.4, reach: 0.25 },
    { id: "direct", label: "Direct", sessions: 210, cr: 0.017, aov: 470, spend: 0, lift: 0.12, reach: 0.14, leads: 0.004 },
    { id: "linkedin", label: "LinkedIn · trade", sessions: 45, cr: 0.004, aov: 900, spend: 140, lift: 0.3, reach: 0.4, leads: 0.034 },
    { id: "referral", label: "Referral & social", sessions: 85, cr: 0.008, aov: 390, spend: 0, lift: 0.1, reach: 0.2 },
  ];
  const days = buildDaily(specs, now, 214, 11, 18_400);

  /* ---- Campaigns ---------------------------------------------------- */
  // Readings (KPI values, series, budget spent) are left at zero here: they
  // are filled from the daily results on every read (see settleCampaigns),
  // through each campaign's share of its channels below.
  const NB_BUDGET = 9_000;
  const NB_PROPOSED = 13_000;
  const PROSPECT_CAC_TARGET = 165;
  const AUTUMN_BUDGET = 6_000;
  const AUTUMN_GOAL = 42_000;
  const campaignShares: Record<string, CampaignShare> = {
    "c-meta-prospect": { channels: ["paid_social"], spend: 0.8, orders: 0.66, sessions: 0.72 },
    "c-retarget": { channels: ["paid_social"], spend: 0.14, orders: 0.26, sessions: 0.16 },
    "c-search-nb": { channels: ["paid_search"], spend: 0.7, orders: 0.46, sessions: 0.55, leads: 0.72 },
    "c-search-brand": { channels: ["paid_search"], spend: 0.26, orders: 0.42, sessions: 0.38, leads: 0.12 },
    "c-trade": { channels: ["linkedin"], spend: 0.94, sessions: 0.9, leads: 0.9 },
    "c-winback": { channels: ["email"], orders: 0.24, sessions: 0.22 },
    "c-seo": { channels: ["organic"], orders: 0.4, sessions: 0.46, leads: 0.5 },
    // The product page test splits all traffic 50/50; this is the room-led arm.
    "c-pdp": { channels: ["*"], sessions: 0.5, orders: 0.54, overlay: true },
    "c-autumn": { channels: ["paid_social", "paid_search", "email"], spend: 0.3, orders: 0.3, sessions: 0.3 },
  };
  const campaigns: Campaign[] = [
    {
      id: "c-winter",
      name: "Winter Light — collection launch",
      objective: "Launch revenue",
      brief:
        "Launch the Winter Light edit to existing customers first, then open it to prospecting audiences. Success is launch revenue at or above a 3.0 blended ROAS, without discounting the core collection.",
      channel: "launch",
      status: "awaiting_approval",
      ownerId: "t-avery",
      start: at(EA),
      end: at(EA + 19),
      budget: { total: 64_000, spent: 0, period: "flight" },
      primary: { key: "revenue", value: 0, target: 310_000 },
      secondary: [{ key: "roas", value: 0, target: 3 }],
      audience: {
        summary: "Existing customers and email subscribers get 48 hours of early access; prospecting opens to interiors and design-intent audiences.",
        segments: [
          { name: "Past purchasers, 24 months", note: "Early access · email + Meta", share: 0.22 },
          { name: "Engaged subscribers", note: "Early access · email", share: 0.18 },
          { name: "Interiors & renovation intent", note: "Meta prospecting", share: 0.38 },
          { name: "High-intent search", note: "Google, non-brand", share: 0.22 },
        ],
      },
      timeline: [
        { at: at(-18), title: "Concept approved", detail: "“Winter Light” chosen over two alternatives.", byId: "u-morgan" },
        { at: at(-9), title: "Media plan drafted", detail: "$64,000 flight across Meta, Google and email.", byId: "t-theo" },
        { at: at(-2), title: "Creative set v3 sent for approval", byId: "t-noor" },
      ],
      creativeIds: ["cr-winter-hero", "cr-winter-story", "cr-winter-carousel", "cr-winter-concept"],
      experimentIds: [],
      interpretation:
        "Everything is ready except two client decisions: the promotion dates and the creative set. Once both are approved we can book the early-access emails and start building audiences.",
    },
    {
      id: "c-meta-prospect",
      name: "Always-on prospecting",
      objective: "New customers",
      brief: `Keep a steady flow of first-time buyers from design-intent audiences on Meta, at or below a ${money(PROSPECT_CAC_TARGET)} acquisition cost.`,
      channel: "meta",
      status: "optimizing",
      ownerId: "t-theo",
      start: at(-176),
      budget: { total: 16_000, spent: 0, period: "monthly" },
      primary: { key: "cac", value: 0, target: PROSPECT_CAC_TARGET },
      secondary: [
        { key: "roas", value: 0 },
        { key: "conversions", value: 0 },
      ],
      audience: {
        summary: "Broad targeting guided by creative, with three interest seeds used only for new-creative learning.",
        segments: [
          { name: "Broad · 25–64, US", note: "Advantage+ · carries 70% of spend", share: 0.7 },
          { name: "Interiors & architecture interest", note: "Learning seed", share: 0.18 },
          { name: "Lookalike · top 5% customers", note: "Learning seed", share: 0.12 },
        ],
      },
      timeline: [
        { at: at(-21), title: "Retired two fatigued videos", detail: "Frequency above 3.2; replaced with the stairwell film.", byId: "t-theo" },
        { at: at(-12), title: "Budget moved to broad", detail: "+18% to broad after it held cost for 14 days.", byId: "t-theo" },
        { at: at(-4), title: "New angle test started", detail: "Craft vs. atmosphere messaging.", byId: "t-avery" },
      ],
      creativeIds: ["cr-stairwell", "cr-glass-stack", "cr-corridor"],
      experimentIds: ["x-angle"],
      // interpretation: written from its figures in narrate()
    },
    {
      id: "c-search-nb",
      name: "Non-brand search: pendants & linear",
      objective: "Profitable search revenue",
      brief: "Win high-intent searches for pendant and linear lighting that don’t already know Halden.",
      channel: "google",
      status: "live",
      ownerId: "t-theo",
      start: at(-64),
      budget: { total: NB_BUDGET, spent: 0, period: "monthly" },
      primary: { key: "roas", value: 0, target: 3 },
      secondary: [
        { key: "conversions", value: 0 },
        { key: "qualified_leads", value: 0 },
      ],
      timeline: [
        { at: at(-30), title: "Added 140 negative keywords", byId: "t-theo" },
        { at: at(-15), title: "New landing page for linear systems", byId: "t-sam" },
        { at: at(-6), title: "Budget increase proposed", detail: `${money(NB_BUDGET)} → ${money(NB_PROPOSED)} per month. Awaiting approval.`, byId: "t-theo" },
      ],
      creativeIds: [],
      experimentIds: [],
      interpretation:
        "This is our most efficient new-customer channel and it’s limited by budget on most weekdays by 2pm. More budget here is the clearest lever we have before the Winter Light launch.",
    },
    {
      id: "c-search-brand",
      name: "Brand search defense",
      objective: "Protect branded demand",
      brief: "Hold the top position for Halden searches at the lowest cost that keeps competitors out.",
      channel: "google",
      status: "live",
      ownerId: "t-theo",
      start: at(-205),
      budget: { total: 2_500, spent: 0, period: "monthly" },
      primary: { key: "roas", value: 0 },
      secondary: [{ key: "conversions", value: 0 }],
      timeline: [{ at: at(-40), title: "Target impression share lowered to 90%", byId: "t-theo" }],
      creativeIds: [],
      experimentIds: [],
      interpretation: "Stable. Brand search converts well because these people already chose Halden — it shouldn’t be read as new demand.",
    },
    {
      id: "c-trade",
      name: "Trade program: architects & designers",
      objective: "Qualified trade inquiries",
      brief: "Put the trade program in front of architects and interior designers specifying projects this quarter.",
      channel: "linkedin",
      status: "live",
      ownerId: "t-avery",
      start: at(-48),
      budget: { total: 4_200, spent: 0, period: "monthly" },
      primary: { key: "qualified_leads", value: 0 },
      secondary: [{ key: "spend", value: 0 }],
      audience: {
        summary: "Job titles in architecture and interior design at firms of 10–500 people, in the eight largest US metro areas.",
        segments: [
          { name: "Architects", note: "Specification guide offer", share: 0.46 },
          { name: "Interior designers", note: "Sample kit offer", share: 0.4 },
          { name: "Lighting consultants", note: "Retargeting only", share: 0.14 },
        ],
      },
      timeline: [
        { at: at(-26), title: "Switched offer to specification guide", detail: "Cost per inquiry fell 31% within two weeks.", byId: "t-avery" },
        { at: at(-8), title: "CRM routing confirmed with sales", byId: "t-sam" },
      ],
      creativeIds: ["cr-spec-guide"],
      experimentIds: [],
      // interpretation: written from its figures in narrate()
    },
    {
      id: "c-retarget",
      name: "Cart recovery",
      objective: "Recover abandoned carts",
      brief: "Bring back visitors who added to cart in the last 14 days.",
      channel: "meta",
      status: "live",
      ownerId: "t-theo",
      start: at(-150),
      budget: { total: 3_000, spent: 0, period: "monthly" },
      primary: { key: "roas", value: 0 },
      secondary: [{ key: "conversions", value: 0 }],
      timeline: [{ at: at(-33), title: "Window shortened from 30 to 14 days", byId: "t-theo" }],
      creativeIds: ["cr-glass-stack"],
      experimentIds: [],
    },
    {
      id: "c-winback",
      name: "Win-back flow",
      objective: "Repeat purchase",
      brief: "A three-email sequence for customers who haven’t purchased in 9 months.",
      channel: "email",
      status: "live",
      ownerId: "t-iris",
      start: at(-92),
      primary: { key: "revenue", value: 0 },
      secondary: [{ key: "conversions", value: 0 }],
      timeline: [
        { at: at(-45), title: "Email 2 rewritten around care & maintenance", byId: "t-iris" },
        { at: at(-10), title: "Send time moved to 7am local", byId: "t-iris" },
      ],
      creativeIds: [],
      experimentIds: [],
      interpretation: "Revenue per recipient is up 54% since the care-and-maintenance rewrite. We’d like to use the same idea in the post-purchase flow.",
    },
    {
      id: "c-seo",
      name: "Lighting design guides",
      objective: "Organic search demand",
      brief: "Twelve in-depth guides on lighting design questions buyers actually search for, each linked to the collection it answers.",
      channel: "seo",
      status: "live",
      ownerId: "t-iris",
      start: at(-120),
      primary: { key: "sessions", value: 0 },
      secondary: [{ key: "conversions", value: 0 }],
      timeline: [
        { at: at(-19), title: "“How high to hang a pendant” published", byId: "t-iris" },
        { at: at(-5), title: "Guide 6 of 12 published", detail: "“Layering light in open-plan rooms”", byId: "t-iris" },
      ],
      creativeIds: [],
      experimentIds: [],
      // interpretation: written from its figures in narrate()
    },
    {
      id: "c-pdp",
      name: "Product page layout",
      objective: "Conversion rate",
      brief: "Test a product page that leads with the room, not the fixture.",
      channel: "web",
      status: "optimizing",
      ownerId: "t-jules",
      start: at(-11),
      end: at(10),
      primary: { key: "conversion_rate", value: 0 },
      secondary: [{ key: "sessions", value: 0 }],
      timeline: [
        { at: at(-11), title: "Experiment launched at 50/50", byId: "t-sam" },
        { at: at(-3), title: "Mid-test check: no errors, sample on track", byId: "t-avery" },
      ],
      creativeIds: ["cr-pdp"],
      experimentIds: ["x-pdp"],
    },
    {
      id: "c-creator",
      name: "Creator test: home tours",
      objective: "Reach new audiences",
      brief: "Four creators film a room tour with one Halden piece. We measure cost per engaged view and branded search lift.",
      channel: "tiktok",
      status: "scheduled",
      ownerId: "t-noor",
      start: at(6),
      end: at(34),
      budget: { total: 12_000, spent: 0, period: "flight" },
      secondary: [],
      timeline: [
        { at: at(-14), title: "Four creators contracted", byId: "t-noor" },
        { at: at(-3), title: "Shot lists approved", byId: "u-chris" },
      ],
      creativeIds: [],
      experimentIds: ["x-creator"],
    },
    {
      id: "c-autumn",
      name: "Autumn collection launch",
      objective: "Launch revenue",
      brief: "Launch the autumn collection with a two-week burst across Meta, email and search.",
      channel: "launch",
      status: "complete",
      ownerId: "t-avery",
      start: at(-62),
      end: at(-41),
      budget: { total: AUTUMN_BUDGET, spent: 0, period: "flight" },
      primary: { key: "revenue", value: 0, target: AUTUMN_GOAL },
      secondary: [{ key: "roas", value: 0, target: 3 }],
      timeline: [
        { at: at(-62), title: "Launched", byId: "t-theo" },
        { at: at(-41), title: "Closed", byId: "t-avery" }, // titled from its figures in narrate()
      ],
      creativeIds: ["cr-corridor"],
      experimentIds: [],
      // interpretation: written from its figures in narrate()
    },
    {
      id: "c-seeding",
      name: "Designer seeding",
      objective: "Trade awareness",
      brief: "Gift sample kits to 40 designers with active projects.",
      channel: "influencer",
      status: "paused",
      ownerId: "t-noor",
      start: at(-80),
      secondary: [],
      timeline: [{ at: at(-20), title: "Paused until new sample kits arrive", detail: "Kits restock in about three weeks.", byId: "t-noor" }],
      creativeIds: [],
      experimentIds: [],
    },
  ];

  /* ---- Creative ----------------------------------------------------- */
  const creative: CreativeAsset[] = [
    {
      id: "cr-winter-hero",
      title: "Winter Light — hero",
      kind: "ad",
      format: "Meta feed · 4:5",
      status: "in_review",
      ownerId: "t-noor",
      campaignId: "c-winter",
      approvalId: "a-winter-creative",
      versions: [
        { version: "v1", at: at(-12), byId: "t-noor", note: "First pass: product-led.", preview: { plate: "product", aspect: "4/5", layout: "ad", tone: "gold", headline: "Light that stays", sub: "The Winter Light edit" } },
        { version: "v2", at: at(-7), byId: "t-noor", note: "Room-led, warmer grade.", preview: { plate: "relaunch", aspect: "4/5", layout: "ad", tone: "gold", headline: "Long evenings, well lit", sub: "The Winter Light edit" } },
        { version: "v3", at: at(-2), byId: "t-noor", note: "Headline shortened; logo moved to top-right for legibility on mobile.", preview: { plate: "relaunch", aspect: "4/5", layout: "ad", tone: "gold", headline: "Long evenings, well lit.", sub: `Winter Light · early access ${day(at(EA))}` } },
      ],
      comments: [
        { id: "cm1", authorId: "u-chris", at: at(-6), body: "Warmer grade is right. Can we try the headline shorter?" },
        { id: "cm2", authorId: "t-noor", at: at(-2), body: "Done in v3 — also moved the logo so it clears the Instagram UI." },
      ],
    },
    {
      id: "cr-winter-story",
      title: "Winter Light — story",
      kind: "ad",
      format: "Meta story · 9:16",
      status: "in_review",
      ownerId: "t-noor",
      campaignId: "c-winter",
      approvalId: "a-winter-creative",
      versions: [
        { version: "v2", at: at(-7), byId: "t-noor", note: "Vertical adaptation.", preview: { plate: "horizon", aspect: "9/16", layout: "ad", tone: "gold", headline: "Early access", sub: "Winter Light" } },
        { version: "v3", at: at(-2), byId: "t-noor", note: "Safe zones corrected.", preview: { plate: "horizon", aspect: "9/16", layout: "ad", tone: "gold", headline: "Early access opens soon", sub: "Winter Light" } },
      ],
      comments: [],
    },
    {
      id: "cr-winter-carousel",
      title: "Gift guide carousel",
      kind: "social",
      format: "Instagram carousel · 1:1 · 6 frames",
      status: "in_review",
      ownerId: "t-jules",
      campaignId: "c-winter",
      approvalId: "a-winter-creative",
      versions: [
        { version: "v3", at: at(-2), byId: "t-jules", note: "Prices removed from frames 2–5.", preview: { plate: "product", aspect: "1/1", layout: "frame", tone: "gold", headline: "Six gifts of light", sub: "01 / 06" } },
      ],
      comments: [],
    },
    {
      id: "cr-winter-concept",
      title: "Winter Light — campaign concept",
      kind: "concept",
      format: "Concept board · 12 pages",
      status: "approved",
      ownerId: "t-noor",
      campaignId: "c-winter",
      versions: [
        { version: "v1", at: at(-20), byId: "t-noor", note: "Three routes.", preview: { plate: "horizon", aspect: "16/9", layout: "doc", tone: "gold", headline: "Winter Light", sub: "Campaign concept · Route B" } },
      ],
      comments: [{ id: "cm3", authorId: "u-morgan", at: at(-18), body: "Route B. It feels like us." }],
    },
    {
      id: "cr-film",
      title: "Brand film — rough cut",
      kind: "video",
      format: "Film · 16:9 · 1:32",
      status: "in_review",
      ownerId: "t-noor",
      approvalId: "a-film",
      versions: [
        { version: "v1", at: at(-16), byId: "t-noor", note: "Assembly edit, temp music.", preview: { plate: "growth", aspect: "16/9", layout: "film", tone: "blue", headline: "Made for the dark", sub: "Rough cut v1 · 1:48" } },
        { version: "v2", at: at(-1), byId: "t-noor", note: "Cut to 1:32; new opening on the stairwell; licensed score.", preview: { plate: "horizon", aspect: "16/9", layout: "film", tone: "blue", headline: "Made for the dark", sub: "Rough cut v2 · 1:32" } },
      ],
      comments: [{ id: "cm4", authorId: "u-morgan", at: at(-14), body: "Love the stairwell. The middle section drags a little." }],
    },
    {
      id: "cr-homepage",
      title: "Homepage direction",
      kind: "web",
      format: "Desktop + mobile · Figma",
      status: "in_review",
      ownerId: "t-jules",
      approvalId: "a-homepage",
      versions: [
        { version: "v1", at: at(-13), byId: "t-jules", note: "Collection-led.", preview: { plate: "product", aspect: "16/9", layout: "page", tone: "violet", headline: "Architectural light", sub: "Shop the collection" } },
        { version: "v2", at: at(-3), byId: "t-jules", note: "Room-led hero; trade entry moved into the header.", preview: { plate: "relaunch", aspect: "16/9", layout: "page", tone: "violet", headline: "Light, placed with intent", sub: "Explore rooms · For the trade" } },
      ],
      comments: [
        { id: "cm5", authorId: "u-dana", at: at(-11), body: "The collection grid is strong but we lose the trade audience." },
        { id: "cm6", authorId: "t-jules", at: at(-3), body: "v2 gives trade its own entry in the header and a band lower on the page." },
      ],
    },
    {
      id: "cr-stairwell",
      title: "Stairwell film · 15s",
      kind: "video",
      format: "Meta reel · 9:16 · 0:15",
      status: "final",
      ownerId: "t-noor",
      campaignId: "c-meta-prospect",
      versions: [{ version: "v2", at: at(-40), byId: "t-noor", note: "Final.", preview: { plate: "horizon", aspect: "9/16", layout: "film", tone: "blue", headline: "Made for the dark", sub: "0:15" } }],
      comments: [],
    },
    {
      id: "cr-glass-stack",
      title: "Glass stack — product",
      kind: "ad",
      format: "Meta feed · 1:1",
      status: "final",
      ownerId: "t-jules",
      campaignId: "c-meta-prospect",
      versions: [{ version: "v1", at: at(-55), byId: "t-jules", note: "Final.", preview: { plate: "product", aspect: "1/1", layout: "ad", tone: "gold", headline: "The Strata pendant", sub: "Hand-layered glass" } }],
      comments: [],
    },
    {
      id: "cr-corridor",
      title: "Corridor — autumn",
      kind: "ad",
      format: "Meta feed · 4:5",
      status: "final",
      ownerId: "t-noor",
      campaignId: "c-autumn",
      versions: [{ version: "v2", at: at(-66), byId: "t-noor", note: "Final.", preview: { plate: "growth", aspect: "4/5", layout: "ad", tone: "teal", headline: "Linear, reimagined", sub: "Autumn collection" } }],
      comments: [],
    },
    {
      id: "cr-spec-guide",
      title: "Specification guide — cover & spreads",
      kind: "campaign",
      format: "PDF · 24 pages",
      status: "final",
      ownerId: "t-jules",
      campaignId: "c-trade",
      versions: [{ version: "v2", at: at(-28), byId: "t-jules", note: "Final.", preview: { plate: "operations", aspect: "3/4", layout: "doc", tone: "violet", headline: "Specification guide", sub: "For architects & designers" } }],
      comments: [],
    },
    {
      id: "cr-pdp",
      title: "Product page — room-led variant",
      kind: "web",
      format: "Desktop + mobile",
      status: "approved",
      ownerId: "t-jules",
      campaignId: "c-pdp",
      versions: [{ version: "v2", at: at(-14), byId: "t-jules", note: "Approved for test.", preview: { plate: "relaunch", aspect: "16/9", layout: "page", tone: "gold", headline: "Strata pendant", sub: "Shown in a 3.2m stairwell" } }],
      comments: [],
    },
    {
      id: "cr-lookbook",
      title: "Autumn lookbook selects",
      kind: "photography",
      format: "42 images · RAW + JPEG",
      status: "final",
      ownerId: "t-noor",
      versions: [{ version: "v1", at: at(-70), byId: "t-noor", note: "Selects, graded.", preview: { plate: "operations", aspect: "3/2", layout: "frame", tone: "violet", sub: "42 images" } }],
      comments: [],
    },
    {
      id: "cr-wordmark",
      title: "Wordmark & lockups",
      kind: "brand",
      format: "SVG · PNG · 14 files",
      status: "final",
      ownerId: "t-jules",
      versions: [{ version: "v2.1", at: at(-150), byId: "t-jules", note: "Tightened spacing.", preview: { aspect: "3/2", layout: "type", tone: "gold", headline: "Halden", sub: "Light Co." } }],
      comments: [],
    },
    {
      id: "cr-winter-copy",
      title: "Winter Light messaging",
      kind: "copy",
      format: "Messaging framework · 6 pages",
      status: "approved",
      ownerId: "t-iris",
      campaignId: "c-winter",
      versions: [{ version: "v2", at: at(-10), byId: "t-iris", note: "Tone notes added.", preview: { aspect: "3/4", layout: "doc", tone: "gold", headline: "Long evenings, well lit.", sub: "Messaging framework" } }],
      comments: [],
    },
    {
      id: "cr-restock",
      title: "Alpine pendant — restock visuals",
      kind: "photography",
      format: "Waiting on product photography",
      status: "in_production",
      ownerId: "t-noor",
      versions: [{ version: "v0", at: at(-4), byId: "t-noor", note: "Shot list ready; waiting on product photography.", preview: { plate: "operations", aspect: "4/5", layout: "frame", tone: "teal", sub: "In production" } }],
      comments: [],
    },
  ];

  /* ---- Content ------------------------------------------------------ */
  const c = (
    id: string,
    title: string,
    type: ContentItem["type"],
    stage: ContentItem["stage"],
    platform: string,
    day: number | undefined,
    ownerId: string,
    copy: ContentItem["copy"],
    preview: ContentItem["preview"],
    extra: Partial<ContentItem> = {},
  ): ContentItem => ({
    id,
    title,
    type,
    stage,
    platform,
    publishAt: day === undefined ? undefined : at(day, day < 0 ? 14 : 15, day % 2 ? 30 : 0),
    ownerId,
    copy,
    preview,
    revisions: [{ version: "v1", at: at((day ?? 0) - 8), byId: ownerId, note: "First draft." }],
    comments: [],
    ...extra,
  });

  const content: ContentItem[] = [
    c("ct-guide-6", "Layering light in open-plan rooms", "article", "published", "Journal", -5, "t-iris", { headline: "Layering light in open-plan rooms", body: "Open-plan rooms ask one ceiling to do the work of three. Start with the task — the kitchen island, the reading chair — and build outward in layers." }, { plate: "horizon", aspect: "16/9", layout: "page", tone: "blue", headline: "Layering light" }, { campaignId: "c-seo" }),
    c("ct-post-stair", "Stairwell, after dark", "social_post", "published", "Instagram", -3, "t-iris", { body: "Three floors, one pendant. The Strata, hung 3.2m in a client’s stairwell in Hudson." }, { plate: "horizon", aspect: "4/5", layout: "frame", tone: "blue" }),
    c("ct-email-journal", `${monthOf(at(-2))} journal`, "email", "published", "Email", -2, "t-iris", { headline: "Getting the evening light right", body: "This month: three rooms that get the evening right, and the guide everyone’s asking for." }, { plate: "relaunch", aspect: "3/4", layout: "email", tone: "gold", headline: `${monthOf(at(-2))} journal` }),
    c("ct-reel-craft", "How Strata is made", "reel", "scheduled", "Instagram", 1, "t-noor", { body: "Forty minutes, eleven layers of glass. Sound on." }, { plate: "product", aspect: "9/16", layout: "film", tone: "gold", headline: "How Strata is made" }),
    c("ct-post-trade", "For the trade: specification guide", "social_post", "scheduled", "LinkedIn", 2, "t-avery", { body: "Our specification guide is ready for architects and designers — photometrics, mounting details and finishes in one place." }, { plate: "operations", aspect: "1/1", layout: "frame", tone: "violet" }, { campaignId: "c-trade" }),
    c("ct-guide-7", "How to light a dining table", "article", "client_review", "Journal", 9, "t-iris", { headline: "How to light a dining table", body: "Hang the pendant 75–85cm above the table and size it to about two-thirds of the table’s width. Then add one soft source elsewhere in the room so faces aren’t lit only from above." }, { plate: "relaunch", aspect: "16/9", layout: "page", tone: "gold", headline: "Lighting a dining table" }, { campaignId: "c-seo", approvalId: "a-content-batch", revisions: [{ version: "v1", at: at(-4), byId: "t-iris", note: "First draft." }, { version: "v2", at: h(-26), byId: "t-iris", note: "Intro rewritten to answer the question first." }] }),
    c("ct-post-evening", "Evening light at home", "social_post", "client_review", "Instagram", 7, "t-iris", { body: "Three homes, three ways our customers light the hours after dark." }, { plate: "relaunch", aspect: "4/5", layout: "frame", tone: "gold" }, { approvalId: "a-content-batch" }),
    c("ct-carousel-rooms", "Five rooms, one fixture", "carousel", "client_review", "Instagram", 10, "t-jules", { body: "Same Linea pendant, five very different rooms. Swipe →" }, { plate: "growth", aspect: "1/1", layout: "frame", tone: "teal", headline: "Five rooms" }, { approvalId: "a-content-batch" }),
    c("ct-post-detail", "Detail: the brass canopy", "social_post", "client_review", "Instagram", 12, "t-iris", { body: "The part nobody looks at, and we care about most." }, { plate: "product", aspect: "4/5", layout: "frame", tone: "gold" }, { approvalId: "a-content-batch" }),
    c("ct-post-studio", "Inside the glass studio", "social_post", "client_review", "Instagram", 14, "t-iris", { body: "Every Strata passes through four pairs of hands." }, { plate: "operations", aspect: "4/5", layout: "frame", tone: "violet" }, { approvalId: "a-content-batch" }),
    c("ct-email-winter", "Winter Light — early access", "email", "design", "Email", EA, "t-iris", { headline: "You’re in early", body: "For 48 hours, the Winter Light edit is yours before anyone else’s." , cta: "Shop early access" }, { plate: "horizon", aspect: "3/4", layout: "email", tone: "gold", headline: "You’re in early" }, { campaignId: "c-winter" }),
    c("ct-landing-winter", "Winter Light landing page", "landing_copy", "drafting", "Website", EA - 2, "t-iris", { headline: "Long evenings, well lit.", body: "Six pieces for the darkest months, chosen for the rooms you use most after five." }, { plate: "relaunch", aspect: "16/9", layout: "page", tone: "gold", headline: "Winter Light" }, { campaignId: "c-winter" }),
    c("ct-reel-tour", "Home tour: the architect’s loft", "reel", "design", "Instagram", 18, "t-noor", { body: "A loft in Portland lit with three Halden pieces." }, { plate: "growth", aspect: "9/16", layout: "film", tone: "teal", headline: "The architect’s loft" }),
    c("ct-guide-8", "Choosing color temperature", "article", "internal_review", "Journal", 20, "t-iris", { headline: "Warm, neutral or cool?", body: "Color temperature decides how a room feels after dark. Here’s how to choose for each room." }, { plate: "horizon", aspect: "16/9", layout: "page", tone: "blue", headline: "Color temperature" }, { campaignId: "c-seo" }),
    c("ct-ad-trade", "Trade: sample kit offer", "ad_creative", "internal_review", "LinkedIn", 16, "t-jules", { headline: "Specify with samples in hand", body: "Request a finish sample kit for your next project.", cta: "Request a kit" }, { plate: "operations", aspect: "1/1", layout: "ad", tone: "violet", headline: "Specify with samples" }, { campaignId: "c-trade" }),
    c("ct-concept-spring", "Spring concept: open windows", "campaign_concept", "idea", "Campaign", undefined, "t-noor", { body: "Light that works with daylight rather than against it." }, { aspect: "3/2", layout: "type", tone: "teal", headline: "Open windows" }),
    c("ct-guide-9", "Lighting a home office", "article", "idea", "Journal", undefined, "t-iris", { body: "Screen glare, video calls and the late afternoon slump." }, { aspect: "16/9", layout: "type", tone: "blue", headline: "Home office" }, { campaignId: "c-seo" }),
    c("ct-post-archive", "Summer terrace series", "social_post", "archived", "Instagram", -70, "t-iris", { body: "Retired with the summer collection." }, { plate: "growth", aspect: "4/5", layout: "frame", tone: "teal" }),
    c("ct-post-approved", "Behind the finish", "social_post", "approved", "Instagram", 4, "t-iris", { body: "Six finishes, one rule: they have to look better in ten years." }, { plate: "product", aspect: "4/5", layout: "frame", tone: "gold" }),
    c("ct-email-care", "Care & maintenance", "email", "published", "Email", -9, "t-iris", { headline: "Five minutes a year", body: "How to keep glass and brass looking new." }, { plate: "operations", aspect: "3/4", layout: "email", tone: "violet", headline: "Care & maintenance" }, { campaignId: "c-winback" }),
  ];

  // The content batch is described from the pieces actually attached to it.
  const batch = (() => {
    const items = content.filter((x) => x.approvalId === "a-content-batch").sort((a, b) => (a.publishAt ?? "").localeCompare(b.publishAt ?? ""));
    const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
    const n = (k: number) => words[k] ?? String(k);
    const noun: Partial<Record<ContentItem["type"], [string, string]>> = {
      social_post: ["Instagram post", "Instagram posts"],
      carousel: ["carousel", "carousels"],
      article: ["guide", "guides"],
      email: ["email", "emails"],
      reel: ["reel", "reels"],
    };
    const kinds = [...new Set(items.map((x) => x.type))].map((t) => {
      const k = items.filter((x) => x.type === t).length;
      const [one, many] = noun[t] ?? ["piece", "pieces"];
      return `${n(k)} ${k === 1 ? one : many}`;
    });
    const list = kinds.length > 1 ? `${kinds.slice(0, -1).join(", ")} and ${kinds.at(-1)}` : (kinds[0] ?? "");
    const first = items[0]?.publishAt ?? at(7);
    const last = items.at(-1)?.publishAt ?? first;
    const month = Number(new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone: "America/New_York" }).format(new Date(first)));
    const count = n(items.length);
    return {
      count: items.length,
      quarter: `Q${Math.floor((month - 1) / 3) + 1}`,
      summary: `${count[0].toUpperCase()}${count.slice(1)} pieces publishing ${shortDay(first)} – ${shortDay(last)}: ${list}.`,
    };
  })();

  /* ---- Approvals ---------------------------------------------------- */
  const approvals: Approval[] = [
    {
      id: "a-promo-dates",
      title: "Confirm Winter Light promotion dates",
      category: "campaign",
      state: "pending",
      priority: "high",
      impact: "high",
      summary: "The dates for early access, the public launch and the final shipping cutoff for Winter Light.",
      why: "Early-access emails, paid audiences and warehouse staffing all hang off these dates. Once they are confirmed, the rest of the launch plan can move.",
      changes: ["Early access moved one day earlier so it doesn’t land on a Friday.", "Final shipping date aligned with the carrier’s published cutoff."],
      preparedById: "t-avery",
      requestedAt: h(-30),
      dueAt: at(1, 21),
      after: "We book the early-access emails, build launch audiences and share the dates with your warehouse team.",
      revision: "v2",
      subject: { kind: "campaign", id: "c-winter", label: "Winter Light — collection launch" },
      figures: [
        { label: "Early access", value: day(at(EA)), note: "Past customers & subscribers" },
        { label: "Public launch", value: day(at(EA + 4)), note: "All channels" },
        { label: "Last ship date", value: day(at(EA + 19)), note: "Standard shipping" },
      ],
      audit: [
        { at: h(-72), actorId: "t-avery", action: "requested", revision: "v1" },
        { at: h(-50), actorId: "u-dana", action: "commented", revision: "v1", note: "Early access on a Friday is tough for our support team." },
        { at: h(-30), actorId: "t-avery", action: "revised", revision: "v2", note: "Moved early access to Thursday." },
      ],
    },
    {
      id: "a-winter-creative",
      title: "Approve Winter Light creative set",
      category: "creative",
      state: "pending",
      priority: "high",
      impact: "standard",
      summary: "Three pieces for Meta: the 4:5 hero, the 9:16 story and the six-frame gift guide carousel.",
      why: "Creative needs about ten days for platform review, trafficking and early-access audiences to warm up before launch.",
      changes: ["Headline shortened to “Long evenings, well lit.”", "Logo moved top-right to clear Instagram’s interface on mobile.", "Prices removed from carousel frames 2–5."],
      preparedById: "t-noor",
      requestedAt: h(-44),
      dueAt: at(2, 21),
      after: "We export final files for Meta, traffic them into the launch campaign and schedule them against the confirmed dates.",
      revision: "v3",
      subject: { kind: "creative", id: "cr-winter-hero", label: "Winter Light — hero" },
      preview: creative[0].versions[2].preview,
      audit: [
        { at: at(-12), actorId: "t-noor", action: "requested", revision: "v1" },
        { at: at(-9), actorId: "u-chris", action: "changes_requested", revision: "v1", note: "Lead with the room, not the product." },
        { at: at(-7), actorId: "t-noor", action: "revised", revision: "v2" },
        { at: at(-6), actorId: "u-chris", action: "commented", revision: "v2", note: "Warmer grade is right. Can we try the headline shorter?" },
        { at: h(-44), actorId: "t-noor", action: "revised", revision: "v3" },
      ],
    },
    {
      id: "a-budget",
      title: "Raise non-brand search budget",
      category: "budget",
      state: "pending",
      priority: "normal",
      impact: "high",
      summary: `Increase the monthly budget for non-brand search from ${money(NB_BUDGET)} to ${money(NB_PROPOSED)} starting next week.`,
      why: "", // quotes the campaign's return on spend: written in narrate()
      changes: [],
      preparedById: "t-theo",
      requestedAt: h(-20),
      dueAt: at(3, 21),
      after: "Theo raises the budget in two steps over a week so the bidding can adjust, and reports the effect in the next weekly update.",
      revision: "v1",
      subject: { kind: "campaign", id: "c-search-nb", label: "Non-brand search: pendants & linear" },
      figures: [
        { label: "Current", value: `${money(NB_BUDGET)} / mo` },
        { label: "Proposed", value: `${money(NB_PROPOSED)} / mo`, note: `+${money(NB_PROPOSED - NB_BUDGET)}` },
        { label: "Return on spend, 30 days", value: "" }, // from the campaign's figures in narrate()
      ],
      audit: [{ at: h(-20), actorId: "t-theo", action: "requested", revision: "v1" }],
    },
    {
      id: "a-homepage",
      title: "Review homepage direction",
      category: "website",
      state: "pending",
      priority: "normal",
      impact: "standard",
      summary: "The room-led homepage direction for desktop and mobile, including the new trade entry point.",
      why: "The homepage is the last template before the build finishes. Approving the direction lets development start on it this sprint.",
      changes: ["Hero now leads with a room rather than a product grid.", "Trade program gets its own header entry and a band lower on the page."],
      preparedById: "t-jules",
      requestedAt: h(-70),
      dueAt: at(4, 21),
      after: "Sam starts building the homepage; you’ll see it on the staging site within about a week.",
      revision: "v2",
      subject: { kind: "creative", id: "cr-homepage", label: "Homepage direction" },
      preview: creative[5].versions[1].preview,
      audit: [
        { at: at(-13), actorId: "t-jules", action: "requested", revision: "v1" },
        { at: at(-11), actorId: "u-dana", action: "changes_requested", revision: "v1", note: "We lose the trade audience." },
        { at: h(-70), actorId: "t-jules", action: "revised", revision: "v2" },
      ],
    },
    {
      id: "a-content-batch",
      title: `Approve ${batch.quarter} content batch`,
      category: "content",
      state: "pending",
      priority: "normal",
      impact: "standard",
      summary: batch.summary,
      why: "Approving the batch together lets us schedule every piece in one pass and keeps publishing on its usual rhythm.",
      changes: ["Guide intro rewritten to answer the question in the first paragraph."],
      preparedById: "t-iris",
      requestedAt: h(-26),
      dueAt: at(5, 21),
      after: "Everything approved is scheduled automatically. Pieces with changes go back to Iris.",
      revision: "v1",
      subject: { kind: "content", id: "ct-guide-7", label: `${batch.quarter} content batch` },
      audit: [{ at: h(-26), actorId: "t-iris", action: "requested", revision: "v1" }],
    },
    {
      id: "a-film",
      title: "Brand film — rough cut v2",
      category: "creative",
      state: "pending",
      priority: "normal",
      impact: "standard",
      summary: "The second rough cut: shortened to 1:32 with a new opening on the stairwell and the licensed score.",
      why: "Picture lock is needed before color and sound, which take two weeks — and the film is planned for Winter Light.",
      changes: ["Cut from 1:48 to 1:32; the middle section is tighter.", "Opens on the stairwell.", "Temporary music replaced with the licensed score."],
      preparedById: "t-noor",
      requestedAt: h(-18),
      dueAt: at(6, 21),
      after: "We lock picture and move to color grading and final sound.",
      revision: "v2",
      subject: { kind: "creative", id: "cr-film", label: "Brand film — rough cut" },
      preview: creative[4].versions[1].preview,
      audit: [
        { at: at(-16), actorId: "t-noor", action: "requested", revision: "v1" },
        { at: at(-14), actorId: "u-morgan", action: "changes_requested", revision: "v1", note: "The middle section drags a little." },
        { at: h(-18), actorId: "t-noor", action: "revised", revision: "v2" },
      ],
    },
    {
      id: "a-landing-v3",
      title: "Linear systems landing page v3",
      category: "website",
      state: "approved",
      priority: "normal",
      impact: "standard",
      summary: "Landing page for non-brand linear lighting searches.",
      why: "Search traffic was landing on a generic collection page.",
      changes: ["Added installation diagrams."],
      preparedById: "t-sam",
      requestedAt: at(-18),
      dueAt: at(-15),
      after: "Published and connected to the search campaign.",
      revision: "v3",
      subject: { kind: "campaign", id: "c-search-nb", label: "Non-brand search: pendants & linear" },
      audit: [
        { at: at(-18), actorId: "t-sam", action: "requested", revision: "v3" },
        { at: at(-16), actorId: "u-dana", action: "approved", revision: "v3" },
      ],
    },
    {
      id: "a-concept",
      title: "Winter Light campaign concept",
      category: "strategy",
      state: "approved",
      priority: "normal",
      impact: "standard",
      summary: "Choose one of three concepts for the Winter Light campaign.",
      why: "Everything else in the launch builds on this.",
      changes: [],
      preparedById: "t-noor",
      requestedAt: at(-20),
      dueAt: at(-17),
      after: "Creative development starts.",
      revision: "v1",
      subject: { kind: "creative", id: "cr-winter-concept", label: "Winter Light — campaign concept" },
      audit: [
        { at: at(-20), actorId: "t-noor", action: "requested", revision: "v1" },
        { at: at(-18), actorId: "u-morgan", action: "approved", revision: "v1", note: "Route B." },
      ],
    },
    {
      id: "a-shotlists",
      title: "Creator shot lists",
      category: "content",
      state: "approved",
      priority: "normal",
      impact: "standard",
      summary: "Shot lists for the four creator home tours.",
      why: "Creators film next week.",
      changes: [],
      preparedById: "t-noor",
      requestedAt: at(-5),
      dueAt: at(-3),
      after: "Shared with creators.",
      revision: "v1",
      subject: { kind: "campaign", id: "c-creator", label: "Creator test: home tours" },
      audit: [
        { at: at(-5), actorId: "t-noor", action: "requested", revision: "v1" },
        { at: at(-3), actorId: "u-chris", action: "approved", revision: "v1" },
      ],
    },
  ];

  /* ---- Workstreams & tasks ----------------------------------------- */
  const workstreams: Workstream[] = [
    { id: "w-site", name: "Website redesign", state: "in_progress", progress: { type: "steps", done: 14, total: 18, unit: "templates" }, ownerId: "t-jules", next: { label: "Homepage direction review", at: at(4, 21) }, ref: { kind: "creative", id: "cr-homepage", label: "Homepage direction" } },
    { id: "w-paid", name: "Paid acquisition", state: "performing", progress: { type: "live", since: at(-176) }, ownerId: "t-theo", next: { label: "Budget decision · non-brand search", at: at(3, 21) }, ref: { kind: "campaign", id: "c-meta-prospect", label: "Always-on prospecting" } },
    { id: "w-seo", name: "Lighting design guides", state: "active", progress: { type: "steps", done: 6, total: 12, unit: "published" }, ownerId: "t-iris", next: { label: "Guide 7 in your review", at: at(5, 21) }, ref: { kind: "campaign", id: "c-seo", label: "Lighting design guides" } },
    { id: "w-film", name: "Brand film", state: "needs_approval", progress: { type: "stage", label: "Rough cut v2" }, ownerId: "t-noor", next: { label: "Picture lock", at: at(6, 21) }, ref: { kind: "creative", id: "cr-film", label: "Brand film — rough cut" } },
    { id: "w-winter", name: "Winter Light launch", state: "blocked", progress: { type: "stage", label: "Waiting on dates & creative" }, ownerId: "t-avery", next: { label: "Early access", at: at(EA) }, ref: { kind: "campaign", id: "c-winter", label: "Winter Light — collection launch" } },
    { id: "w-email", name: "Lifecycle email", state: "improving", progress: { type: "steps", done: 3, total: 5, unit: "flows live" }, ownerId: "t-iris", next: { label: "Post-purchase flow draft", at: at(8) } },
  ];

  const tasks: ClientTask[] = [
    { id: "k-photos", title: "Send product photography for the Alpine restock", reason: "We can’t finish the restock visuals without studio shots of the new brass finish.", dueAt: at(3, 21), ownerId: "t-noor", action: "Reply with files", ref: { kind: "creative", id: "cr-restock", label: "Alpine pendant — restock visuals" } },
    { id: "k-shopify", title: "Grant Shopify staff access for the checkout test", reason: "Sam needs collaborator access to set up the checkout trust experiment.", dueAt: at(5, 21), ownerId: "t-sam", action: "Open Integrations" },
  ];

  /* ---- Monthly reports ---------------------------------------------- */
  // Each report covers the calendar month before it was delivered; names and
  // figures come from the clock and the daily results.
  const monthWindow = (offset: number) => {
    const d = new Date(at(REPORT_DAY));
    const from = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset, 1));
    const to = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + offset + 1, 0));
    const ymd = (t: Date) => t.toISOString().slice(0, 10);
    return { name: new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" }).format(from), from: ymd(from), to: ymd(to), days: to.getUTCDate() };
  };
  const REPORT_DAY = -2;
  const latest = monthWindow(-1);
  const before = monthWindow(-2);
  const paidChannels = ["paid_social", "paid_search", "linkedin"];
  const monthly = (m: { from: string; to: string }, key: "revenue" | "cac") => windowValue(days, paidChannels, m.from, m.to, key);
  const revenueChange = (monthly(latest, "revenue") - monthly(before, "revenue")) / monthly(before, "revenue");
  const cacNow = monthly(latest, "cac");
  const cacBefore = monthly(before, "cac");
  const moved = (change: number) => (Math.abs(change) < 0.005 ? "level" : `${change > 0 ? "up" : "down"} ${percent(Math.abs(change), Math.abs(change) < 0.1 ? 1 : 0)}`);
  const reportHeadline = `revenue ${moved(revenueChange)} on ${before.name}, with acquisition cost at ${money(Math.round(cacNow))} against ${money(Math.round(cacBefore))}`;
  // The report before it was delivered the same day of the previous month.
  const PREVIOUS_REPORT_DAY = REPORT_DAY - before.days;

  /* ---- Messages ----------------------------------------------------- */
  const threads: MessageThread[] = [
    {
      id: "m-winter",
      subject: "Winter Light dates — one question on shipping",
      ref: { kind: "approval", id: "a-promo-dates", label: "Confirm Winter Light promotion dates" },
      status: "open",
      unread: 1,
      messages: [
        { id: "m1", authorId: "u-dana", at: h(-50), body: "Early access on a Friday is tough for our support team — is Thursday possible?" },
        { id: "m2", authorId: "t-avery", at: h(-30), body: "Yes — moved to Thursday in v2 of the dates. One question: does your warehouse need the last ship date before we publish it? We’ve aligned it with the carrier’s cutoff for now." },
      ],
    },
    {
      id: "m-film",
      subject: "Rough cut v2 is up",
      ref: { kind: "creative", id: "cr-film", label: "Brand film — rough cut" },
      status: "open",
      unread: 1,
      messages: [
        { id: "m3", authorId: "u-morgan", at: at(-14), body: "Love the stairwell. The middle section drags a little." },
        { id: "m4", authorId: "t-noor", at: h(-18), body: "Agreed — v2 is 16 seconds shorter and opens on the stairwell. Best watched with sound; the licensed score is in.", attachments: [{ name: "halden-film-rough-v2.mp4", size: 412_000_000, kind: "video" }] },
      ],
    },
    {
      id: "m-budget",
      subject: "Why we’re asking for more search budget",
      ref: { kind: "approval", id: "a-budget", label: "Raise non-brand search budget" },
      status: "open",
      unread: 0,
      messages: [
        { id: "m5", authorId: "t-theo", at: h(-20), body: "" /* quotes the campaign's return: narrate() */, attachments: [{ name: "search-budget-impression-share.pdf", size: 820_000, kind: "pdf" }] },
        { id: "m6", authorId: "u-morgan", at: h(-8), body: "Makes sense. Pat will want to see how it lands against the quarter — can you include that?" },
      ],
    },
    {
      id: "m-homepage",
      subject: "Homepage: trade entry",
      ref: { kind: "creative", id: "cr-homepage", label: "Homepage direction" },
      status: "open",
      unread: 0,
      messages: [
        { id: "m7", authorId: "u-dana", at: at(-11), body: "The collection grid is strong but we lose the trade audience." },
        { id: "m8", authorId: "t-jules", at: h(-70), body: "v2 gives trade its own entry in the header and a dedicated band. Prototype link is in the approval." },
      ],
    },
    {
      id: "m-report",
      subject: `${latest.name} report`,
      ref: { kind: "deliverable", id: "d-month-report", label: `${latest.name} performance report` },
      status: "resolved",
      unread: 0,
      messages: [
        { id: "m9", authorId: "t-avery", at: at(REPORT_DAY), body: `${latest.name}’s report is in Deliverables. Headline: ${reportHeadline}.` },
        { id: "m10", authorId: "u-morgan", at: at(-1), body: "Great month. Thanks all." },
      ],
    },
    {
      id: "m-restock",
      subject: "Alpine restock photography",
      ref: { kind: "creative", id: "cr-restock", label: "Alpine pendant — restock visuals" },
      status: "open",
      unread: 0,
      messages: [{ id: "m11", authorId: "t-noor", at: at(-4), body: "Could someone send studio shots of the new brushed brass finish? We need them for the restock visuals — phone photos in daylight are fine as reference." }],
    },
  ];

  /* ---- Deliverables ------------------------------------------------- */
  const d = (
    id: string,
    title: string,
    category: Deliverable["category"],
    project: string,
    ownerId: string,
    day: number,
    format: string,
    summary: string,
    preview: Deliverable["preview"],
    extra: Partial<Deliverable> = {},
  ): Deliverable => ({
    id,
    title,
    category,
    project,
    ownerId,
    status: "final",
    summary,
    format,
    preview,
    versions: [{ version: "v1", at: at(day), byId: ownerId, note: "Delivered." }],
    deliveredAt: at(day),
    commentCount: 0,
    ...extra,
  });

  const deliverables: Deliverable[] = [
    d("d-month-report", `${latest.name} performance report`, "reports", "Monthly reporting", "t-avery", REPORT_DAY, "Report · 18 pages", `${reportHeadline[0].toUpperCase()}${reportHeadline.slice(1)}. Includes the Winter Light plan.`, { aspect: "3/4", layout: "doc", tone: "blue", headline: latest.name, sub: "Performance report" }, { commentCount: 2 }),
    d("d-prev-report", `${before.name} performance report`, "reports", "Monthly reporting", "t-avery", PREVIOUS_REPORT_DAY, "Report · 16 pages", "Launch results and the first read on the trade program.", { aspect: "3/4", layout: "doc", tone: "blue", headline: before.name, sub: "Performance report" }),
    d("d-brand", "Brand guidelines", "brand", "Brand refresh", "t-jules", -150, "Guidelines · 64 pages", "Wordmark, color, type, photography and voice.", { plate: "product", aspect: "3/4", layout: "doc", tone: "gold", headline: "Halden", sub: "Brand guidelines 2.1" }, { versions: [{ version: "v2.0", at: at(-180), byId: "t-jules", note: "Delivered." }, { version: "v2.1", at: at(-150), byId: "t-jules", note: "Wordmark spacing tightened." }] }),
    d("d-strategy", "Growth strategy — second half", "strategy", "Growth system", "t-lead", -120, "Strategy · 32 pages", "Where growth comes from next: trade, search and repeat customers.", { plate: "horizon", aspect: "3/4", layout: "doc", tone: "blue", headline: "Growth strategy", sub: "Second half" }),
    d("d-research", "Customer research synthesis", "research", "Growth system", "t-avery", -168, "Research · 22 pages", "Twelve customer interviews and 1,400 survey responses: why people buy Halden, and why they don’t.", { plate: "operations", aspect: "3/4", layout: "doc", tone: "violet", headline: "What customers told us" }),
    d("d-design-system", "Website design system", "website", "Website redesign", "t-jules", -40, "Figma library · 180 components", "Components and templates behind the new site.", { plate: "relaunch", aspect: "16/9", layout: "page", tone: "violet", headline: "Design system" }, { status: "in_review" }),
    d("d-lookbook", "Autumn lookbook photography", "media", "Autumn collection", "t-noor", -70, "42 images · RAW + JPEG", "Graded selects from the autumn shoot, cleared for web, paid and print.", { plate: "operations", aspect: "3/2", layout: "frame", tone: "violet", sub: "42 images" }),
    d("d-winter-brief", "Winter Light campaign brief", "campaigns", "Winter Light", "t-avery", -16, "Brief · 9 pages", "Goal, audiences, channel plan and timeline for the Winter Light launch.", { plate: "horizon", aspect: "3/4", layout: "doc", tone: "gold", headline: "Winter Light", sub: "Campaign brief" }),
    d("d-film-script", "Brand film script & boards", "creative", "Brand film", "t-noor", -38, "Script + storyboards · 20 pages", "Approved script and storyboards for the brand film.", { plate: "growth", aspect: "16/9", layout: "doc", tone: "blue", headline: "Made for the dark" }),
    d("d-paid-playbook", "Paid media playbook", "documents", "Paid acquisition", "t-theo", -90, "Playbook · 14 pages", "How budgets, testing and creative rotation work on your accounts.", { aspect: "3/4", layout: "doc", tone: "teal", headline: "Paid media playbook" }),
    d("d-seo-strategy", "Search content strategy", "strategy", "Lighting design guides", "t-iris", -118, "Strategy · 12 pages", "The twelve guides, the searches each one answers and how they link to collections.", { plate: "growth", aspect: "3/4", layout: "doc", tone: "teal", headline: "Search content strategy" }),
    d("d-lifecycle", "Lifecycle email map", "documents", "Lifecycle email", "t-iris", -95, "Map · 1 page", "Every automated email, what triggers it and what it’s for.", { aspect: "16/9", layout: "doc", tone: "gold", headline: "Lifecycle map" }),
  ];

  /* ---- Growth ------------------------------------------------------- */
  const opportunities: Opportunity[] = [
    { id: "o-nonbrand", title: "Shift search testing toward non-brand demand", type: "search", observation: "", evidence: { label: "Brand share of search orders", value: "" }, expectedImpact: "More genuinely new customers from the same spend", confidence: "high", action: "Raise non-brand budget; hold brand at 90% impression share.", ownerId: "t-theo", status: "accepted", horizon: "now" },
    { id: "o-mobile", title: "Close the mobile conversion gap", type: "conversion", observation: `Mobile brings ${percent(DEVICES[0].sessions, 0)} of sessions but only ${percent(DEVICES[0].orders, 0)} of orders. The gap is widest on product pages with long spec tables.`, evidence: { label: "Mobile vs desktop conversion", value: "" }, expectedImpact: "Est. +6–9% orders if mobile closes a third of the gap", confidence: "medium", action: "Collapse spec tables on mobile; sticky add-to-cart.", ownerId: "t-jules", status: "in_progress", horizon: "now" },
    { id: "o-postpurchase", title: "Post-purchase care flow", type: "email", observation: "The care-and-maintenance angle lifted win-back revenue per recipient by 54%. New customers never see it.", evidence: { label: "Win-back revenue per recipient", value: "+54%" }, expectedImpact: "Earlier second purchase for new customers", confidence: "medium", action: "Three-email care sequence after delivery.", ownerId: "t-iris", status: "proposed", horizon: "next" },
    { id: "o-trade-retarget", title: "Retarget specification guide readers", type: "retargeting", observation: "About 1 in 5 people who download the specification guide return within a month, but we don’t follow up.", evidence: { label: "Guide downloads, 30 days", value: "212" }, expectedImpact: "More qualified trade inquiries at lower cost", confidence: "exploratory", action: "LinkedIn + email sequence with project case studies.", ownerId: "t-avery", status: "proposed", horizon: "next" },
    { id: "o-content-gap", title: "Outdoor lighting guides", type: "content", observation: "“Outdoor wall light height” and related searches have steady volume and weak competing pages. We don’t have an outdoor guide.", evidence: { label: "Monthly searches, cluster", value: "≈ 18k" }, expectedImpact: "Spring organic demand ahead of the outdoor range", confidence: "exploratory", action: "Add three outdoor guides to phase 2.", ownerId: "t-iris", status: "proposed", horizon: "later" },
    { id: "o-checkout", title: "Checkout reassurance", type: "cro", observation: "", evidence: { label: "Checkout completion", value: "" }, expectedImpact: "Est. +3–5% completed checkouts", confidence: "medium", action: "Test packaging and returns reassurance in checkout.", ownerId: "t-sam", status: "accepted", horizon: "next" },
  ];

  const experiments: Experiment[] = [
    { id: "x-pdp", name: "Room-led product pages", hypothesis: "Showing the fixture in a room first helps people picture scale and raises add-to-cart rate.", metric: "Add-to-cart rate", expectedImpact: "+8%", status: "running", ownerId: "t-jules", startedAt: at(-11), endsAt: at(10), campaignId: "c-pdp" },
    { id: "x-angle", name: "Craft vs. atmosphere messaging", hypothesis: "A craft message (how it’s made) can match the atmosphere films on acquisition cost and diversify creative.", metric: "Cost per new customer", expectedImpact: "Parity or better", status: "running", ownerId: "t-avery", startedAt: at(-4), endsAt: at(10), campaignId: "c-meta-prospect" },
    { id: "x-creator", name: "Creator home tours", hypothesis: "Creator room tours reach design-intent audiences more cheaply than our own video.", metric: "Cost per engaged view", expectedImpact: "−30%", status: "planned", ownerId: "t-noor", startedAt: at(6), endsAt: at(34), campaignId: "c-creator" },
    { id: "x-checkout", name: "Checkout reassurance", hypothesis: "Addressing damage and returns in checkout lifts completion.", metric: "Checkout completion", expectedImpact: "+3–5%", status: "planned", ownerId: "t-sam" },
    { id: "x-threshold", name: "Free shipping at $300", hypothesis: "Lowering free shipping from $400 to $300 raises conversion more than it costs.", metric: "Contribution margin per session", expectedImpact: "+4%", status: "concluded", ownerId: "t-avery", startedAt: at(-80), endsAt: at(-52), result: { summary: "Conversion rose 9% and margin per session rose 5% after shipping costs. Rolled out to all traffic.", outcome: "win", lift: "+5.1%" } },
    { id: "x-hero-video", name: "Homepage hero video", hypothesis: "A video hero raises engagement with collections.", metric: "Collection click-through", expectedImpact: "+10%", status: "concluded", ownerId: "t-jules", startedAt: at(-110), endsAt: at(-90), result: { summary: "No measurable difference; the video slowed mobile load by 0.8s. Kept the still hero.", outcome: "inconclusive" } },
  ];

  const insights: Insight[] = [
    { id: "i-brand", title: "Paid search looks better than it is", observation: "", reasoning: "", metric: { label: "Brand share of search orders", value: "" }, action: "Shift the next test and budget toward non-brand acquisition.", ownerId: "t-theo", status: "new", ref: { kind: "approval", id: "a-budget", label: "Raise non-brand search budget" } },
    { id: "i-mobile", title: "Mobile shoppers stall on product pages", observation: `Mobile is ${percent(DEVICES[0].sessions, 0)} of sessions but ${percent(DEVICES[0].orders, 0)} of orders.`, reasoning: "Session recordings show mobile shoppers scrolling past long specification tables before reaching the add-to-cart button.", metric: { label: "Mobile conversion rate", value: "" }, action: "Collapse specifications on mobile and test a sticky add-to-cart.", ownerId: "t-jules", status: "in_progress", ref: { kind: "opportunity", id: "o-mobile", label: "Close the mobile conversion gap" } },
    { id: "i-winback", title: "Care content brings customers back", observation: "Win-back revenue per recipient rose 54% after the care-and-maintenance rewrite.", reasoning: "Customers respond to help with what they already own more than to new products. New customers never receive this content.", metric: { label: "Win-back revenue, 30 days", value: "" }, action: "Build a post-purchase care flow.", ownerId: "t-iris", status: "new", ref: { kind: "opportunity", id: "o-postpurchase", label: "Post-purchase care flow" } },
  ];

  /* ---- Timeline & notifications ------------------------------------ */
  const activity: ActivityEvent[] = [
    { id: "e1", at: h(-18), kind: "changes", title: "Brand film rough cut v2 ready for review", detail: "Cut to 1:32 with the licensed score.", actorId: "t-noor", ref: { kind: "approval", id: "a-film", label: "Brand film — rough cut v2" } },
    { id: "e2", at: h(-20), kind: "budget", title: "Search budget increase proposed", detail: "$9,000 → $13,000 per month", actorId: "t-theo", ref: { kind: "approval", id: "a-budget", label: "Raise non-brand search budget" } },
    { id: "e3", at: h(-26), kind: "scheduled", title: `${batch.quarter} content batch sent for review`, detail: `${batch.count} pieces`, actorId: "t-iris", ref: { kind: "approval", id: "a-content-batch", label: `Approve ${batch.quarter} content batch` } },
    { id: "e4", at: h(-44), kind: "changes", title: "Winter Light creative v3", detail: "Shorter headline, cleaner mobile layout.", actorId: "t-noor", ref: { kind: "approval", id: "a-winter-creative", label: "Approve Winter Light creative set" } },
    { id: "e5", at: at(REPORT_DAY), kind: "delivered", title: `${latest.name} performance report delivered`, actorId: "t-avery", ref: { kind: "deliverable", id: "d-month-report", label: `${latest.name} performance report` } },
    { id: "e6", at: at(-3), kind: "approved", title: "Creator shot lists approved", actorId: "u-chris", ref: { kind: "campaign", id: "c-creator", label: "Creator test: home tours" } },
    { id: "e7", at: at(-3), kind: "improved", title: "Prospecting acquisition cost reviewed", actorId: "t-theo", ref: { kind: "campaign", id: "c-meta-prospect", label: "Always-on prospecting" } }, // titled from its figures in narrate()
    { id: "e8", at: at(-4), kind: "experiment", title: "Messaging test started", detail: "Craft vs. atmosphere", actorId: "t-avery", ref: { kind: "experiment", id: "x-angle", label: "Craft vs. atmosphere messaging" } },
    { id: "e9", at: at(-5), kind: "published", title: "Guide 6 of 12 published", detail: "Layering light in open-plan rooms", actorId: "t-iris", ref: { kind: "content", id: "ct-guide-6", label: "Layering light in open-plan rooms" } },
    { id: "e10", at: at(-8), kind: "connected", title: "Trade inquiries now route to your CRM", actorId: "t-sam", ref: { kind: "campaign", id: "c-trade", label: "Trade program: architects & designers" } },
    { id: "e11", at: at(-11), kind: "launched", title: "Product page experiment launched", detail: "50/50 split", actorId: "t-sam", ref: { kind: "campaign", id: "c-pdp", label: "Product page layout" } },
    { id: "e12", at: at(-12), kind: "budget", title: "Prospecting budget moved to broad", detail: "+18% to broad targeting", actorId: "t-theo", ref: { kind: "campaign", id: "c-meta-prospect", label: "Always-on prospecting" } },
    { id: "e13", at: at(-16), kind: "approved", title: "Linear systems landing page v3 approved", actorId: "u-dana", ref: { kind: "approval", id: "a-landing-v3", label: "Linear systems landing page v3" } },
  ];

  const notifications: Notification[] = [
    { id: "n1", at: h(-18), kind: "approval", title: "Your approval is needed", body: "Brand film — rough cut v2", href: "/portal/approvals?id=a-film", read: false },
    { id: "n2", at: h(-20), kind: "approval", title: "Budget decision requested", body: "Raise non-brand search budget", href: "/portal/approvals?id=a-budget", read: false },
    { id: "n3", at: h(-30), kind: "reply", title: "Avery replied", body: "Winter Light dates — one question on shipping", href: "/portal/messages?thread=m-winter", read: false },
    { id: "n4", at: at(REPORT_DAY), kind: "report", title: `${latest.name} report available`, href: "/portal/deliverables?id=d-month-report", read: true },
    { id: "n5", at: at(-11), kind: "launch", title: "Product page experiment launched", href: "/portal/campaigns/c-pdp", read: true },
  ];

  /* ---- Billing & integrations -------------------------------------- */
  const nowDate = new Date(now);
  const firstOfNext = Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth() + 1, 1, 15);
  const invoices: Billing["invoices"] = [];
  for (let i = 0; i < 7; i++) {
    const issued = Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth() - i, 1, 15);
    const lines = [{ label: "Growth System retainer", amount: 18_500 }];
    if (i === 1) lines.push({ label: "Brand film — production (50%)", amount: 12_000 });
    if (i === 5) lines.push({ label: "Autumn photography day", amount: 6_500 });
    invoices.push({
      id: `inv-${i}`,
      number: `HL-${String(1007 - i).padStart(4, "0")}`,
      issuedAt: new Date(issued).toISOString(),
      dueAt: new Date(issued + 15 * 86_400_000).toISOString(),
      amount: lines.reduce((a, l) => a + l.amount, 0),
      status: i === 0 ? "due" : "paid",
      lines,
    });
  }

  const billing: Billing = {
    engagement: {
      name: "Growth System",
      plan: "Retainer · brand, acquisition, content and web",
      startedAt: client.engagementStart,
      term: "12 months, then monthly",
      retainer: 18_500,
      nextBillingDate: new Date(firstOfNext).toISOString(),
      scope: ["Strategy & reporting", "Paid acquisition (Meta, Google, LinkedIn)", "Content & SEO", "Creative & brand", "Website redesign & CRO", "Lifecycle email"],
      leadId: "t-lead",
    },
    paymentMethod: { brand: "ACH", last4: "4410" },
    billingContact: "Pat Imrie · finance@haldenlight.example",
    invoices,
    additionalWork: [
      { id: "aw-film", title: "Brand film production", approvedAt: at(-60), amount: 24_000, status: "in_progress" },
      { id: "aw-photo", title: "Autumn photography day", approvedAt: at(-160), amount: 6_500, status: "invoiced" },
    ],
    // Filled from the live campaigns' monthly budgets on every read (monthlyMedia).
    mediaManaged: { label: "Media under management this month", spent: 0, planned: 0 },
  };

  const integrations: Integration[] = [
    { id: "ga4", name: "Google Analytics 4", category: "analytics", status: "connected", account: "haldenlight.example — GA4", lastSync: h(-1) },
    { id: "gsc", name: "Google Search Console", category: "analytics", status: "connected", account: "haldenlight.example", lastSync: h(-6) },
    { id: "shopify", name: "Shopify", category: "commerce", status: "connected", account: "halden-light.myshopify.com", lastSync: h(-1) },
    { id: "meta", name: "Meta Ads", category: "advertising", status: "connected", account: "Halden Light Co. — Ads", lastSync: h(-2) },
    { id: "google-ads", name: "Google Ads", category: "advertising", status: "connected", account: "Halden — Search", lastSync: h(-2) },
    { id: "linkedin", name: "LinkedIn Ads", category: "advertising", status: "attention", account: "Halden Trade", lastSync: h(-30), note: "Access expires in 5 days — reauthorize to keep trade reporting." },
    { id: "klaviyo", name: "Klaviyo", category: "email", status: "connected", account: "Halden Light Co.", lastSync: h(-3) },
    { id: "hubspot", name: "HubSpot", category: "crm", status: "not_connected", note: "Connect to see trade inquiries through to closed projects." },
  ];

  const onboarding: OnboardingStep[] = [
    { id: "company", label: "Company information", detail: "Legal name, address and billing contact", status: "done", owner: "client" },
    { id: "goals", label: "Primary goals", detail: "Revenue, trade inquiries, acquisition cost", status: "done", owner: "client" },
    { id: "team", label: "Your team", detail: "4 people invited", status: "done", owner: "client" },
    { id: "analytics", label: "Analytics sources", detail: "GA4, Search Console, Shopify", status: "done", owner: "studio" },
    { id: "ads", label: "Ad accounts", detail: "Meta, Google, LinkedIn", status: "done", owner: "studio" },
    { id: "website", label: "Website access", detail: "Shopify collaborator", status: "done", owner: "client" },
    { id: "billing", label: "Billing details", detail: "ACH on file", status: "done", owner: "client" },
  ];

  /* ---- Copy that quotes derived figures ----------------------------- */
  // Rewritten on every read from the same figures the pages show, so a
  // number in a sentence never disagrees with the number on the card.
  const byId = <T extends { id: string }>(list: T[], id: string) => list.find((x) => x.id === id)!;
  const ratio = (v: number) => `${v.toFixed(2)}×`;
  const narrate = ({ report, campaigns: fig }: Figures) => {
    const trend = (v: number, p: number | undefined, unit = "") => {
      if (p === undefined || p === 0) return "";
      const d = (v - p) / Math.abs(p);
      return Math.abs(d) < 0.005 ? `, level with the 30 days before` : `, ${moved(d)}${unit} on the 30 days before`;
    };

    const prospect = fig["c-meta-prospect"];
    const cac = prospect.value("cac");
    const under = cac <= PROSPECT_CAC_TARGET;
    byId(campaigns, "c-meta-prospect").interpretation = `Acquisition cost is ${money(cac)} over the last 30 days${trend(cac, prospect.previous("cac"))}, ${under ? "under" : "above"} the ${money(PROSPECT_CAC_TARGET)} target. The stairwell film is doing most of the work; we’re testing whether a craft message can match it before Winter Light spend arrives.`;
    Object.assign(byId(activity, "e7"), {
      title: `Prospecting acquisition cost ${under ? "under" : "above"} target`,
      detail: `${money(cac)} vs ${money(PROSPECT_CAC_TARGET)} target, last 30 days`,
    });

    const trade = fig["c-trade"];
    const leads = trade.value("qualified_leads");
    byId(campaigns, "c-trade").interpretation = `${leads} trade inquiries in the last 30 days${trend(leads, trade.previous("qualified_leads"))}. Sales says the quality is holding; next is measuring how many become specified projects.`;

    const seo = fig["c-seo"];
    const sessions = seo.value("sessions");
    byId(campaigns, "c-seo").interpretation = `Six guides are live and brought ${sessions.toLocaleString("en-US")} organic sessions in the last 30 days${trend(sessions, seo.previous("sessions"))}. Two already rank on page one.`;

    const autumn = fig["c-autumn"];
    const vsGoal = autumn.value("revenue") / AUTUMN_GOAL;
    const autumnCampaign = byId(campaigns, "c-autumn");
    autumnCampaign.timeline[1].title = `Closed at ${percent(vsGoal, 0)} of revenue goal`;
    autumnCampaign.interpretation = `${vsGoal >= 1 ? "Beat" : "Missed"} the revenue goal by ${percent(Math.abs(vsGoal - 1), 0)}. Early access for past customers drove 38% of launch revenue, which is why Winter Light opens with it.`;

    const nb = fig["c-search-nb"];
    const nbRoas = ratio(nb.value("roas"));
    const budget = byId(approvals, "a-budget");
    budget.why = `The campaign runs out of budget by about 2pm on most weekdays while returning ${nbRoas} on spend over the last 30 days. We’re missing profitable searches every afternoon.`;
    budget.figures![2] = { label: "Return on spend, 30 days", value: nbRoas, note: `Target ${ratio(3)}` };
    byId(byId(threads, "m-budget").messages, "m5").body = `Short version: non-brand search is capped by budget most weekdays by early afternoon, and it’s returning ${nbRoas} on spend. I’ve put the numbers in the approval. Happy to walk through it on a call.`;

    const searchOrders = report.channels.find((c) => c.id === "paid_search")?.conversions ?? 0;
    const brandShare = percent(searchOrders ? fig["c-search-brand"].value("conversions") / searchOrders : 0, 0);
    Object.assign(byId(insights, "i-brand"), {
      observation: `Paid search is generating volume, but branded searches account for ${brandShare} of its orders.`,
      reasoning: `People searching for Halden by name mostly buy anyway, so the channel’s blended return overstates what it adds. Non-brand search is capped by budget while returning ${nbRoas} on spend.`,
      metric: { label: "Brand share of search orders", value: brandShare },
    });
    Object.assign(byId(opportunities, "o-nonbrand"), {
      observation: `Branded searches account for ${brandShare} of paid search orders. They’d mostly buy anyway, so they flatter the channel’s return.`,
      evidence: { label: "Brand share of search orders", value: brandShare },
    });

    // Same precision as the Devices panel in Analytics.
    const device = (label: string) => formatMetric("conversion_rate", report.devices?.find((d) => d.label === label)?.conversionRate ?? 0);
    byId(insights, "i-mobile").metric = { label: "Mobile conversion rate", value: device("Mobile") };
    byId(opportunities, "o-mobile").evidence = { label: "Mobile vs desktop conversion", value: `${device("Mobile")} vs ${device("Desktop")}` };

    const step = (name: string) => report.journey?.find((j) => j.step === name)?.count ?? 0;
    const completion = step("Checkout started") ? step("Orders") / step("Checkout started") : 0;
    Object.assign(byId(opportunities, "o-checkout"), {
      observation: `${percent(1 - completion, 0)} of checkouts that start don’t finish; exit surveys mention shipping damage and returns.`,
      evidence: { label: "Checkout completion", value: percent(completion, 0) },
    });

    byId(insights, "i-winback").metric = { label: "Win-back revenue, 30 days", value: money(fig["c-winback"].value("revenue")) };
  };

  return {
    client,
    users,
    sessionUserId: "u-morgan",
    specs,
    days,
    paidChannels,
    campaignShares,
    targets: { roas: 3, cac: 95 },
    workstreams,
    tasks,
    campaigns,
    content,
    creative,
    approvals,
    threads,
    deliverables,
    opportunities,
    experiments,
    insights,
    activity,
    notifications,
    billing,
    integrations,
    onboarding,
    prefs: { approvals: true, launches: true, deliverables: true, replies: true, reports: true, digest: "weekly" },
    narrate,
  };
}
