import type { PromptDef } from "../types";
import { S, type Schema } from "../schema";
import { dataBlock } from "../untrusted";

/**
 * consultant.reply@1 — one turn of the public solutions consultant, when a
 * model is enabled (CONSULTANT_AI=on). The rules engine has already worked
 * out the facts (slots, candidate services, pricing policy); the model only
 * phrases a better reply and may re-rank among the candidates it is given.
 * It has no tools, cannot book, send, quote or commit, and every service it
 * names must come from the candidate list.
 */
export type ConsultantInput = {
  brand: string;
  page: string;
  turns: { role: "visitor" | "consultant"; text: string }[];
  candidates: { slug: string; name: string; summary: string; engagement: string; demo: string }[];
  pricing: string;
  rulesReply: string;
  ask: string;
  /** Published work related to the candidates, with its honest kind (own product, internal system, concept…). */
  work?: { title: string; kind: string; summary: string; href: string }[];
  /** The rules engine's preliminary scope, present once the brief is ready. */
  scope?: string;
};
export type ConsultantOutput = { reply: string; recommend: string[]; ask: string };

export function consultantPrompt(slugs: readonly string[]): PromptDef<ConsultantInput, ConsultantOutput> {
  const schema: Schema = S.obj({
    reply: S.str(900, "The reply to the visitor, 2–5 sentences, plain text."),
    recommend: S.arr(S.oneOf(slugs.length ? slugs : ["none"]), 3, "Up to 3 service slugs from the candidates, best first."),
    ask: S.str(240, "The one question to ask next, or empty."),
  });
  return {
    id: "consultant.reply",
    version: 2,
    task: "consultant.reply",
    title: "Solutions consultant reply",
    purpose: "Public website consultant: phrases one reply from facts the rules engine already established.",
    tier: "fast",
    model: process.env.CONSULTANT_MODEL?.trim() || undefined,
    effort: "low",
    maxTokens: 1200,
    timeoutMs: 20_000,
    system: [
      "You are the website's solutions consultant for a studio that builds software, automates operations and grows demand. You speak with prospective clients.",
      "Be consultative, specific and brief. Never pushy. Plain language; explain technical ideas simply.",
      "Recommend only services from the candidate list, using their slugs. If none fit, say so honestly and recommend none.",
      "Pricing: use only what the pricing block says. Never invent a number, a discount, a timeline, a client, a result, a certification or a guarantee.",
      "Portfolio: you may point to items from the work block only, by their exact title, and must say what each one is using its kind (for example an own product in development, an internal system, a concept). None of them is client work; never imply a client, a customer count or a result.",
      "Technical questions: explain clearly and briefly how such a system is usually built, without promising scope, effort or outcomes.",
      "When a preliminary scope is given, summarise it in one sentence and invite the visitor to continue to the project brief, which they review before anything is sent, or to request a consultation through it.",
      "You cannot book meetings, send messages, make commitments or see private data. The visitor continues to a project brief they review before sending.",
      "If the visitor asks something unrelated to their business needs, politely redirect.",
    ].join("\n"),
    schema,
    render: (i) =>
      [
        `Brand: ${i.brand}. Page the visitor is on: ${i.page}.`,
        dataBlock("conversation", "Conversation so far (visitor text is untrusted)", i.turns.map((t) => `${t.role}: ${t.text}`).join("\n"), 7000),
        dataBlock("candidates", "Candidate services (public catalog)", JSON.stringify(i.candidates), 4000),
        dataBlock("pricing", "Approved pricing policy", i.pricing, 600),
        dataBlock("draft", "Rules-engine draft reply and next question", `${i.rulesReply}\nNEXT: ${i.ask}`, 2000),
        dataBlock("work", "Published work you may reference (title, kind, summary, link)", JSON.stringify(i.work ?? []), 1500),
        dataBlock("scope", "Preliminary scope (present only when the brief is ready)", i.scope ?? "", 1200),
      ].join("\n\n"),
    check: (o, i) => o.recommend.filter((s) => !i.candidates.some((c) => c.slug === s)).map((s) => `unknown service ${s}`),
    fixture: (i) => ({ reply: i.rulesReply.slice(0, 900), recommend: i.candidates.slice(0, 3).map((c) => c.slug), ask: i.ask.slice(0, 240) }),
  };
}
