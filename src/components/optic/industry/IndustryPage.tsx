import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, faqLd, serviceLd } from "@/seo/jsonld";
import { Close, Onward, Optic, Room } from "../Optic";
import o from "../optic.module.css";
import { Dock } from "./Dock";
import type { Industry } from "./read";

/*
 * What every industry page shares, and nothing else: its structured data, the
 * links it owes the rest of the site, the last screen and the small dock. The
 * opening and the rooms between belong to the page (./pages), in whatever
 * order, ground and setting that industry asks for.
 */
type Props = {
  of: Industry;
  /** The page's own rooms, in order, its opening first. */
  children: ReactNode;
  /** The parts the dock names: each an id on the page. */
  parts: { id: string; label: string }[];
  /** A line of this industry's own, and where the sun stands under it. */
  close: { title: string; lead?: string; sun?: number; object?: ReactNode; className?: string };
  className?: string;
};

export function IndustryPage({ of, children, parts, close, className }: Props) {
  const { p, path, name, trail, start, links } = of;
  return (
    <>
      <JsonLd data={serviceLd({ name: `Marketing for ${name}`, description: p.metaDescription, path, serviceType: "Marketing services", audience: p.name })} />
      <JsonLd data={breadcrumbLd(trail)} />
      <JsonLd data={faqLd(p.faqs)} />
      <Optic className={className}>
        {children}
        <Room id="related" tight aria-labelledby="more-title">
          <Onward groups={links} />
        </Room>
        <Close lead="A person reads every brief and replies with a first view before anyone talks scope." {...close} href={start}>
          <Link href="/architect" className={o.link}>
            Plan it with Project Architect
          </Link>
        </Close>
        <Dock parts={parts} href={start} />
      </Optic>
    </>
  );
}
