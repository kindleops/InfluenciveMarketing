import type { Metadata } from "next";
import Link from "next/link";
import { Close, Crumbs, Optic, Room, Scope } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import t from "@/components/optic/tools/tools.module.css";
import { ConsultantChat } from "@/components/consultant/ConsultantChat";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd } from "@/seo/jsonld";
import { pageMetadata } from "@/seo/site";

const title = "Solutions Consultant: Find What to Build, Automate or Grow";
const description =
  "Describe your business and what you want to change. The consultant suggests services, shows you working demonstrations and drafts a brief you review.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/intelligence" });

const LIMITS = [
  { title: "What it recommends", text: "It recommends services from our published catalog only, with the reason in your own words, and says so when nothing fits." },
  { title: "Prices", text: "It never quotes a price it hasn’t been authorized to use. Pricing comes from a short scoped review with a person." },
  { title: "Your words", text: "Your conversation is kept in this browser tab. Each message goes to our server, and to an AI provider when AI replies are on, to write the answer. You review the project brief before it is sent." },
  { title: "Commitments", text: "It cannot book meetings, send messages or make commitments. A person reads every brief and replies personally." },
];

/**
 * The consultant's dedicated page. The same conversation as the header's
 * slide-over, given room. Guided by published content; an AI model is used
 * only when one is configured, and the page says which.
 */
export default function IntelligencePage() {
  return (
    <Optic>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Intelligence", path: "/intelligence" }])} />
      <Room ground="porcelain" className={t.talk} aria-labelledby="page-title" data-daylight="">
        <div className={`${o.wrap} ${t.talkGrid}`}>
          <header className={t.talkHead}>
            <Crumbs
              trail={[
                { name: "Home", path: "/" },
                { name: "Intelligence", path: "/intelligence" },
              ]}
            />
            <h1 id="page-title" className={o.headline}>
              Describe the problem and we’ll show you what fits
            </h1>
            <p className={o.lede}>Software that knows our services, our demonstrations and how we work. It asks what a senior consultant would, recommends only what fits, and turns the conversation into a project brief. It never invents a price.</p>
            <p className={`${o.body} ${t.talkMore}`}>
              Rather answer five set questions? Plan with the{" "}
              <Link href="/architect" className={o.link}>
                Project Architect
              </Link>
              .
            </p>
          </header>
          <div id="consultant" className={t.talkBody}>
            <ConsultantChat variant="page" />
          </div>
        </div>
      </Room>

      <Room id="how" ground="void" aria-labelledby="scope-title">
        <Scope title="What it will and will not do" areas={LIMITS} set="beside" />
      </Room>

      <div className={t.quietClose}>
        <Close title="Prefer to talk to a person" lead="Write a few lines about the project. A person reads every brief and replies." href="/start" sun={70} />
      </div>
    </Optic>
  );
}
