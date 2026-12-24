import Link from "next/link";
import { Orchestration } from "@/components/decisions/flagship/ai/Orchestration";
import { Close, Onward, Optic, Questions, Room, Scope } from "../Optic";
import o from "../optic.module.css";
import { ServiceLd, serviceLinks } from "../service";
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
 *   5. When to say no, what the work covers, the questions, the close.
 */
const SLUG = "ai-automation";

const AREAS = [
  { title: "Discovery", text: "Which tasks to automate, ranked by volume, error cost and how messy the input is. We watch the work done, take a baseline, and name the poor candidates." },
  { title: "Documents and inboxes", text: "Email, PDFs and forms read, sorted and turned into fields, then checked against your records." },
  { title: "Integrations", text: "Results land in the systems your team already works in: the CRM, the help desk, accounting, ERP and scheduling." },
  { title: "Rules and models", text: "Rules for anything predictable; a model only for the step that needs judgment, and a fallback for when it cannot answer." },
  { title: "Approval and exceptions", text: "You set how sure it must be and how much a mistake may cost. Anything past either limit waits for a person, in a queue with a named owner." },
  { title: "Evaluation and cost", text: "Every change tested on real examples. Every run logged with what it cost, and an alert when one fails." },
];

export function AiPage() {
  const { p, start, groups } = serviceLinks(SLUG);
  return (
    <>
      <ServiceLd slug={SLUG} />
      <Optic>
        <Opening lead="AI automation for inboxes, invoices and forms, handled end&nbsp;to&nbsp;end, with a person on anything costly." start={start} />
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
        <Close title="Which task eats your week?" lead="Tell us what it is and how often. We reply with whether it is worth automating." href={start} sun={38} />
      </Optic>
    </>
  );
}
