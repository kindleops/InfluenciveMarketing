import Link from "next/link";
import { CustomAiDemo } from "@/components/bench/eng/custom-ai/Demo";
import { DisciplinePage } from "@/components/optic/DisciplinePage";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { photograph } from "@/components/optic/stills";
import { CustomAi } from "./CustomAi";
import s from "./page.module.css";

/*
 * /services/custom-ai-development. It answers from the company's own shelf
 * and shows the page: the film (an answer with its sources, three setups on
 * one test set, a fine-tune kept at its best), the shelf where two people
 * get two answers, then the work: three parts that are in every build and
 * three that depend on what it is for.
 */
type Part = { title: string; text: string; items: string };
const GROUPS: { name: string; parts: Part[] }[] = [
  {
    name: "In every build",
    parts: [
      { title: "Retrieval (RAG)", text: "Answers drawn from your documents, with the passages used kept beside each one.", items: "Indexing, chunking, citations, freshness" },
      { title: "Permissions", text: "The assistant reads only what the person asking may read.", items: "Access rules, audit log, data masking" },
      { title: "Evaluation and models", text: "Setups compared on your own questions: quality, speed and cost.", items: "Test sets, model choice, fine-tuning, your own cloud" },
    ],
  },
  {
    name: "When yours needs it",
    parts: [
      { title: "Assistants and chat", text: "For staff or customers, with a clear refusal when the sources don’t say.", items: "Internal help, customer support, hand-off to a person" },
      { title: "Extraction", text: "Documents and messages turned into fields and categories you can check.", items: "Structured output, classification, validation" },
      { title: "AI in your product", text: "Features inside the software you already ship, behind your own design.", items: "Search, drafting, summaries, streaming UI" },
    ],
  },
];

export function CustomAiPage() {
  const photo = photograph("custom-ai-binders");
  return (
    <DisciplinePage
      slug="custom-ai-development"
      h1="Models built on your data and tested before launch"
      lead="Assistants and search that answer from your own documents, respect who may read what, and are scored on your own questions before anyone depends on them."
      aside={{ label: "Try the access rules", href: "#access" }}
      still={photo && { ...photo, measure: 10 }}
      watch={{ title: "An answer, and the page it came from", lead: "A technician asks in plain words. The reply cites the manual, and the same questions are scored before every release." }}
      demo={<CustomAiDemo />}
      close={{ title: "What do people keep asking?", lead: "Tell us where the answers live. We reply with how we would ground and test it." }}
    >
      <CustomAi />
      <Room ground="porcelain" id="scope" aria-labelledby="scope-title">
        <div className={o.wrap}>
          <div className={s.head}>
            <h2 id="scope-title" className={o.headline}>
              What a build is made of
            </h2>
            <p className={o.lede}>Retrieval and prompting first. Fine-tuning only where a test set shows it earns its cost.</p>
          </div>
          {GROUPS.map((g) => (
            <div key={g.name} className={s.group}>
              <h3 className={o.sub}>{g.name}</h3>
              <ul role="list">
                {g.parts.map((p) => (
                  <li key={p.title}>
                    <h4 className={o.title}>{p.title}</h4>
                    <div>
                      <p className={s.text}>{p.text}</p>
                      <p className={o.small}>{p.items}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className={`${s.group} ${s.not}`}>
            <h3 className={o.sub}>Not the right fit if you want</h3>
            <ul role="list">
              <li>A model that is right every time with no review.</li>
              <li>Source documents that are missing, contradictory or badly out of date.</li>
              <li>
                An agent that takes actions in your systems. That is{" "}
                <Link href="/services/ai-agent-development" className={o.link}>
                  agent development
                </Link>
                .
              </li>
            </ul>
          </div>
        </div>
      </Room>
    </DisciplinePage>
  );
}
