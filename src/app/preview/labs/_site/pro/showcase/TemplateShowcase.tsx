"use client";

import Link from "next/link";
import { useState } from "react";
import { DEFAULT_STATE, siteQuery, tokensFrom } from "@/labs/kits/fenholm/kit";
import { labsFile } from "@/labs/static-path";
import { SiteMiniature } from "../../../kits/fenholm/SiteMiniature";
import s from "./showcase.module.css";

/* The website template, shown with what exists today: the free Fenholm
   example site at three widths, drawn as an elevation with dimension
   strings (the site's own drawing language), then live from its own components,
   then the content model the template adds an adapter to. The three frames
   are the gallery's captures of the free site (scripts/labs-previews.mjs:
   1440, 768 and 390 pixel windows); the live miniature renders the site's
   own components. */

const SITE = "/preview/labs/sites/fenholm";

const WIDTHS = [
  { id: "desktop", px: 1440, src: labsFile("previews/site-fenholm.webp"), w: 1600, h: 1000, label: "Desktop" },
  { id: "tablet", px: 768, src: labsFile("previews/site-fenholm-tablet.webp"), w: 900, h: 1200, label: "Tablet" },
  { id: "phone", px: 390, src: labsFile("previews/site-fenholm-phone.webp"), w: 800, h: 1000, label: "Phone" },
] as const;

export function TemplateShowcase() {
  const [focus, setFocus] = useState<(typeof WIDTHS)[number]["id"] | null>(null);
  const t = tokensFrom(DEFAULT_STATE);
  return (
    <section className={s.showcase} data-show="template" aria-labelledby="show-h">
      <header className={s.showHead}>
        <h2 id="show-h" className={s.showTitle}>
          One site, three widths
        </h2>
        <p className={s.showLede}>The free Fenholm example website, drawn as an elevation at the widths it was captured at. Each width has its own composition, not a shrunken desktop. The template keeps that and replaces the fictional practice with neutral content.</p>
      </header>

      <div className={s.widthPick} role="group" aria-label="Bring a width forward">
        {WIDTHS.map((x) => (
          <button key={x.id} type="button" aria-pressed={focus === x.id} className={s.widthBtn} onClick={() => setFocus(focus === x.id ? null : x.id)}>
            {x.label} <span>{x.px}</span>
          </button>
        ))}
      </div>

      <div className={s.elevation} data-focus={focus ?? undefined}>
        {WIDTHS.map((x) => (
          <figure key={x.id} className={s.elev} data-w={x.id} style={{ ["--px" as string]: x.px }}>
            <div className={s.dim} aria-hidden="true">
              <span className={s.dimLine} />
              <span className={s.dimText}>{x.px}</span>
            </div>
            <div className={s.elevFrame}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized */}
              <img src={x.src} width={x.w} height={x.h} alt={`The Fenholm example website's first screen in a ${x.px} pixel wide window`} loading="lazy" decoding="async" />
            </div>
            <figcaption className={s.elevCap}>
              {x.label}, {x.px} px window
            </figcaption>
          </figure>
        ))}
      </div>
      <p className={s.built}>
        <span className={s.builtTag}>Included free</span>
        Captures of the free <Link href={SITE}>Fenholm example website</Link> (fictional practice). <Link href={SITE}>Open it live</Link> and resize the window.
      </p>

      <div className={s.miniWrap}>
        <h3 className={s.subTitle}>Live, from the site&apos;s own components</h3>
        <SiteMiniature tokens={t} site={SITE} query={siteQuery(DEFAULT_STATE)} />
      </div>

      <div className={s.model}>
        <h3 className={s.subTitle}>Where the words come from</h3>
        <div className={s.modelRows}>
          <div className={s.modelRow}>
            <p className={s.modelLabel}>Free site, today</p>
            <ol className={s.flow}>
              <li>
                <code>content.ts</code>
                <span>Typed content in a file</span>
              </li>
              <li>
                <b className={s.flowCode}>
                  <code>Project</code>, <code>PRACTICE</code>, <code>ESSAY</code>
                </b>
                <span>The content model</span>
              </li>
              <li>
                <code>pages/*</code>
                <span>Home, projects, practice, journal, contact</span>
              </li>
            </ol>
          </div>
          <div className={s.modelRow} data-pro="">
            <p className={s.modelLabel}>Template, planned</p>
            <ol className={s.flow}>
              <li>
                <b className={s.flowCode}>
                  <code>CMS</code> or <code>content.ts</code>
                </b>
                <span>Either source</span>
              </li>
              <li>
                <code>adapter</code>
                <span>Maps the source to the model</span>
              </li>
              <li>
                <code>model</code>
                <span>Typed, with neutral placeholders</span>
              </li>
              <li>
                <code>pages/*</code>
                <span>More page types</span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
