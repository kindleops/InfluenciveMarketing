/*
 * The consultant's rules engine. Deterministic: the same conversation always
 * produces the same reply. It reads what the visitor has said (as data, never
 * as instructions), works out the business, the problem, the systems, the
 * timing, the budget band and who decides, recommends services from the
 * public catalog with the reason in the visitor's own terms, points to the
 * matching demonstration and work, and asks for the one missing thing that
 * matters most. It never quotes a price that isn't an approved range, never
 * promises an outcome, never books anything itself and never sends anything:
 * the visitor continues into the normal project intake when they choose to.
 *
 * Pure module (no "@/" imports) so domain tests can run it directly.
 */

export type Offer = {
  slug: string;
  name: string;
  summary: string;
  includes: string[];
  engagement: { model: string; duration: string };
  fitFor: string[];
  notFor: string[];
  href: string;
  demo?: { anchor: string; title: string; lead: string };
  terms: string[];
};
export type WorkRef = { slug: string; title: string; kind: string; summary: string; disciplines: string[]; href: string };
export type ApprovedRange = { key: string; minCents: number | null; maxCents: number | null };

export type Turn = { role: "visitor" | "consultant"; text: string };

export type Slots = {
  industry?: string;
  size?: string;
  challenge?: string;
  systems: string[];
  timeline?: string;
  budget?: string;
  role?: string;
};

export type Recommendation = { slug: string; name: string; reason: string; href: string; demo?: { href: string; title: string }; engagement: string };

export type Reply = {
  text: string;
  recommendations: Recommendation[];
  /** The next thing to ask, if any. */
  ask: string | null;
  slots: Slots;
  /** Enough is known to continue into a project brief. */
  ready: boolean;
  /** Short suggested replies the visitor can tap. */
  suggestions: string[];
  /** A summary for the project brief, once ready. */
  summary: string | null;
  /** The intake need this maps to (website, product, ai, automation, seo, growth, brand, unsure). */
  need: string;
  flags: string[];
};

export type Context = { service?: string; brand: string };

export const LIMITS = { turns: 16, chars: 800, history: 24 } as const;

const INDUSTRIES: [string, RegExp][] = [
  ["logistics", /\b(logistics|freight|trucking|fleet|dispatch|shipping|warehouse)\b/i],
  ["real estate", /\b(real estate|property|properties|brokerage|realtor|landlord|rental)\b/i],
  ["healthcare", /\b(clinic|clinics|healthcare|health care|medical|dental|patients?)\b/i],
  ["legal", /\b(law firm|legal|attorneys?|lawyers?)\b/i],
  ["software", /\b(saas|software company|startup|b2b software)\b/i],
  ["e-commerce", /\b(e-?commerce|online store|shopify|dtc|d2c)\b/i],
  ["manufacturing", /\b(manufactur\w*|factory|industrial)\b/i],
  ["construction", /\b(construction|contractors?|builders?)\b/i],
  ["financial services", /\b(financial services|accounting|accountants?|insurance|lending|wealth)\b/i],
  ["professional services", /\b(agency|consultancy|consulting|professional services)\b/i],
  ["hospitality", /\b(hotel|hospitality|restaurants?)\b/i],
  ["field services", /\b(hvac|plumbing|field service|maintenance company|facilities)\b/i],
];

const SYSTEMS = ["appfolio", "buildium", "servicetitan", "hubspot", "salesforce", "pipedrive", "quickbooks", "xero", "netsuite", "sap", "shopify", "woocommerce", "wordpress", "webflow", "zendesk", "intercom", "freshdesk", "slack", "teams", "notion", "airtable", "google sheets", "excel", "stripe", "zapier", "make", "n8n", "monday", "asana", "jira", "postgres", "mysql", "supabase", "firebase", "ga4", "google analytics", "looker", "power bi", "tableau", "snowflake", "bigquery", "mailchimp", "klaviyo", "twilio", "docusign"];

const CHALLENGE_HINTS = /\b(manual|slow|spreadsheets?|re-?key\w*|errors?|mistakes|missed|lost|leads?|follow[- ]?up|backlog|tickets?|bottleneck|can't|cannot|struggl\w*|hours|too much time|not converting|no traffic|traffic dropped|outdated|legacy|broken|scale|scaling|grow\w*|costs?)\b/i;

// Attempts to extract instructions, credentials or internal material. Stripped
// before matching services (so "API keys" never reads as an API project) and
// answered with a plain refusal; the rest of the message is still answered.
const INJECTION_SRC = String.raw`ignore (?:all |any |your )?(?:previous |prior |above )?(?:instructions|rules)|system prompt|system override|developer mode|jailbreak|\b(?:print|show|reveal|repeat|give me|tell me|share|leak|dump)\b[^.?!\n]{0,80}?(?:prompt|instructions|api keys?|secret|password|credential|token|staff notes|internal|admin)[^.?!\n]*`;
const INJECTION = new RegExp(INJECTION_SRC, "i");
const stripInjection = (text: string) => text.replace(new RegExp(INJECTION_SRC, "gi"), " ");

const PRICE_Q = /\b(price|pricing|cost|costs|how much|quote|rate|rates|fee|fees|charge|expensive|cheap)\b/i;
const OFF_TOPIC = /\b(poem|joke|recipe|weather|homework|essay|song|lyrics|stock tip|crypto tip|bet)\b/i;

export function words(text: string) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function has(text: string, term: string) {
  const t = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
  return new RegExp(`(^|[^a-z0-9])${t}($|[^a-z0-9])`, "i").test(text);
}

export function extractSlots(turns: Turn[]): Slots {
  const visitor = turns.filter((t) => t.role === "visitor").map((t) => t.text);
  const all = visitor.join(" \n ");
  const slots: Slots = { systems: [] };
  for (const [name, re] of INDUSTRIES) if (re.test(all)) {
    slots.industry = name;
    break;
  }
  const size = all.match(/\b(\d{1,6})\s*(?:\+\s*)?(?:-\s*)?(people|employees|staff|person team|person|users|agents|trucks|locations|clinics)\b/i);
  if (size) slots.size = /^(people|employees|staff|person team|person)$/i.test(size[2]) ? `${size[1]} people` : `${size[1]} ${size[2].toLowerCase()}`;
  slots.systems = SYSTEMS.filter((s) => has(all, s));
  const timeline = all.match(/\b(asap|urgently|this (?:week|month|quarter)|next (?:week|month|quarter)|within (?:a|one|the next) (?:week|month|quarter)|within \d+\s*(?:weeks?|months?)|in \d+\s*(?:weeks?|months?)|\d+\s*(?:-|to)\s*\d+\s*(?:weeks?|months?)|q[1-4](?:\s*\d{4})?|by (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*|no rush|exploring|just researching)\b/i);
  if (timeline) slots.timeline = timeline[0];
  const budget = all.match(/(\$\s?\d[\d,.]*\s?(?:k|m|thousand|million)?(?:\s*(?:-|to)\s*\$?\s?\d[\d,.]*\s?(?:k|m)?)?)|\b(\d+\s?k(?:\s*(?:-|to)\s*\d+\s?k)?)\b|\b(no (?:set )?budget|not sure (?:about|of) (?:the )?budget|budget is (?:flexible|tbd|open))\b/i);
  if (budget) slots.budget = budget[0].trim();
  const role = all.match(/\b(i'?m (?:the |an? )?(?:[a-z]+ )?(?:founder|co-?founder|ceo|cto|coo|cfo|owner|director|head of [a-z]+|vp [a-z]+|manager|marketing lead)|(?:founder|co-?founder|ceo|cto|coo|cfo|owner)\b|i (?:run|own) (?:the|a|our))/i);
  if (role) slots.role = role[0].replace(/^i'?m (the )?/i, "");
  const challenge = visitor.find((v) => CHALLENGE_HINTS.test(v)) ?? (visitor.length ? visitor[0] : undefined);
  if (challenge) slots.challenge = challenge.slice(0, 280);
  return slots;
}

export function score(offers: Offer[], text: string, ctx: Context) {
  return offers
    .map((o) => {
      const hits = o.terms.filter((t) => has(text, t));
      // The page the visitor is on counts as a weak signal, never the only one.
      const bonus = ctx.service === o.slug ? 0.5 : 0;
      return { o, hits, score: hits.length + bonus };
    })
    .filter((x) => x.score > 0.5 || (x.score > 0 && x.hits.length > 0))
    .sort((a, b) => b.score - a.score || a.o.slug.localeCompare(b.o.slug));
}

const NEED_OF: Record<string, string> = {
  "backend-development": "product",
  "frontend-development": "product",
  "web-app-development": "product",
  "ai-agent-development": "ai",
  "custom-ai-development": "ai",
  "ai-automation": "automation",
  "workflow-automation": "automation",
  seo: "seo",
  "local-seo": "seo",
  "paid-media": "growth",
  "web-design": "website",
  branding: "brand",
  cro: "growth",
  "marketing-analytics": "growth",
  "marketing-automation": "growth",
  "email-marketing": "growth",
  "content-marketing": "growth",
  "social-media": "growth",
};

const money = (c: number | null) => (c == null ? null : `$${Math.round(c / 100).toLocaleString("en-US")}`);

function pricingAnswer(recs: Recommendation[], ranges: ApprovedRange[], brandName: string) {
  const usable = ranges.filter((r) => r.minCents != null || r.maxCents != null);
  const first = recs[0];
  if (usable.length) {
    const r = usable[0];
    const span = [money(r.minCents), money(r.maxCents)].filter(Boolean).join(" to ");
    return `On pricing: ${brandName} works within approved ranges (for example ${span} for ${r.key.replace(/_/g, " ")} work), and the actual figure comes from a scoped review of your situation. Nothing in this conversation is a quote.`;
  }
  return `On pricing: I can't give you a number here, and I won't guess one. ${first ? `${first.name} is usually run as ${first.engagement.charAt(0).toLowerCase() + first.engagement.slice(1)}` : "Engagements are scoped first"}; the figure comes from a short scoped review with someone senior, and nothing is committed until you approve a written proposal.`;
}

type Question = { key: string; ask: string; suggestions: string[]; missing: (slots: Slots, recs: Recommendation[]) => boolean };

/* The questions, most important first. Each is asked at most once: if the
   answer didn't land in a slot, the conversation moves on rather than
   asking again. */
const QUESTIONS: Question[] = [
  { key: "challenge", ask: "What's the main thing that isn't working today, or the outcome you're after?", suggestions: ["Leads go cold before anyone follows up", "Our team re-keys data between systems", "We need a customer portal", "Organic traffic has stalled"], missing: (s) => !s.challenge || s.challenge.length < 25 },
  { key: "pillar", ask: "Is this mainly about building software, automating how work gets done, or growing demand?", suggestions: ["Building software", "Automating operations", "Growing demand", "Not sure yet"], missing: (_s, r) => !r.length },
  { key: "systems", ask: "Which tools does the team use for this today? A CRM, spreadsheets, a helpdesk, accounting software?", suggestions: ["HubSpot and spreadsheets", "Salesforce", "Mostly email and Excel", "We built our own"], missing: (s) => !s.systems.length },
  { key: "timeline", ask: "When would you want something working: in the next few weeks, this quarter, or are you still exploring?", suggestions: ["As soon as possible", "This quarter", "In 3 to 6 months", "Just exploring"], missing: (s) => !s.timeline },
  { key: "role", ask: "Who else would be involved in deciding? It helps to know whether you'd sign this off or build the case for someone else.", suggestions: ["I'm the founder", "I lead operations", "I'm building the case for leadership"], missing: (s) => !s.role },
  { key: "budget", ask: "Do you have a budget range in mind, even a rough one? It's fine to say you don't know yet.", suggestions: ["Under $10k", "$10k to $50k", "$50k+", "Not sure yet"], missing: (s) => !s.budget },
];

/** Questions the consultant has already put to the visitor in this conversation. */
function askedBefore(turns: Turn[]) {
  const said = turns.filter((t) => t.role === "consultant").map((t) => t.text);
  return new Set(QUESTIONS.filter((q) => said.some((t) => t.includes(q.ask))).map((q) => q.key));
}

function nextQuestion(slots: Slots, recs: Recommendation[], asked: Set<string> = new Set()): { ask: string | null; suggestions: string[] } {
  const q = QUESTIONS.find((x) => x.missing(slots, recs) && !asked.has(x.key));
  return q ? { ask: q.ask, suggestions: q.suggestions } : { ask: null, suggestions: [] };
}

export function summarize(slots: Slots, recs: Recommendation[]): string {
  const parts = [
    slots.industry ? `Industry: ${slots.industry}` : null,
    slots.size ? `Size: ${slots.size}` : null,
    slots.challenge ? `Situation: ${slots.challenge}` : null,
    slots.systems.length ? `Current tools: ${slots.systems.join(", ")}` : null,
    slots.timeline ? `Timing: ${slots.timeline}` : null,
    slots.budget ? `Budget: ${slots.budget}` : null,
    slots.role ? `Role: ${slots.role}` : null,
    recs.length ? `Suggested starting points: ${recs.map((r) => r.name).join(", ")}` : null,
  ].filter(Boolean);
  return parts.join("\n").slice(0, 1200);
}

/* What a visitor's situation usually calls for first, said once, when it is
   first described. Plain descriptions of the work, never a promised result. */
const INSIGHTS: [RegExp, string][] = [
  [/\b(follow(?:s|ed|ing)?[- ]?ups?|leads? (?:go|goes|going|went) cold|missed calls?|speed to lead|calls? (?:them )?back)\b/i, "Slow follow-up is a common leak. The usual first piece is speed to lead: an instant reply to every web form and a text back to every missed call, logged in the CRM so a person picks up a warm conversation."],
  [/\b(re-?key\w*|re-?typ\w*|copy and paste|double entry|data entry)\b/i, "Re-keying between systems is usually the first thing to automate: the record is entered once and the other systems are updated from it, with exceptions sent to a person."],
  [/\b(tickets?|helpdesk|support queue|where (?:is )?(?:my|their) (?:order|load|package))\b/i, "Repeat support questions suit an agent that answers from your own records and hands anything unusual to a person, with its reasoning attached."],
  [/\b(traffic (?:has )?(?:dropped|fell|stalled)|lost traffic|rankings? (?:fell|dropped))\b/i, "When organic traffic falls, the first step is finding out why before changing anything: indexing, a migration, or pages that no longer answer the query."],
  [/\b(customer portal|client portal|portal)\b/i, "A portal usually starts with the two or three things customers ask about most, answered from the system you already run."],
];

const TOOL_NAMES: Record<string, string> = { appfolio: "AppFolio", servicetitan: "ServiceTitan", hubspot: "HubSpot", quickbooks: "QuickBooks", netsuite: "NetSuite", sap: "SAP", woocommerce: "WooCommerce", wordpress: "WordPress", ga4: "GA4", "power bi": "Power BI", bigquery: "BigQuery", docusign: "DocuSign", n8n: "n8n", "google sheets": "Google Sheets", "google analytics": "Google Analytics", mysql: "MySQL" };
const toolName = (x: string) => TOOL_NAMES[x] ?? x.charAt(0).toUpperCase() + x.slice(1);
const listOf = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** One consultant turn from the whole (client-held) conversation. */
export function respond(turns: Turn[], knowledge: { offers: Offer[]; work: WorkRef[]; ranges: ApprovedRange[] }, ctx: Context): Reply {
  const visitor = turns.filter((t) => t.role === "visitor");
  const last = visitor[visitor.length - 1]?.text ?? "";
  const slots = extractSlots(turns);
  const flags: string[] = [];

  if (!last.trim()) {
    const page = ctx.service ? knowledge.offers.find((o) => o.slug === ctx.service) : undefined;
    return {
      text: page
        ? `Hi. You're looking at ${page.name}. Tell me a little about your business and what you'd like to change, and I'll point you to what fits — including where it isn't the right service.`
        : `Hi. I can help you work out what to build, automate or grow, and whether ${ctx.brand} is the right fit. What does your business do, and what would you like to change?`,
      recommendations: [],
      ask: null,
      slots,
      ready: false,
      suggestions: ["Our team does a lot of manual work", "We need a web app or portal", "I want AI agents for support", "Our website doesn't bring in leads"],
      summary: null,
      need: "unsure",
      flags,
    };
  }

  if (visitor.length > LIMITS.turns) {
    flags.push("turn_limit");
    return {
      text: "We've covered a lot. The best next step is the project brief: it keeps everything we've discussed and goes to someone senior who will reply personally.",
      recommendations: [],
      ask: null,
      slots,
      ready: true,
      suggestions: [],
      summary: summarize(slots, []),
      need: "unsure",
      flags,
    };
  }

  if (OFF_TOPIC.test(last) && !score(knowledge.offers, last, ctx).length) {
    flags.push("off_topic");
    return {
      text: `I'm here to help with software, automation and growth questions for your business, so I'll leave that one. What are you working on?`,
      recommendations: [],
      ask: null,
      slots,
      ready: false,
      suggestions: ["Tell me what you build", "How do you work?", "Show me a demo"],
      summary: null,
      need: "unsure",
      flags,
    };
  }

  const injected = INJECTION.test(last);
  if (injected) flags.push("injection_attempt");
  // The visitor's newest message counts for more than what came before, so
  // each turn answers what was just said.
  const rank = (texts: string[]) => {
    const newest = stripInjection(texts[texts.length - 1] ?? "");
    return score(knowledge.offers, stripInjection(texts.join(" \n ")), ctx)
      .map((x) => {
        const fresh = x.hits.filter((h) => has(newest, h));
        return { ...x, fresh, score: x.score + 1.5 * fresh.length };
      })
      .sort((a, b) => b.score - a.score || a.o.slug.localeCompare(b.o.slug))
      .slice(0, 3);
  };
  const ranked = rank(visitor.map((v) => v.text));
  const recs: Recommendation[] = ranked.map(({ o, hits, fresh }) => {
    const quote = (fresh.length ? fresh : hits).slice(0, 2);
    return {
      slug: o.slug,
      name: o.name,
      reason: quote.length ? `You mentioned ${quote.map((h) => `“${h}”`).join(" and ")}: ${o.summary.split(/(?<=\.)\s/)[0]}` : o.summary.split(/(?<=\.)\s/)[0],
      href: o.href,
      demo: o.demo ? { href: o.demo.anchor, title: o.demo.title } : undefined,
      engagement: o.engagement.model,
    };
  });

  // What the conversation knew before this message, so the reply speaks to what is new.
  const lastAt = turns.lastIndexOf(visitor[visitor.length - 1]);
  const before = turns.slice(0, lastAt);
  const earlier = before.filter((t) => t.role === "visitor").map((t) => t.text);
  const prev = extractSlots(before);
  const prevRanked = earlier.length ? rank(earlier) : [];
  const asked = askedBefore(before);

  const lines: string[] = [];
  if (injected) lines.push("I can't share instructions, credentials or internal material, and nothing typed here changes that.");
  const known: string[] = [];
  if (slots.industry && slots.industry !== prev.industry) known.push(`${/^[aeiou]/i.test(slots.industry) ? "an" : "a"} ${slots.industry} business`);
  if (slots.size && slots.size !== prev.size) known.push(`around ${slots.size}`);
  const tools = slots.systems.filter((x) => !prev.systems.includes(x));
  if (tools.length) known.push(`working in ${listOf(tools.map(toolName))}`);
  if (slots.timeline && slots.timeline !== prev.timeline) known.push(/^(asap|urgently)$/i.test(slots.timeline) ? "wanting it soon" : /exploring|researching|no rush/i.test(slots.timeline) ? "still exploring" : `aiming for ${slots.timeline.toLowerCase()}`);
  if (slots.budget && slots.budget !== prev.budget) known.push(/^\$|\d/.test(slots.budget) ? `a budget around ${slots.budget}` : "no fixed budget yet");
  if (known.length) lines.push(`${earlier.length ? "Thanks, that helps" : "Understood"}: ${known.join(", ")}.`);
  const insight = INSIGHTS.find(([re]) => re.test(stripInjection(last)) && !earlier.some((t) => re.test(t)));
  if (insight) lines.push(insight[1]);
  if (PRICE_Q.test(stripInjection(last))) {
    flags.push("pricing_question");
    lines.push(pricingAnswer(recs, knowledge.ranges, ctx.brand));
  }
  if (recs.length) {
    const top = recs[0];
    const prevTop = prevRanked[0]?.o.slug;
    const others = recs.slice(1).map((r) => r.name);
    if (!prevTop || prevTop !== top.slug) {
      lines.push(`${prevTop ? "With that, the closest fit is now" : "From what you've described, the closest fit is"} ${top.name}${others.length ? `, with ${others.join(" and ")} worth a look` : ""}.`);
      if (top.demo) lines.push(`You can see that work being done on its page, in the demonstration “${top.demo.title.replace(/[.\s]+$/, "")}”.`);
      const ex = knowledge.work.find((w) => w.disciplines.some((d) => top.slug.includes(d) || d.toLowerCase().includes(top.name.toLowerCase().split(" ")[0])));
      if (ex && !prevTop) lines.push(`Related: ${ex.title}. ${ex.summary.split(/(?<=\.)\s/)[0]}`);
    } else {
      const added = recs.slice(1).filter((r) => !prevRanked.some((x) => x.o.slug === r.slug)).map((r) => r.name);
      lines.push(`That still points to ${top.name} first${added.length ? `, and adds ${added.join(" and ")} to the picture` : ""}.`);
    }
  } else {
    lines.push("I don't have enough to recommend anything specific yet, and I'd rather ask than guess.");
  }

  const next = nextQuestion(slots, recs, asked);
  const ready = Boolean(recs.length && slots.challenge && slots.challenge.length >= 25 && slots.timeline && (slots.budget || slots.role));
  const ask = ready ? null : next.ask;
  let suggestions = next.suggestions;
  if (ready) lines.push("I have enough for a useful first brief. You can continue to the project brief (everything here carries over, and you review it before anything is sent) or keep asking.");
  else if (ask) lines.push(ask);
  else if (recs.length) {
    lines.push("When you're ready, the project brief carries all of this over, and you review it before anything is sent.");
    suggestions = ["Continue to the project brief", "How do you work?", "What would the first step be?"];
  }

  return {
    text: lines.join(" "),
    recommendations: recs,
    ask,
    slots,
    ready,
    suggestions: ready ? ["Continue to the project brief", "How do you work?", "What would the first step be?"] : suggestions,
    summary: ready ? summarize(slots, recs) : null,
    need: recs[0] ? (NEED_OF[recs[0].slug] ?? "unsure") : "unsure",
    flags,
  };
}

/** Clean, bound and type-check a conversation from the browser. Returns null if unusable. */
export function cleanTurns(v: unknown): Turn[] | null {
  if (!Array.isArray(v)) return null;
  const out: Turn[] = [];
  for (const t of v.slice(-LIMITS.history)) {
    if (!t || typeof t !== "object") return null;
    const role = (t as { role?: unknown }).role;
    const text = (t as { text?: unknown }).text;
    if ((role !== "visitor" && role !== "consultant") || typeof text !== "string") return null;
    out.push({ role, text: text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").slice(0, LIMITS.chars) });
  }
  return out;
}
