import Link from "next/link";
import { Stage3Footer } from "@/components/stage3/footer";
import { Stage3Nav } from "@/components/stage3/nav";
import Workforce from "@/components/stage3/ai-agents/Workforce";
import { Lower } from "@/components/stage3/ai-agents/Lower";
import s from "./page.module.css";

export const metadata = { title: "AI agent development" };

export default function AiAgentsPreview() {
  return (
    <div className={s.page}>
      <Stage3Nav tone="dark" current="agents" />
      <main id="main">
        <Workforce
          intro={
            <>
              <h1 className={s.h1}>
                <span className={s.kicker}>AI agent development</span>
                <span className={s.title}>Agents that work as a team, under your&nbsp;rules.</span>
              </h1>
            </>
          }
          lead={
            <>
              <p className={s.lead}>
                We design, build and govern AI agents for real work. They split the job, use only the tools you authorise, recover when something fails, have every claim
                checked by an independent verifier, and stop for a person before anything leaves.
              </p>
              <p className={s.ctas}>
                <Link href="/start" className={s.primary}>
                  Start a project
                </Link>
                <a href="#built" className={s.secondary}>
                  How it is built
                </a>
              </p>
            </>
          }
        />
        <Lower />
      </main>
      <Stage3Footer tone="dark" />
    </div>
  );
}
