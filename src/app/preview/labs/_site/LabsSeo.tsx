/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Structured data and internal links for a Labs page, from the page table in
 * ./seo.ts. Server components: nothing here ships JavaScript. */

import type { ReactNode } from "react";
import Link from "next/link";
import { ld } from "@/seo/jsonld";
import { KIND_LABEL } from "./discovery/catalog";
import { labsJsonLd, labsLinks, type LabsPage } from "./seo";
import s from "./resource-links.module.css";

/** The page's JSON-LD, one script per node (BreadcrumbList first). `path` is relative to the Labs base. */
export function LabsJsonLd({ path, pages }: { path: string; pages?: LabsPage[] }) {
  return (
    <>
      {labsJsonLd(path, pages).map((node, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(node) }} />
      ))}
    </>
  );
}

const list = (items: ReactNode[]) =>
  items.map((it, i) => (
    <span key={i}>
      {i === 0 ? "" : i === items.length - 1 ? " and " : ", "}
      {it}
    </span>
  ));

/**
 * Where a resource belongs: related resources from the catalogue, the
 * collections that include it, its index and the one service it
 * demonstrates. Quiet text under a rule: in the page's own service-line frame
 * when `className` is given, otherwise in a frame of its own. `related` and
 * `service` turn off parts a page already shows in its own way.
 */
export function ResourceLinks({
  path,
  className,
  variant = "labs",
  related = true,
  service = true,
  serviceLead = "Ascervon builds work like this for real products",
  serviceNode,
}: {
  /** The resource's path relative to the Labs base. */
  path: string;
  /** Classes from the page's own service line; without them, the default frame. */
  className?: string;
  /** The default frame: Labs colours, or the example website's own. */
  variant?: "labs" | "site";
  related?: boolean;
  service?: boolean;
  serviceLead?: string;
  /** A page's own service sentence, shown instead of the one from the services register. */
  serviceNode?: ReactNode;
}) {
  const l = labsLinks(path);
  const rel = related ? l.related : [];
  if (!rel.length && !l.collections.length && !l.index && !(service && l.service)) return null;
  const lines = (
    <>
      {rel.length ? (
        <p>
          Related:{" "}
          {list(
            rel.map((e) => (
              <>
                <Link href={e.href}>{e.title}</Link> <span className={s.kind}>({(KIND_LABEL[e.kind] ?? e.kind).toLowerCase()})</span>
              </>
            )),
          )}
          .
        </p>
      ) : null}
      {l.collections.length || l.index ? (
        <p>
          {l.collections.length ? (
            <>
              In {l.collections.length === 1 ? "the collection" : "the collections"}{" "}
              {list(
                l.collections.map((c) => (
                  <Link key={c.href} href={c.href}>
                    {c.title}
                  </Link>
                )),
              )}
              .{" "}
            </>
          ) : null}
          {l.index ? (
            <>
              Back to <Link href={l.index.href}>{l.index.label}</Link>.
            </>
          ) : null}
        </p>
      ) : null}
      {serviceNode ? (
        <p>{serviceNode}</p>
      ) : service && l.service ? (
        <p>
          {serviceLead}: <Link href={l.service.href}>{l.service.name}</Link>.
        </p>
      ) : null}
    </>
  );
  if (className)
    return (
      <nav aria-label="Around this resource" className={`${s.links} ${className}`}>
        {lines}
      </nav>
    );
  return (
    <nav aria-label="Around this resource" className={s.outer}>
      <div className={`${s.links} ${variant === "site" ? s.site : s.frame}`}>{lines}</div>
    </nav>
  );
}
