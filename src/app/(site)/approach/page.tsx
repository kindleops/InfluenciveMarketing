import type { Metadata } from "next";
import { process } from "@/content/process";
import { plan } from "@/components/optic/cases/parts";
import s from "@/components/optic/company/company.module.css";
import { Stages } from "@/components/optic/company/Stages";
import { Week } from "@/components/optic/company/Week";
import { FilmOpening } from "@/components/optic/FilmOpening";
import { Opening } from "@/components/optic/Opening";
import { Close, Optic, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { photograph } from "@/components/optic/stills";
import { pageMetadata } from "@/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Approach: How a Project Runs, in Seven Stages",
  description: "How a project runs: seven stages, what each one delivers, who does the work and when you see it.",
  path: "/approach",
});

const week = {
  team: { title: "One team, start to finish", detail: "The people who shape the strategy are the people who do the work. Nobody is swapped after the pitch." },
  targets: { title: "One set of targets", detail: "What we agree in the first stage sits on one dashboard that both teams can see." },
  open: { title: "Something to open every week", detail: "Each week ends with something you can look at: a decision, a design or a release." },
  over: { title: "Handed over properly", detail: "Documentation, systems and training, so your team can run what we build with or without us." },
};

/**
 * /approach: the chest with a drawer to each stage, the seven stages one at a
 * time, and what a week with us looks like.
 */
export default function ApproachPage() {
  const photo = photograph("approach-chest");
  const words = {
    lead: "Each stage ends with something you can open, so you always know where the work stands.",
    trail: [
      { name: "Home", path: "/" },
      { name: "Approach", path: "/approach" },
    ],
    href: "/start",
    aside: { label: "The stages in detail", href: "#process-stages" },
  };
  const title = (
    <>
      <span className={s.part}>How a project runs,</span> <span className={s.part}>in seven stages</span>
    </>
  );
  return (
    <Optic>
      {photo ? <Opening {...photo} {...words} title={title} measure={9} className={s.chest} /> : <FilmOpening {...words} title="How a project runs, in seven stages">{null}</FilmOpening>}

      <Room bleed aria-labelledby="process-stages">
        <h2 id="process-stages" className={`sr-only ${s.start}`}>
          <span>The seven stages</span>
        </h2>
        <Stages stages={process.map(({ name, line, detail, outputs }) => ({ name, line, detail, outputs }))} />
      </Room>

      <Room ground="porcelain" aria-labelledby="working-title">
        <div className={o.wrap}>
          <h2 id="working-title" className={o.headline} style={{ maxWidth: "12ch" }}>
            Working with us, week by week
          </h2>
        </div>
        <Week {...week} />
      </Room>

      <Close title="Begin with the diagnosis" lead="The first stage finds what is holding the business back. A few lines about it are enough to start." href="/start?from=approach">
        {plan}
      </Close>
    </Optic>
  );
}
