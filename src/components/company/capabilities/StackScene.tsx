"use client";

import type { CSSProperties } from "react";
import { capabilityLayers } from "@/content/capabilities";
import { useFilm } from "../film";
import { Browser, Mark, PlayButton, Tick } from "../Parts";
import s from "./stack.module.css";

/*
 * /capabilities: the six layers as the work they produce for one business,
 * a landscape design-build company in Austin (fictional; its name and
 * numbers are example data). Each layer brings its own window forward:
 * the brand board in Figma, the site, the search results page, the visit
 * form, the HubSpot workflow, the report. The ones before it stay stacked
 * behind, so the page shows the layers building on each other.
 */

const HOLD = 2600;
const DELAYS = [HOLD, HOLD, HOLD, HOLD, HOLD] as const;

function BrandBoard() {
  return (
    <div className={s.brand}>
      <p className={s.word}>Sorrelby</p>
      <p className={s.brandLine}>Landscape design and build · Austin, TX</p>
      <ul role="list" className={s.swatches}>
        {[
          ["Sage", "#5d6e4c"],
          ["Limestone", "#e6dfd0"],
          ["Cedar", "#8a5a3c"],
          ["Ink", "#1f2420"],
        ].map(([n, c]) => (
          <li key={n}>
            <i style={{ background: c }} />
            <b>{n}</b>
            <span>{c}</span>
          </li>
        ))}
      </ul>
      <div className={s.type}>
        <p className={s.specimen}>Aa</p>
        <p>
          <b>Display: Newsreader</b>
          <span>Text: Inter · 16 / 26</span>
        </p>
      </div>
    </div>
  );
}

function Site() {
  return (
    <div className={s.site}>
      <div className={s.siteNav}>
        <b>Sorrelby</b>
        <span>Gardens</span>
        <span>Process</span>
        <span>Journal</span>
        <em>Plan a visit</em>
      </div>
      <div className={s.siteHero}>
        <div>
          <p className={s.siteH}>Gardens built for Texas summers.</p>
          <p className={s.siteP}>Native planting, shade and stone, designed and built by one team.</p>
          <span className={s.siteBtn}>Plan a garden visit</span>
        </div>
        <div className={s.scape} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <p className={s.vitals}>
        <span>LCP 1.2 s</span>
        <span>CLS 0.01</span>
        <span>Accessibility: no violations</span>
      </p>
    </div>
  );
}

function Results() {
  return (
    <div className={s.serp}>
      <p className={s.query}>drought tolerant landscaping austin</p>
      <div className={s.result} data-ad="">
        <p className={s.sponsored}>Sponsored</p>
        <p className={s.rUrl}>sorrelby.example › plan</p>
        <p className={s.rTitle}>Native Garden Design in Austin · Plan a Garden Visit</p>
        <p className={s.rText}>Designed and built by one team. Shade, stone and planting that takes the heat.</p>
      </div>
      <div className={s.result}>
        <p className={s.rUrl}>sorrelby.example › journal › native-plants-austin</p>
        <p className={s.rTitle}>Twelve native plants that survive an Austin August</p>
        <p className={s.rText}>What we plant on south-facing beds, how much water each needs and what to pair it with.</p>
      </div>
      <div className={s.result} data-other="">
        <p className={s.rUrl}>gardening.example › texas</p>
        <p className={s.rTitle}>Xeriscaping basics for Central Texas</p>
      </div>
    </div>
  );
}

function VisitForm() {
  return (
    <div className={s.form}>
      <p className={s.formH}>Plan a garden visit</p>
      <div className={s.fields}>
        <p>
          <span>Yard</span>
          <b>Back yard, about 2,400 sq ft</b>
        </p>
        <p>
          <span>Budget</span>
          <b>$15,000 to $30,000</b>
        </p>
        <p>
          <span>Earliest start</span>
          <b>March</b>
        </p>
        <p>
          <span>Visit</span>
          <b>Tue, Feb 10 · 8:30 AM</b>
        </p>
      </div>
      <p className={s.formSend}>
        <span className={s.req}>Request the visit</span>
        <span className={s.ok}>
          <Tick done /> Visit requested. A designer confirms by text.
        </span>
      </p>
    </div>
  );
}

function Workflow() {
  const steps: { mark?: "hubspot" | "slack" | "gmail" | "googlecalendar"; t: string; d: string }[] = [
    { mark: "hubspot", t: "Garden visit requested", d: "Form submission on /plan" },
    { mark: "hubspot", t: "Assign to designer", d: "Lucia R. · west Austin" },
    { mark: "googlecalendar", t: "Hold the visit", d: "Tue, Feb 10 · 8:30 AM" },
    { mark: "gmail", t: "Send the visit prep", d: "What to have ready, photos welcome" },
    { mark: "slack", t: "Post to #new-visits", d: "Budget, yard and source" },
  ];
  return (
    <div className={s.flow}>
      <p className={s.flowH}>
        <b>New garden visit</b>
        <span>Workflow · on</span>
      </p>
      <ol className={s.flowSteps}>
        {steps.map((x, i) => (
          <li key={x.t} style={{ "--i": i } as CSSProperties}>
            <Mark slug={x.mark} size={14} />
            <p>
              <b>{x.t}</b>
              <span>{x.d}</span>
            </p>
            <Tick done />
          </li>
        ))}
      </ol>
    </div>
  );
}

const SOURCES: [string, number][] = [
  ["Organic search", 31],
  ["Google Ads", 18],
  ["Referral", 11],
  ["Instagram", 6],
];

function Report() {
  return (
    <div className={s.report}>
      <p className={s.flowH}>
        <b>Garden visits booked, by source</b>
        <span>Last 90 days</span>
      </p>
      <dl className={s.kpis}>
        <div>
          <dt>Visits booked</dt>
          <dd>66</dd>
        </div>
        <div>
          <dt>Cost per booked visit</dt>
          <dd>$74</dd>
        </div>
        <div>
          <dt>Visit to signed design</dt>
          <dd>1 in 3</dd>
        </div>
      </dl>
      <ul role="list" className={s.sources}>
        {SOURCES.map(([n, v]) => (
          <li key={n}>
            <span>{n}</span>
            <i style={{ "--w": v / 31 } as CSSProperties} />
            <b>{v}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

const WINDOWS = [
  { url: "figma.com/design/sorrelby-brand", mark: undefined, mono: "F" },
  { url: "sorrelby.example", mark: undefined, mono: "S" },
  { url: "google.com/search?q=drought+tolerant+landscaping+austin", mark: undefined, mono: "G" },
  { url: "sorrelby.example/plan", mark: undefined, mono: "S" },
  { url: "app.hubspot.com/workflows", mark: "hubspot" as const, mono: undefined },
  { url: "lookerstudio.google.com/reporting/sorrelby", mark: undefined, mono: "L" },
];

export function StackScene() {
  const { beat, ended, playing, ref, seek, still, toggle } = useFilm(DELAYS);
  const b = beat;

  const body = (i: number) =>
    [<BrandBoard key="b" />, <Site key="s" />, <Results key="r" />, <VisitForm key="f" />, <Workflow key="w" />, <Report key="i" />][i];

  return (
    <figure className={s.figure} ref={ref}>
      <div className={s.scene}>
        <ol className={s.layers} aria-label="The six layers">
          {capabilityLayers.map((l, i) => (
            <li key={l.id}>
              <button type="button" className={s.layer} aria-pressed={i === b} data-past={i < b || undefined} onClick={() => seek(i, false)}>
                <span className={s.layerIdx}>{l.index}</span>
                <span className={s.layerName}>{l.layer}</span>
                <span className={s.layerQ}>{l.question}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className={s.stage} role="img" aria-label={`${capabilityLayers[b].layer}: ${capabilityLayers[b].output}`}>
          {WINDOWS.map((w, i) => {
            const depth = b - i;
            if (depth < 0 || depth > 3) return null;
            return (
              <Browser key={w.url} url={w.url} mark={w.mark} mono={w.mono} className={s.win} style={{ "--d": depth } as CSSProperties}>
                {body(i)}
              </Browser>
            );
          })}
          <p className={s.output} key={b}>
            <span>{capabilityLayers[b].layer}</span> {capabilityLayers[b].output}
          </p>
        </div>
      </div>
      <figcaption className={s.caption}>
        <span>Six layers of one landscape company&rsquo;s growth, each built to feed the next.</span>
        {!still && <PlayButton playing={playing} ended={ended} onClick={toggle} />}
      </figcaption>
    </figure>
  );
}
