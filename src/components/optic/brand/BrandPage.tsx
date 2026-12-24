import Link from "next/link";
import { BrandStudio } from "@/components/decisions/flagship/brand/BrandStudio";
import { Button } from "@/components/ui/Button";
import { Fold } from "../Fold";
import { Crumbs, Optic, Questions, Room, Scope } from "../Optic";
import o from "../optic.module.css";
import { ServiceLd, serviceLinks } from "../service";
import { Flood } from "./Flood";
import { HouseLights } from "./HouseLights";
import { Photo } from "./Photo";
import { FUNNEL } from "./shots";
import { Wall } from "./Wall";
import s from "./brand.module.css";

/*
 * /services/branding. Three brands are seen before a word about branding:
 * the companies invented for the studio, photographed as if they existed.
 *
 *   1. Painted steel: a tug's funnel at dusk, and the deck light coming on.
 *   2. The argument, set to be read.
 *   3. The studio (decisions/flagship/brand): one sentence, followed to a mark,
 *      a voice, a set of colors and a building.
 *   4. Glazed clay: a tiled wall, and a lamp the visitor carries across it.
 *   5. What is included, in what order, and who it is for.
 *   6. The questions, and where to go next.
 *   7. Pressed paper: a mark without ink that appears when the lights go down.
 */
const SLUG = "branding";

const AREAS = [
  { title: "Brand strategy", text: "Research with customers, prospects and leadership, to settle who the brand is for and what it has to do for the business." },
  { title: "Positioning", text: "The category you compete in, what buyers compare you with, and why they should choose you, checked against how customers describe that choice." },
  { title: "Naming support", text: "Criteria, candidates and preliminary screening. Your counsel clears the trademark before any name is adopted." },
  { title: "Visual identity", text: "Logo, typography, color and layout that hold up at every size, inside digital products as well as on a slide." },
  { title: "Messaging framework", text: "Value propositions by audience, and a voice with examples of what to write and what to avoid, so anyone on the team can use it." },
  { title: "Living guidelines", text: "Published as a site or inside your design tools, with a named owner and a way to extend them." },
];

const STEPS = [
  { title: "Listen", text: "We interview customers, lost prospects, sales and leadership, and look for the gap between how you describe yourselves and how buyers describe you." },
  { title: "Decide", text: "We write the position with your leaders in the room. This is where you commit to what the brand will leave out." },
  { title: "Express", text: "Words and design are developed together, in rounds, on real materials: a homepage, a sales deck, a product screen." },
  { title: "Roll out", text: "Guidelines, templates and tokens are built, your team is trained, and the most visible things change first." },
];

export function BrandPage() {
  const { p, path, start, groups } = serviceLinks(SLUG);
  const plan = {
    label: "Plan it",
    links: [
      { label: "Project Architect", href: "/architect" },
      { label: "Ask a question", href: "/intelligence" },
    ],
  };
  const reading = [...groups, plan].filter((g) => g.links.length > 0);
  return (
    <>
      <ServiceLd slug={SLUG} />
      <Optic>
        <section className={s.funnel} aria-labelledby="page-title">
          <div className={s.picture}>
            <Photo shot={FUNNEL} eager alt="The funnel of a harbor tug at dusk, painted yellow, with a black letter H taller than a person whose crossbar sags like a slack towline" />
            <Flood>
              <Photo shot={FUNNEL} light="flood" eager />
            </Flood>
          </div>
          <div className={`${o.wrap} ${s.words}`}>
            <Crumbs
              trail={[
                { name: "Home", path: "/" },
                { name: "Services", path: "/services" },
                { name: p.name, path },
              ]}
            />
            <h1 id="page-title" className={o.display}>
              Branding built on a sentence only you can say
            </h1>
            <p className={o.lede}>A clear position, language that makes it concrete, and an identity that holds together on every surface your team touches.</p>
            <div className={o.actions}>
              <Button href={start} size="lg" arrow>
                Start a project
              </Button>
            </div>
            <p className={`${o.fine} ${s.credit}`}>
              Harbeck Towage, one of{" "}
              <a className={o.link} href="#demo">
                three companies we invented for this page
              </a>
            </p>
          </div>
        </section>

        <Room ground="porcelain" id="problem" aria-labelledby="problem-title" className={s.argument}>
          <div className={o.wrap}>
            <h2 id="problem-title" className={o.headline}>
              {p.problem.heading.replace(/\.$/, "")}
            </h2>
            <div className={s.reading}>
              <p>Most rebrands start with what shows: a logo, a palette, a typeface. Everyone agrees it looks better. Within months the sales deck, the website and the product look like three companies again, because what the company says about itself never changed.</p>
              <p className={o.body}>An identity needs something to express. So the first decisions are in words: who the company is for, what it does better than the alternatives buyers are weighing, and what it is willing not to be.</p>
              <p className={o.body}>Then it has to survive use. A PDF cannot answer every question, so teams improvise and the brand wears away one exception at a time. We build it as a system of tokens, templates and worked examples, inside the tools people already use.</p>
            </div>
          </div>
        </Room>

        <BrandStudio />

        <section aria-label="Saggar Tile Works, on a wall">
          <Wall alt="A wall of hand-glazed relief tiles in bottle green, close enough to touch. Each is pressed with one of two shapes, and four in pink make the letter S">
            <div className={`${o.wrap} ${s.said}`}>
              <p className={o.title}>An identity is judged on the wall, in whatever light it gets</p>
              <p className={o.fine}>Saggar Tile Works, laid in the two shapes of its mark</p>
            </div>
          </Wall>
        </section>

        <Room ground="porcelain" id="included" aria-labelledby="scope-title" className={s.included}>
          <Scope title="What is included" areas={AREAS} set="beside" />
          <div className={`${o.wrap} ${s.spread}`}>
            <Fold id="process" title="In this order" className={o.headline} section={s.fold}>
              <ol role="list">
                {STEPS.map((x) => (
                  <li key={x.title}>
                    <h3 className={o.title}>{x.title}</h3>
                    <p className={o.body}>{x.text}</p>
                  </li>
                ))}
              </ol>
              <p className={o.small}>
                {p.engagement.model}. {p.engagement.duration}.
              </p>
            </Fold>
            <Fold id="fit" title="Who it is for" className={o.headline} section={s.fold}>
              <h3 className={o.sub}>Not the right fit</h3>
              <ul role="list">
                {p.fit.notFor.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <h3 className={o.sub}>A good fit</h3>
              <ul role="list">
                {p.fit.for.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className={o.small}>
                Still comparing? Read{" "}
                <Link className={o.link} href="/guides/how-to-choose-a-marketing-agency">
                  how to choose the right partner
                </Link>
                .
              </p>
            </Fold>
          </div>
        </Room>

        <Room className={s.rest}>
          <section id="faq" aria-labelledby="faq-title">
            <Questions faqs={p.faqs} />
          </section>
          <div className={o.wrap}>
            <Fold id="related" title="Keep reading" className={o.title} section={s.fold}>
              <div className={o.onward}>
                {reading.map((g) => (
                  <nav key={g.label} aria-label={`Keep reading: ${g.label}`}>
                    <h3>{g.label}</h3>
                    <ul role="list">
                      {g.links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href}>{l.label}</Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
              </div>
            </Fold>
          </div>
        </Room>

        <section aria-labelledby="close-title" data-page-close="">
          <HouseLights alt="An evening program and a red ticket on black piano lacquer. In low light, a vibrating string stands out of the thick ivory paper, pressed without ink">
            <div className={`${o.wrap} ${s.last}`}>
              <h2 id="close-title" className={o.display}>
                What is your sentence?
              </h2>
              <p className={o.lede}>Tell us what the company stands for today, even roughly. The rough version is the useful one.</p>
              <div className={o.actions}>
                <Button href={start} size="lg" arrow>
                  Start a project
                </Button>
              </div>
            </div>
          </HouseLights>
        </section>
      </Optic>
    </>
  );
}
