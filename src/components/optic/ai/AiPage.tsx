import Link from "next/link";
import { Orchestration } from "@/components/decisions/flagship/ai/Orchestration";
import { Close, Crumbs, Onward, Optic, Questions, Room, Scope } from "../Optic";
import o from "../optic.module.css";
import { ServiceLd, serviceLinks, serviceTrail } from "../service";
import { Opening } from "./Opening";
import s from "./page.module.css";
import { Worth } from "./Worth";

/*
 * /services/ai-automation.
 *
 *   1. An invoice on a desk at night, under a piece of glass the visitor can move.
 *   2. The film, on the same desk: the invoice is read, checked against its
 *      order and receiving slip, and stopped where a person should decide.
 *   3. The instrument (decisions/flagship/ai): the same business's whole day,
 *      and how much of it may be settled without asking.
 *   4. The sum that says whether a task is worth automating.
 *   5. When to say no, what the work covers, the questions.
 *   6. The close: the same invoice, approved, at the end of the day.
 */
const SLUG = "ai-automation";

const AREAS = [
  { title: "Discovery", text: "Which tasks to automate, ranked by volume, error cost and how messy the input is. We watch the work done, take a baseline, and name the poor candidates." },
  { title: "Documents and inboxes", text: "Email, PDFs and forms classified, their fields extracted and checked against your records." },
  { title: "Integrations", text: "Results land in the systems your team already works in: the CRM, the help desk, accounting, ERP and scheduling." },
  { title: "Rules and models", text: "Rules for anything predictable; a model only for the step that needs judgment, and a fallback for when it cannot answer." },
  { title: "Approval and exceptions", text: "You set how sure it must be and how much a mistake may cost. Anything past either limit waits for a person, in a queue with a named owner." },
  { title: "Evaluation and cost", text: "Every change tested on real examples. Every run logged with what it cost, and an alert when one fails." },
];

/** The invoice of the opening, approved, and the glass at rest on it. The sky behind them belongs to the close. */
function Rest() {
  return (
    <picture className={s.rest}>
      <source media="(max-width: 43.6875em)" type="image/avif" srcSet="/optic/ai/rest-tall.avif" />
      <source media="(max-width: 43.6875em)" type="image/webp" srcSet="/optic/ai/rest-tall.webp" />
      <source type="image/avif" srcSet="/optic/ai/rest-wide.avif" />
      <img
        src="/optic/ai/rest-wide.webp"
        alt="The invoice on the same desk at dusk. The $300.00 for freight is circled and checked in pen, and the glass rests on the page"
        width={1920}
        height={875}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}

export function AiPage() {
  const { p, start, groups } = serviceLinks(SLUG);
  return (
    <>
      <ServiceLd slug={SLUG} />
      <Optic>
        <Opening lead="AI automation for inboxes, invoices and forms, handled end&nbsp;to&nbsp;end, with a person on anything past your limits." start={start}>
          <Crumbs trail={serviceTrail(SLUG)} />
        </Opening>
        <Orchestration industry="service" />
        <Room ground="porcelain" id="worth-it" tight aria-labelledby="worth-title">
          <Worth />
        </Room>
        <Room id="scope" tight aria-labelledby="scope-title">
          <Scope title="What AI automation covers" areas={AREAS}>
            <div className={s.no}>
              <h3 className={o.title}>Not the right fit if you want</h3>
              <ul role="list">
                <li>A model acting on customers or money with no checkpoint.</li>
                <li>A process that changes every month, or that nobody can describe yet.</li>
                <li>
                  A website chatbot as an AI strategy. If it is the chat you need, see{" "}
                  <Link className={o.link} href="/services/custom-ai-development">
                    custom AI
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </Scope>
        </Room>
        <Room ground="porcelain" id="faq" tight aria-labelledby="faq-title">
          <Questions faqs={p.faqs} />
        </Room>
        <Room ground="porcelain" id="more" tight aria-labelledby="more-title" style={{ paddingTop: 0 }}>
          <Onward groups={groups} />
        </Room>
        <Close className={s.end} title="Start with the task that eats your week" lead="Tell us what it is and how often. We reply with whether it is worth automating." href={start} sun={64} object={<Rest />} />
      </Optic>
    </>
  );
}
