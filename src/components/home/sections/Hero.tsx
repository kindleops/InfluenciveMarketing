import Link from "next/link";
import { IntelligenceEngine } from "../IntelligenceEngine";
import { Spacing } from "@/components/optic/Spacing";
import { GlowFrame } from "@/components/premium/Premium";
import { Button, Arrow } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { LogoSlug } from "@/content/logos";
import { brand } from "@/config/brand";
import s from "../home.module.css";

/** What we build with. A mark where the owner permits redistribution; the name alone otherwise. */
const STACK: [string, LogoSlug | null][] = [
  ["TypeScript", "typescript"],
  ["React", "react"],
  ["Next.js", "nextdotjs"],
  ["Node.js", "nodedotjs"],
  ["Python", "python"],
  ["PostgreSQL", "postgresql"],
  ["Redis", "redis"],
  ["OpenAI", null],
  ["Anthropic", "anthropic"],
  ["LangGraph", "langgraph"],
  ["n8n", "n8n"],
  ["Supabase", "supabase"],
  ["AWS", null],
  ["Vercel", "vercel"],
];

/** The hero. Its concept, its words and its run are approved: it is kept, and only finished more finely. */
export function Hero() {
  return (
    <section className={s.hero} aria-labelledby="hero-title" data-above="" data-light="silver" data-grain="live">
      <div className={`container ${s.heroInner}`}>
        <Link href="/answers/what-is-an-ai-agent" className={s.first}>
          What makes an AI agent production-ready
          <Arrow />
        </Link>
        <h1 id="hero-title" className={s.h1}>
          <span>AI that does the work.</span>
          <span>Software that holds it together.</span>
        </h1>
        <p className={s.heroLead}>
          {brand.name} designs and engineers AI agents, workflow automation and the web apps around them, front end to back end, with the evaluation, guardrails and monitoring that production needs.
        </p>
        <div className={s.ctas}>
          <Button href="/start" size="lg" arrow magnetic>
            Start a project
          </Button>
          <Button href="#build" size="lg" variant="secondary">
            See what we build
          </Button>
        </div>
        <Spacing />
      </div>

      <figure className={`container ${s.stage}`}>
        {/* The sky behind the product. Its sun comes up when the run waits for a person. */}
        <div className={s.light} aria-hidden="true">
          <i />
          <i />
        </div>
        <div className={s.frame}>
          <GlowFrame>
            <IntelligenceEngine />
          </GlowFrame>
        </div>
        <figcaption className="sr-only">
          <span className="sr-only">
            An example run: a demo request is read, checked against the playbook and planned; the reply waits for a sales lead&apos;s approval, then the call is booked and the deal opened.
          </span>
        </figcaption>
      </figure>

      <div className={s.stack}>
        <p className={s.stackLabel}>Built with</p>
        <div className={s.marquee}>
          {[0, 1].map((k) => (
            <ul key={k} role="list" aria-label={k ? undefined : "Technologies we build with"} aria-hidden={k ? true : undefined}>
              {STACK.map(([name, slug]) => (
                <li key={name}>
                  {slug && <BrandLogo slug={slug} size={22} className={s.logo} />}
                  {name}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
