/* MIT licence · Copyright (c) 2026 Ascervon
   Tools bench, page frame: a short title block (name, one line on what the
   tool is for, real metadata and the share link), the tool itself straight
   after it, then method, limitations and one line to the related service.
   Shared by the T1, T3 and T8 pages. Each page picks its own character:
   "booth" (a neutral grey surround for judging colour), "scope" (a black
   timing instrument) or "proof" (paper, for a page's words and previews). */

import type { ReactNode } from "react";
import Link from "next/link";
import { LabsChrome } from "../LabsChrome";
import { ShareLink } from "./bench-client";
import s from "./bench.module.css";

/** A related resource for the "Works with" strip: what it is and what travels between them. */
export type WorksWith = { title: string; href: string; kind: string; note: string };

export type ToolInfo = { code: string; title: string; version: string; license: string; description: string; href: string };

export type BenchVariant = "booth" | "scope" | "proof";

export function ToolPage({
  info,
  children,
  how,
  limits,
  service,
  extra,
  works,
  variant,
  lede,
}: {
  info: ToolInfo;
  children: ReactNode;
  how: ReactNode;
  limits: ReactNode;
  service: ReactNode;
  extra?: ReactNode;
  works?: WorksWith[];
  variant?: BenchVariant;
  lede?: ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${info.title} · Ascervon Labs`,
    description: info.description,
    url: `https://ascervon.com/labs${info.href.replace("/preview/labs", "")}`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any (runs in the browser)",
    isAccessibleForFree: true,
    license: "https://opensource.org/license/mit",
    softwareVersion: info.version,
    offers: { "@type": "Offer", price: 0, priceCurrency: "GBP" },
    publisher: { "@type": "Organization", name: "Ascervon" },
  };
  return (
    <>
      <LabsChrome division="tools">
        <main id="main" className={`${s.main} ${variant ? s[variant] : ""}`} data-bench={variant ?? "graphite"}>
          <div className={s.inner}>
            <header className={s.strip}>
              <div className={s.titleBlock}>
                <p className={s.crumb}>
                  <Link href="/preview/labs/tools">Tools</Link>
                  <span aria-hidden="true">/</span>
                  <span>
                    {info.code} · v{info.version} · {info.license}
                  </span>
                </p>
                <h1 className={s.title}>{info.title}</h1>
              </div>
              {lede ? <p className={s.lede}>{lede}</p> : null}
              <div className={s.stripEnd}>
                <p className={s.local}>
                  <span className={s.localDot} aria-hidden="true" />
                  Runs in this browser. Nothing is uploaded or stored.
                </p>
                <ShareLink />
              </div>
            </header>

            {children}

            {works?.length ? (
              <nav className={s.works} aria-label="Works with">
                <p className={s.worksLabel}>Works with</p>
                <ul className={s.worksList}>
                  {works.map((w) => (
                    <li key={w.href + w.title}>
                      <Link href={w.href} className={s.worksLink}>
                        <span className={s.worksKind}>{w.kind}</span>
                        <span className={s.worksTitle}>
                          {w.title}
                          <span aria-hidden="true" className={s.worksArrow}>
                            →
                          </span>
                        </span>
                        <span className={s.worksNote}>{w.note}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            <div className={s.doc}>
              <section className={s.docBlock} aria-labelledby="how">
                <h2 id="how">How it works</h2>
                {how}
              </section>
              <section className={s.docBlock} aria-labelledby="limits">
                <h2 id="limits">Limitations</h2>
                {limits}
              </section>
              {extra}
              <p className={s.service}>{service}</p>
            </div>
          </div>
        </main>
      </LabsChrome>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
