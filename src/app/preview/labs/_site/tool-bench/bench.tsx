/* MIT licence · Copyright (c) 2026 Ascervon
   Tools bench, page frame: a one-line strip (title and real metadata), the
   tool itself straight after it, then method, limitations and one line to
   the related service. Shared verbatim by the T1, T3 and T8 pages. */

import type { ReactNode } from "react";
import Link from "next/link";
import { LabsChrome } from "../LabsChrome";
import { ShareLink } from "./bench-client";
import s from "./bench.module.css";

/** A related resource for the "Works with" strip: what it is and what travels between them. */
export type WorksWith = { title: string; href: string; kind: string; note: string };

export type ToolInfo = { code: string; title: string; version: string; license: string; description: string; href: string };

export function ToolPage({
  info,
  children,
  how,
  limits,
  service,
  extra,
  works,
}: {
  info: ToolInfo;
  children: ReactNode;
  how: ReactNode;
  limits: ReactNode;
  service: ReactNode;
  extra?: ReactNode;
  works?: WorksWith[];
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
    <LabsChrome division="tools">
      <main id="main" className={s.main}>
        <div className={s.inner}>
          <header className={s.strip}>
            <h1 className={s.title}>{info.title}</h1>
            <p className={s.meta}>
              <span>
                <b>Tools</b> · {info.code}
              </span>
              <span>v{info.version}</span>
              <span>Licence {info.license}</span>
              <span>Runs in this browser. Nothing is uploaded or stored.</span>
            </p>
            <ShareLink />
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
                      <span className={s.worksTitle}>{w.title}</span>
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </main>
    </LabsChrome>
  );
}
