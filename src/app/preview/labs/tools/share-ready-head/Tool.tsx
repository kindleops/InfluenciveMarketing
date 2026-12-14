"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   T8 · Share-ready head. One form for a page's <head>: title and
   description with length guidance, canonical and Open Graph, a social card
   drawn on a 1200 × 630 canvas, and JSON-LD with validation. The previews
   are generic approximations, not any real platform's interface. */

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CARD_H, CARD_W, contrast, drawCard, type CardFonts, type CardInput } from "@/labs/tools/share-ready-head/card";
import { APP_CATEGORIES, AVAILABILITY, DOCS, LIMITS, htmlHead, jsonLdFile, lengthGuide, nextMetadata, resolved, validate, type Issue } from "@/labs/tools/share-ready-head/head";
import { useUrlState } from "../../_site/url-state";
import { ExportPanel, Status, saveFile, useBenchTop, useNote } from "../../_site/tool-bench/bench-client";
import b from "../../_site/tool-bench/bench.module.css";
import s from "./tool.module.css";

const SITE = "https://larkspur-vane.example";
const DEFAULTS = {
  title: "Ash Glaze Mug, 350 ml · Larkspur & Vane",
  desc: "A hand-thrown stoneware mug with a pale ash glaze and a wide, steady base. Dishwasher safe. Made in small batches; ships in three to five working days.",
  url: `${SITE}/shop/ash-glaze-mug`,
  site: "Larkspur & Vane",
  locale: "en_GB",
  robots: "index",
  ogType: "website",
  ogTitle: "",
  ogDesc: "",
  img: `${SITE}/og/ash-glaze-mug.png`,
  imgAlt: "Card reading Ash Glaze Mug, stoneware, 350 ml, with the Larkspur & Vane name",
  tw: true,
  tpl: "ledger",
  cTitle: "Ash Glaze Mug",
  cKick: "Stoneware · 350 ml",
  accent: "#b4623a",
  tone: "dark",
  jOrg: true,
  jProd: true,
  jCrumb: true,
  jArt: false,
  jApp: false,
  jFaq: false,
  orgName: "Larkspur & Vane",
  orgUrl: `${SITE}/`,
  orgLogo: `${SITE}/logo.png`,
  orgDesc: "A small studio making stoneware tableware by hand.",
  orgEmail: "hello@larkspur-vane.example",
  orgSameAs: "",
  pName: "Ash Glaze Mug",
  pDesc: "Hand-thrown stoneware mug, 350 ml, with a pale ash glaze.",
  pImage: `${SITE}/img/ash-glaze-mug.jpg`,
  pSku: "LV-MUG-ASH-350",
  pBrand: "Larkspur & Vane",
  pPrice: "38.00",
  pCurrency: "GBP",
  pAvail: "InStock",
  pRating: "",
  pCount: "",
  c1n: "Home",
  c1u: `${SITE}/`,
  c2n: "Shop",
  c2u: `${SITE}/shop`,
  c3n: "Mugs",
  c3u: `${SITE}/shop/mugs`,
  c4n: "Ash Glaze Mug",
  c4u: "",
  aHead: "How we fire an ash glaze",
  aAuthor: "Larkspur & Vane studio",
  aAuthorUrl: `${SITE}/about`,
  aPub: "2026-11-20",
  aMod: "2026-12-02",
  aImage: `${SITE}/img/kiln.jpg`,
  sName: "Larkspur & Vane firing diary",
  sCat: "UtilitiesApplication",
  sOs: "iOS, Android",
  sPrice: "0",
  sCurrency: "GBP",
  sRating: "",
  sCount: "",
  q1: "Is the Ash Glaze Mug dishwasher safe?",
  a1: "Yes. The glaze is fired to stoneware temperature and is safe in a dishwasher and a microwave.",
  q2: "How long does delivery take?",
  a2: "Three to five working days within the UK.",
  q3: "",
  a3: "",
  out: "html",
};
type State = typeof DEFAULTS;

const accept = (n: State): State => ({
  ...n,
  tpl: ["ledger", "folio", "specimen"].includes(n.tpl) ? n.tpl : "ledger",
  tone: n.tone === "light" ? "light" : "dark",
  accent: /^#[0-9a-f]{6}$/i.test(n.accent) ? n.accent.toLowerCase() : DEFAULTS.accent,
  robots: n.robots === "noindex" ? "noindex" : "index",
  ogType: ["website", "article", "profile"].includes(n.ogType) ? n.ogType : "website",
  out: ["html", "next", "ld"].includes(n.out) ? n.out : "html",
  pAvail: (AVAILABILITY as readonly string[]).includes(n.pAvail) ? n.pAvail : "InStock",
  sCat: (APP_CATEGORIES as readonly string[]).includes(n.sCat) ? n.sCat : "UtilitiesApplication",
});

type Setter = <K extends keyof State>(k: K, v: State[K]) => void;

const domainOf = (u: string) => {
  try {
    return new URL(u).host;
  } catch {
    return u.replace(/^https?:\/\//, "").split("/")[0] || "example.com";
  }
};

/* ---------------- Fonts for the canvas ---------------- */

function useCardFonts(): CardFonts | null {
  const [fonts, setFonts] = useState<CardFonts | null>(null);
  useEffect(() => {
    let live = true;
    (async () => {
      const root = document.querySelector(".labs-root") ?? document.body;
      const cs = getComputedStyle(root);
      const fam = (v: string, fb: string) => cs.getPropertyValue(v).trim() || fb;
      const base = {
        sans: fam("--l-archivo", "sans-serif"),
        serif: fam("--l-newsreader", "serif"),
        grotesk: fam("--l-schibsted", "sans-serif"),
        mono: fam("--l-mono", "monospace"),
      };
      const first = (list: string) => list.split(",")[0].trim().replace(/^["']|["']$/g, "");
      try {
        await Promise.all([
          document.fonts.load(`800 64px ${base.sans}`),
          document.fonts.load(`500 64px ${base.serif}`),
          document.fonts.load(`700 64px ${base.grotesk}`),
          document.fonts.load(`600 64px ${base.grotesk}`),
          document.fonts.load(`400 24px ${base.mono}`),
        ]);
      } catch {
        /* fall back to system faces */
      }
      // Archivo's width axis: register the same file with a declared stretch
      // range so the canvas can ask for the expanded width.
      let sansWide: string | null = null;
      try {
        const name = first(base.sans);
        let src = "";
        let baseHref = document.baseURI;
        for (const sheet of Array.from(document.styleSheets)) {
          let rules: CSSRuleList;
          try {
            rules = sheet.cssRules;
          } catch {
            continue;
          }
          for (const r of Array.from(rules)) {
            if (r instanceof CSSFontFaceRule && r.style.getPropertyValue("font-family").replace(/["']/g, "").trim() === name) {
              src = r.style.getPropertyValue("src");
              baseHref = sheet.href ?? document.baseURI;
            }
          }
        }
        const already = Array.from(document.fonts).some((f) => f.family.replace(/["']/g, "") === "LabsCardArchivo" && f.status === "loaded");
        const rel = already ? null : /url\(["']?([^"')]+)["']?\)/.exec(src)?.[1];
        if (rel) {
          const url = new URL(rel, baseHref).href;
          // Archivo's wdth axis runs from 62.5 to 125 (CSS font-stretch values).
          const face = new FontFace("LabsCardArchivo", `url(${url})`, { weight: "100 900", stretch: "62.5% 125%" });
          await face.load();
          document.fonts.add(face);
          sansWide = `"LabsCardArchivo", ${base.sans}`;
        } else if (already) sansWide = `"LabsCardArchivo", ${base.sans}`;
      } catch {
        sansWide = null;
      }
      if (live) setFonts({ ...base, sansWide });
    })();
    return () => {
      live = false;
    };
  }, []);
  return fonts;
}

/** The card drawn at 1200 × 630, or at a fraction of that for thumbnails (the drawing is the same, scaled). A thumbnail with no label is decorative. */
function CardCanvas({ input, fonts, label, className, main, scale = 1 }: { input: CardInput; fonts: CardFonts | null; label?: string; className?: string; main?: boolean; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawCard(ctx, input, fonts ?? { sans: "sans-serif", sansWide: null, serif: "serif", grotesk: "sans-serif", mono: "monospace" });
  }, [input, fonts, scale]);
  return (
    <canvas
      ref={ref}
      width={Math.round(CARD_W * scale)}
      height={Math.round(CARD_H * scale)}
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      data-card={label ? "" : undefined}
      data-main={main ? "" : undefined}
    />
  );
}

/* ---------------- Form fields ---------------- */

function useIssues(issues: Issue[]) {
  return useMemo(() => {
    const m = new Map<string, Issue[]>();
    for (const i of issues) m.set(i.field, [...(m.get(i.field) ?? []), i]);
    return m;
  }, [issues]);
}

function Field({
  k,
  label,
  st,
  set,
  issues,
  hint,
  area,
  placeholder,
  type = "text",
  mono,
}: {
  k: keyof State;
  label: string;
  st: State;
  set: Setter;
  issues: Map<string, Issue[]>;
  hint?: ReactNode;
  area?: boolean;
  placeholder?: string;
  type?: string;
  mono?: boolean;
}) {
  const id = `f-${k}`;
  const mine = issues.get(k) ?? [];
  const desc = [hint ? `${id}-hint` : "", ...mine.map((_, i) => `${id}-issue-${i}`)].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    value: String(st[k]),
    maxLength: 200,
    "aria-describedby": desc,
    "aria-invalid": mine.some((x) => x.level === "error") || undefined,
    placeholder,
    className: `${s.input} ${mono ? s.mono : ""}`,
    spellCheck: !mono,
    autoComplete: "off",
  };
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      {area ? (
        <textarea {...common} rows={3} onChange={(e) => set(k, e.target.value as never)} />
      ) : (
        <input {...common} type={type} onChange={(e) => set(k, e.target.value as never)} />
      )}
      {hint ? (
        <span id={`${id}-hint`} className={s.hint}>
          {hint}
        </span>
      ) : null}
      {mine.map((x, i) => (
        <span key={i} id={`${id}-issue-${i}`} className={s.issue} data-level={x.level}>
          {x.level === "error" ? "Error: " : x.level === "required" ? "Required: " : "Recommended: "}
          {x.message}
        </span>
      ))}
    </div>
  );
}

function Select({ k, label, st, set, options }: { k: keyof State; label: string; st: State; set: Setter; options: [string, string][] }) {
  const id = `f-${k}`;
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} className={s.input} value={String(st[k])} onChange={(e) => set(k, e.target.value as never)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}

/** A type ruler: ticks every ten characters, the guidance range shaded, the count drawn to scale. */
function Guide({ value, min, max, inherited }: { value: string; min: number; max: number; inherited?: boolean }) {
  const g = lengthGuide(value, min, max);
  const scale = Math.ceil((max * 1.3) / 10) * 10;
  const f = (n: number) => `${((Math.min(n, scale) / scale) * 100).toFixed(2)}%`;
  return (
    <span className={s.guide} data-verdict={g.verdict}>
      <span className={s.ruler} aria-hidden="true" style={{ "--tick": `${(1000 / scale).toFixed(3)}%` } as CSSProperties}>
        <span className={s.rulerBand} style={{ left: f(min), width: `calc(${f(max)} - ${f(min)})` }} />
        <span className={s.rulerFill} style={{ width: f(g.count) }} />
        <span className={s.rulerHead} style={{ left: f(g.count) }} />
        <span className={s.rulerNum} style={{ left: f(min) }}>
          {min}
        </span>
        <span className={s.rulerNum} style={{ left: f(max) }}>
          {max}
        </span>
      </span>
      <span className={s.guideText}>{inherited ? `Empty: uses the page value (${g.count} characters)` : g.text}</span>
    </span>
  );
}

/* ---------------- Tool ---------------- */

export function Tool() {
  const [st, setRaw, reset] = useUrlState(DEFAULTS, accept);
  const set: Setter = setRaw as Setter;
  const fonts = useCardFonts();
  const issues = useMemo(() => validate(st), [st]);
  const byField = useIssues(issues);
  const r = resolved(st);
  const rootRef = useRef<HTMLDivElement>(null);
  useBenchTop(rootRef);
  const [note, show] = useNote();
  const tplId = useId();
  const [pv, setPv] = useState<"search" | "card">("search");

  const domain = domainOf(st.url);
  const card: CardInput = useMemo(
    () => ({ template: st.tpl as CardInput["template"], title: st.cTitle || r.ogTitle, kicker: st.cKick, site: st.site, domain, accent: st.accent, tone: st.tone as "dark" | "light" }),
    [st.tpl, st.cTitle, r.ogTitle, st.cKick, st.site, domain, st.accent, st.tone],
  );
  const thumbs = useMemo(() => ({ ledger: { ...card, template: "ledger" as const }, folio: { ...card, template: "folio" as const }, specimen: { ...card, template: "specimen" as const } }), [card]);
  const cardLabel = `Social card preview, ${CARD_W} by ${CARD_H}: “${card.title}”, ${card.kicker}, ${card.site}, ${card.domain}`;

  const tabs = useMemo(
    () => [
      { id: "html", label: "HTML <head>", filename: "head.html", mime: "text/html;charset=utf-8", content: htmlHead(st), note: "meta, Open Graph and JSON-LD" },
      { id: "next", label: "Next.js metadata", filename: "page.tsx", mime: "text/plain;charset=utf-8", content: nextMetadata(st), note: "Metadata object and a JSON-LD script" },
      { id: "ld", label: "JSON-LD only", filename: "structured-data.jsonld", mime: "application/ld+json;charset=utf-8", content: jsonLdFile(st), note: "one @graph for the enabled types" },
    ],
    [st],
  );

  const counts = { error: 0, required: 0, recommended: 0 };
  for (const i of issues) counts[i.level]++;

  const downloadPng = () => {
    const c = document.querySelector<HTMLCanvasElement>("canvas[data-card][data-main]");
    if (!c) return;
    c.toBlob((blob) => {
      if (!blob) {
        show("This browser could not encode the PNG.", "info");
        return;
      }
      const name = `${(st.cTitle || "social-card").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "social-card"}-1200x630.png`;
      saveFile(name, blob);
      show(`Saved ${name}, ${CARD_W} × ${CARD_H} PNG, ${(blob.size / 1024).toFixed(0)} KB`);
    }, "image/png");
  };

  const types: [keyof State, string][] = [
    ["jOrg", "Organization"],
    ["jProd", "Product"],
    ["jCrumb", "BreadcrumbList"],
    ["jArt", "Article"],
    ["jApp", "SoftwareApplication"],
    ["jFaq", "FAQPage"],
  ];
  const ff = { st, set, issues: byField };

  return (
    <div className={s.tool} ref={rootRef}>
      <p className={s.example}>
        Example data: <b>Larkspur &amp; Vane is a fictional business</b>, on the reserved <code>.example</code> domain. Replace every field with your own.
      </p>

      <div className={s.layout}>
        <div className={s.results} role="region" aria-label="Previews and checks" tabIndex={0}>
          <div className={s.pinned} data-show={pv}>
            <div className={s.pvSwitch} role="radiogroup" aria-label="Preview pinned above the form">
              {(
                [
                  ["search", "Search result"],
                  ["card", "Link card"],
                ] as const
              ).map(([id, label]) => (
                <label key={id} className={s.pvOpt}>
                  <input type="radio" name={`${tplId}-pv`} checked={pv === id} onChange={() => setPv(id)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
            <section className={s.searchBox} aria-labelledby="pv-search">
              <h2 id="pv-search" className={s.h3}>
                Search result <span className={s.approx}>generic approximation</span>
              </h2>
              <div className={s.serp}>
                <div className={s.serpSite}>
                  <span className={s.fav} aria-hidden="true">
                    {(r.site || domain).trim()[0]?.toUpperCase() ?? "·"}
                  </span>
                  <span>
                    <span className={s.serpName}>{r.site || domain}</span>
                    <span className={s.serpUrl}>{st.url.replace(/^https?:\/\//, "").replace(/\/$/, "").split("/").join(" › ")}</span>
                  </span>
                </div>
                <p className={s.serpTitle}>{r.title || "Untitled page"}</p>
                <p className={s.serpDesc}>{r.description || "No description: a search engine would choose text from the page."}</p>
              </div>
            </section>

            <section aria-labelledby="pv-card" className={s.cardBox}>
              <h2 id="pv-card" className={s.h3}>
                Link card <span className={s.approx}>generic approximation</span>
              </h2>
              <div className={s.linkCard}>
                <div className={s.linkImgWrap}>
                  <CardCanvas input={card} fonts={fonts} label={`Link card image: ${cardLabel}`} className={s.linkImg} />
                </div>
                <div className={s.linkText}>
                  <span className={s.linkDomain}>{domain}</span>
                  <span className={s.linkTitle}>{r.ogTitle || "Untitled page"}</span>
                  <span className={s.linkDesc}>{r.ogDescription}</span>
                </div>
              </div>
              <p className={`${s.small} ${s.cardNote}`}>Each app lays out link previews its own way and may crop the image. The image shown is the card designed on this page; your og:image URL must serve that file.</p>
            </section>
          </div>

          <div className={s.rest}>
            <section aria-labelledby="checks" className={s.checks}>
              <h2 id="checks" className={s.h3}>
                Checks
              </h2>
              <p className={s.checkSummary} aria-live="polite">
                {counts.error + counts.required === 0 ? (
                  <span className={s.ok}>No errors and nothing required is missing.</span>
                ) : (
                  <span>
                    {counts.error} {counts.error === 1 ? "error" : "errors"}, {counts.required} required {counts.required === 1 ? "property" : "properties"} missing.
                  </span>
                )}{" "}
                {counts.recommended} recommended {counts.recommended === 1 ? "addition" : "additions"}.
              </p>
              {issues.length ? (
                <ul className={s.issueList}>
                  {issues.map((i, n) => (
                    <li key={n} data-level={i.level}>
                      <span className={s.proofMark} aria-hidden="true">
                        {i.level === "error" ? "×" : i.level === "required" ? "!" : "+"}
                      </span>
                      <a href={`#f-${i.field}`}>
                        {i.type}: {i.message}
                      </a>{" "}
                      <a href={i.doc} className={s.docLink}>
                        docs
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className={s.small}>
                These check the properties listed in schema.org and Google&apos;s documentation. Whether a page gets a rich result is decided by the search engine.
              </p>
            </section>
          </div>
        </div>

        <form className={s.form} onSubmit={(e) => e.preventDefault()} aria-label="Head settings">
          <fieldset className={s.group}>
            <legend className={s.legend}>
              <span className={s.legendNum} aria-hidden="true">
                1
              </span>
              Page
            </legend>
            <Field {...ff} k="title" label="Title" hint={<Guide value={st.title} {...LIMITS.title} />} />
            <Field {...ff} k="desc" label="Meta description" area hint={<Guide value={st.desc} {...LIMITS.description} />} />
            <Field {...ff} k="url" label="Canonical URL" type="url" mono />
            <div className={s.two}>
              <Field {...ff} k="site" label="Site name" />
              <Field {...ff} k="locale" label="Locale (og:locale)" mono />
            </div>
            <Select {...ff} k="robots" label="Indexing" options={[["index", "Allow indexing (no robots tag)"], ["noindex", "noindex"]]} />
          </fieldset>

          <fieldset className={s.group}>
            <legend className={s.legend}>
              <span className={s.legendNum} aria-hidden="true">
                2
              </span>
              Sharing (Open Graph)
            </legend>
            <Field {...ff} k="ogTitle" label="og:title" placeholder="Empty: uses the title" hint={<Guide value={r.ogTitle} {...LIMITS.ogTitle} inherited={!st.ogTitle} />} />
            <Field {...ff} k="ogDesc" label="og:description" area placeholder="Empty: uses the meta description" hint={<Guide value={r.ogDescription} {...LIMITS.ogDescription} inherited={!st.ogDesc} />} />
            <Field {...ff} k="img" label="og:image URL (where you will host the card)" type="url" mono />
            <Field {...ff} k="imgAlt" label="og:image:alt" />
            <div className={s.two}>
              <Select {...ff} k="ogType" label="og:type" options={[["website", "website"], ["article", "article"], ["profile", "profile"]]} />
              <label className={s.check}>
                <input type="checkbox" checked={st.tw} onChange={(e) => set("tw", e.target.checked)} />
                <span>Add twitter:card (summary_large_image), read by several apps for large previews</span>
              </label>
            </div>
          </fieldset>

          <fieldset className={s.group}>
            <legend className={s.legend}>
              <span className={s.legendNum} aria-hidden="true">
                3
              </span>
              Social card, 1200 × 630
            </legend>
            <div className={s.tpls} role="radiogroup" aria-labelledby={`${tplId}-l`}>
              <span id={`${tplId}-l`} className={s.subLabel}>
                Template
              </span>
              {[
                ["ledger", "Ledger", "Archivo, expanded"],
                ["folio", "Folio", "Newsreader on paper"],
                ["specimen", "Specimen", "Monogram on your colour"],
              ].map(([id, label, sub]) => (
                <label key={id} className={s.tpl}>
                  <input type="radio" name="tpl" checked={st.tpl === id} onChange={() => set("tpl", id)} />
                  <span>
                    <span className={s.tplThumb}>
                      <CardCanvas input={thumbs[id as CardInput["template"]]} fonts={fonts} className={s.tplCanvas} scale={0.3} />
                    </span>
                    {label}
                    <small>{sub}</small>
                  </span>
                </label>
              ))}
            </div>
            <Field {...ff} k="cTitle" label="Card title" placeholder="Empty: uses og:title" />
            <Field {...ff} k="cKick" label="Line above the title" />
            <div className={s.two}>
              <div className={s.field}>
                <label htmlFor="f-accent">Accent colour</label>
                <span className={s.colorRow}>
                  <span className={s.colorSwatch} style={{ background: st.accent }}>
                    <input id="f-accent" type="color" value={st.accent} onChange={(e) => set("accent", e.target.value)} className={s.color} />
                  </span>
                  <code>{st.accent}</code>
                </span>
              </div>
              <Select {...ff} k="tone" label="Ground (Ledger and Folio)" options={[["dark", "Dark"], ["light", "Light"]]} />
            </div>
            <figure className={s.cardFig}>
              <div className={s.cardWrap}>
                <CardCanvas input={card} fonts={fonts} label={cardLabel} className={s.cardCanvas} main />
              </div>
              <figcaption className={s.cardCap}>
                <span>
                  {fonts ? "Drawn with Archivo, Newsreader and Schibsted Grotesk." : "Loading the Labs fonts…"}
                  {st.tpl === "specimen" ? ` Title on accent: ${contrast(st.accent, contrast(st.accent, "#101214") >= contrast(st.accent, "#f4f2ee") ? "#101214" : "#f4f2ee").toFixed(2)}:1.` : ""}
                </span>
                <button type="button" className={b.btn} onClick={downloadPng}>
                  Download PNG
                </button>
              </figcaption>
              <Status note={note} />
            </figure>
          </fieldset>

          <fieldset className={s.group}>
            <legend className={s.legend}>
              <span className={s.legendNum} aria-hidden="true">
                4
              </span>
              Structured data (JSON-LD)
            </legend>
            <div className={s.typeList}>
              {types.map(([k, label]) => (
                <label key={k} className={s.check}>
                  <input type="checkbox" checked={Boolean(st[k])} onChange={(e) => set(k, e.target.checked as never)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            {st.jOrg ? (
              <TypeBlock title="Organization" doc={DOCS.organization} note="No required properties for Google; the ones below are recommended.">
                <Field {...ff} k="orgName" label="name" />
                <Field {...ff} k="orgUrl" label="url" type="url" mono />
                <Field {...ff} k="orgLogo" label="logo (URL)" type="url" mono />
                <Field {...ff} k="orgDesc" label="description" />
                <div className={s.two}>
                  <Field {...ff} k="orgEmail" label="email" mono />
                  <Field {...ff} k="orgSameAs" label="sameAs (URLs, comma separated)" mono />
                </div>
              </TypeBlock>
            ) : null}

            {st.jProd ? (
              <TypeBlock title="Product" doc={DOCS.product} note="Product snippets need name, plus one of offers, review or aggregateRating.">
                <div className={s.two}>
                  <Field {...ff} k="pName" label="name" />
                  <Field {...ff} k="pBrand" label="brand" />
                </div>
                <Field {...ff} k="pDesc" label="description" />
                <Field {...ff} k="pImage" label="image (URL)" type="url" mono />
                <div className={s.three}>
                  <Field {...ff} k="pPrice" label="offers.price" mono />
                  <Field {...ff} k="pCurrency" label="priceCurrency" mono />
                  <Select {...ff} k="pAvail" label="availability" options={AVAILABILITY.map((a) => [a, a])} />
                </div>
                <Field {...ff} k="pSku" label="sku" mono />
                <div className={s.two}>
                  <Field {...ff} k="pRating" label="aggregateRating.ratingValue" mono hint="Only from real reviews shown on the page." />
                  <Field {...ff} k="pCount" label="ratingCount" mono />
                </div>
              </TypeBlock>
            ) : null}

            {st.jCrumb ? (
              <TypeBlock title="BreadcrumbList" doc={DOCS.breadcrumb} note="Each ListItem needs name and position; item (URL) may be left out on the last one.">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className={s.crumb}>
                    <Field {...ff} k={`c${n}n` as keyof State} label={`Item ${n} name`} />
                    <Field {...ff} k={`c${n}u` as keyof State} label={`Item ${n} URL`} type="url" mono />
                  </div>
                ))}
              </TypeBlock>
            ) : null}

            {st.jArt ? (
              <TypeBlock title="Article" doc={DOCS.article} note="No required properties for Google; headline, image, dates and author are recommended.">
                <Field {...ff} k="aHead" label="headline" />
                <div className={s.two}>
                  <Field {...ff} k="aAuthor" label="author.name" />
                  <Field {...ff} k="aAuthorUrl" label="author.url" type="url" mono />
                </div>
                <div className={s.two}>
                  <Field {...ff} k="aPub" label="datePublished (ISO 8601)" mono />
                  <Field {...ff} k="aMod" label="dateModified (ISO 8601)" mono />
                </div>
                <Field {...ff} k="aImage" label="image (URL)" type="url" mono />
              </TypeBlock>
            ) : null}

            {st.jApp ? (
              <TypeBlock title="SoftwareApplication" doc={DOCS.software} note="Google needs name, offers.price, and aggregateRating or review.">
                <Field {...ff} k="sName" label="name" />
                <div className={s.two}>
                  <Select {...ff} k="sCat" label="applicationCategory" options={APP_CATEGORIES.map((a) => [a, a])} />
                  <Field {...ff} k="sOs" label="operatingSystem" />
                </div>
                <div className={s.two}>
                  <Field {...ff} k="sPrice" label="offers.price" mono />
                  <Field {...ff} k="sCurrency" label="priceCurrency" mono />
                </div>
                <div className={s.two}>
                  <Field {...ff} k="sRating" label="aggregateRating.ratingValue" mono hint="Only from real reviews shown on the page." />
                  <Field {...ff} k="sCount" label="ratingCount" mono />
                </div>
              </TypeBlock>
            ) : null}

            {st.jFaq ? (
              <TypeBlock
                title="FAQPage"
                doc={DOCS.faq}
                note="Valid schema.org. Google stopped showing FAQ rich results on 7 May 2026 and removed their documentation; other systems may still read the markup."
              >
                {[1, 2, 3].map((n) => (
                  <div key={n} className={s.faq}>
                    <Field {...ff} k={`q${n}` as keyof State} label={`Question ${n}`} />
                    <Field {...ff} k={`a${n}` as keyof State} label={`Answer ${n}`} area />
                  </div>
                ))}
              </TypeBlock>
            ) : null}

            <button
              type="button"
              className={b.btnQuiet}
              onClick={() => {
                reset();
              }}
            >
              Reset to the example
            </button>
          </fieldset>
        </form>
      </div>

      <section className={s.exports} aria-labelledby="out-title">
        <h2 id="out-title" className={s.h2}>
          Output
        </h2>
        <ExportPanel label="Output format" tabs={tabs} value={st.out} onChange={(v) => set("out", v)} />
      </section>
    </div>
  );
}

function TypeBlock({ title, doc, note, children }: { title: string; doc: string; note: string; children: ReactNode }) {
  return (
    <div className={s.typeBlock}>
      <p className={s.typeHead}>
        <b>{title}</b> <a href={doc}>documentation</a>
      </p>
      <p className={s.hint}>{note}</p>
      {children}
    </div>
  );
}
