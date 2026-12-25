import Link from "next/link";
import { CapabilityStack } from "@/components/home/CapabilityStack";
import { allCapabilities, capabilityLayers } from "@/content/capabilities";
import { FilmOpening } from "../FilmOpening";
import { Opening } from "../Opening";
import { Close, Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { object, plate } from "./plates";
import s from "./capabilities.module.css";

/* The object that stands for each of the six questions. */
const PICTURE: Record<string, string> = {
  brand: "brand",
  experience: "web-design-caret",
  acquisition: "seo-drawer",
  conversion: "cro-crowd",
  automation: "agent-badge",
  intelligence: "analytics-prism",
};
/* Until its own is taken, a question borrows a neighbor's. */
const MEANWHILE: Record<string, string> = { experience: "frontend-button", conversion: "paid-lightbox" };

/** Twelve kinds of work: the case they lie in, the six questions they answer, and what each one includes. */
export function CapabilitiesPage() {
  const way = {
    title: "The twelve kinds of work we do",
    lead: "Hire us for one, or for several that share a team and a data set.",
    trail: [
      { name: "Home", path: "/" },
      { name: "Capabilities", path: "/capabilities" },
    ],
    href: "/start",
    aside: { label: "What each one includes", href: "#includes" },
  };
  const picture = object(
    "capabilities-gauges",
    "Twelve steel gauge blocks in a walnut case lined with felt, each engraved with a kind of work: Brand, Web, Growth, Paid media, SEO, Analytics and the rest. One, Automation, has been lifted out and lies across the edge.",
  );
  const pictures = Object.fromEntries(capabilityLayers.map((l) => [l.id, plate(PICTURE[l.id]) ?? plate(MEANWHILE[l.id] ?? "")]));

  return (
    <Optic>
      {picture ? <Opening {...way} {...picture} measure={8} className={s.way} /> : <FilmOpening {...way} stage={false}>{null}</FilmOpening>}

      <Room tight aria-labelledby="stack-title">
        <div className={o.wrap}>
          <h2 id="stack-title" className={o.title}>
            Six questions, and the work that answers each
          </h2>
        </div>
        <CapabilityStack pictures={pictures} />
      </Room>

      <Room ground="porcelain" tight id="includes" aria-labelledby="includes-title">
        <div className={o.wrap}>
          <h2 id="includes-title" className={o.headline}>
            What each one includes
          </h2>
          <ul role="list" className={s.table}>
            {allCapabilities.map((c) => (
              <li key={c.name}>
                <h3 className={s.name}>
                  <Link href={c.href}>{c.name}</Link>
                </h3>
                <p className={o.lede}>{c.scope.map((x, i) => (i ? x.replace(/^[A-Z](?=[a-z])/, (m) => m.toLowerCase()) : x)).join(", ")}</p>
              </li>
            ))}
          </ul>
          <p className={`${o.lede} ${s.unsure}`}>
            If you can describe the problem but not the kind of work,{" "}
            <Link href="/intelligence" className={o.link}>
              ask Intelligence
            </Link>
            .
          </p>
        </div>
      </Room>

      <Close className={s.close} title="Which question is yours?" sun={44} href="/start?from=capabilities" lead="Tell us which of the six you hear most often. We’ll say which kind of work answers it, and what we would start with.">
        <Link href="/architect" className={o.link}>
          Plan it with Project Architect
        </Link>
      </Close>
    </Optic>
  );
}
