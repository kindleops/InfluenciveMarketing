import Link from "next/link";
import { CapabilityStack } from "@/components/home/CapabilityStack";
import { allCapabilities, capabilityLayers } from "@/content/capabilities";
import { serviceBySlug } from "@/seo/registry";
import { FilmOpening } from "../FilmOpening";
import { Opening } from "../Opening";
import { Close, Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { object, plate } from "./plates";
import s from "./capabilities.module.css";

/* The object that stands for each of the six groups. */
const PICTURE: Record<string, string> = {
  brand: "brand",
  experience: "web-design-caret",
  acquisition: "seo-drawer",
  conversion: "cro-crowd",
  automation: "agent-badge",
  intelligence: "analytics-prism",
};
/* Until its own is taken, a group borrows a neighbor's. */
const MEANWHILE: Record<string, string> = { experience: "frontend-button", conversion: "paid-lightbox" };

/** A service's catalog name in the page's own spelling: capitals only where a word begins the name or is an abbreviation. */
const plainly = (name: string) => name.replace(/(?<=[ -])[A-Z](?=[a-z])/g, (m) => m.toLowerCase());

/** Twelve kinds of work: the case they lie in, the six groups they form, and what each one includes with the services that deliver it. */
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
            The twelve, in six groups
          </h2>
        </div>
        <CapabilityStack pictures={pictures} />
      </Room>

      <Room ground="porcelain" tight id="includes" aria-labelledby="includes-title">
        <div className={o.wrap}>
          <h2 id="includes-title" className={o.headline}>
            What each one includes, and the services that deliver it
          </h2>
          <ul role="list" className={s.table}>
            {allCapabilities.map((c) => (
              <li key={c.name}>
                <h3 className={s.name}>
                  <Link href={c.href}>{c.name}</Link>
                </h3>
                <p className={o.lede}>{c.scope.map((x, i) => (i ? x.replace(/^[A-Z](?=[a-z])/, (m) => m.toLowerCase()) : x)).join(", ")}</p>
                <ul role="list" aria-label={`Services for ${c.name}`} className={s.services}>
                  {c.services.map((slug) => {
                    const page = serviceBySlug(slug);
                    return (
                      page && (
                        <li key={slug}>
                          <Link href={`/services/${slug}`}>{plainly(page.name)}</Link>
                        </li>
                      )
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
          <p className={`${o.lede} ${s.unsure}`}>
            If you can describe the problem but not the kind of work,{" "}
            <Link href="/start?from=capabilities" className={o.link}>
              tell us the problem
            </Link>
            .
          </p>
        </div>
      </Room>

      <Close className={s.close} title="Tell us what is not working" sun={44} href="/start?from=capabilities" lead="We’ll say which of the twelve it needs, and what we would start with.">
        <Link href="/architect" className={o.link}>
          Plan it with Project Architect
        </Link>
      </Close>
    </Optic>
  );
}
