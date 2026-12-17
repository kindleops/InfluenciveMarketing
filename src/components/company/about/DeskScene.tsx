"use client";

import type { CSSProperties } from "react";
import { brand } from "@/config/brand";
import { principles } from "@/content/principles";
import { useFilm } from "../film";
import { Browser, PlayButton } from "../Parts";
import { NATURE } from "./nature";
import st from "../capabilities/stack.module.css";
import s from "./desk.module.css";

/*
 * /about: the three crafts the company is made of, shown on the one
 * project it can show in full, this website. The studio's brand board
 * (the site's real palette and typefaces), the consultancy's principles
 * (the real ones, from content/principles.ts) and engineering's tests
 * (real lines from e2e/seo.spec.ts). Nothing here is invented.
 */

const DELAYS = [2800, 2800] as const;


const PALETTE: [string, string][] = [
  ["Ground", "#0a0b0d"],
  ["Light", "#f7f5f0"],
  ["Brand", "#5b7cff"],
  ["Bright", "#9db0ff"],
  ["Deep", "#1d36b8"],
];

function Board() {
  return (
    <div className={s.board}>
      <p className={s.word}>{brand.name}</p>
      <ul role="list" className={s.palette}>
        {PALETTE.map(([n, c]) => (
          <li key={n}>
            <i style={{ background: c }} />
            <b>{n}</b>
            <span>{c}</span>
          </li>
        ))}
      </ul>
      <ul role="list" className={s.faces}>
        <li style={{ fontFamily: "var(--font-sans)" }}>
          <span>Aa</span> Inter · interface and headlines
        </li>
        <li style={{ fontFamily: "var(--font-text)" }}>
          <span>Aa</span> Newsreader · long reading
        </li>
        <li style={{ fontFamily: "var(--font-mono)" }}>
          <span>Aa</span> Geist Mono · code and data
        </li>
      </ul>
    </div>
  );
}

function Principles() {
  return (
    <div className={s.doc}>
      <p className={s.docTitle}>Principles</p>
      <ol className={s.docList}>
        {principles.map((p) => (
          <li key={p.index}>
            <span>{p.index}</span>
            <p>
              <b>
                {p.title} {p.accent}
              </b>
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

const CODE = [
  `test("one primary query and one title per page", () => {`,
  `  const queries = new Map<string, string>();`,
  `  const titles = new Map<string, string>();`,
  `  const dupes: string[] = [];`,
  `  for (const a of authored) {`,
  `    const q = String(a.page.primaryQuery ?? "").toLowerCase();`,
  `    const t = String(a.page.metaTitle).toLowerCase();`,
  `    if (q && queries.has(q)) dupes.push(\`query "\${q}"\`);`,
  `    if (titles.has(t)) dupes.push(\`title "\${t}"\`);`,
  `    queries.set(q, a.id);`,
  `    titles.set(t, a.id);`,
  `  }`,
  `  expect(dupes).toEqual([]);`,
  `});`,
];

function Code() {
  return (
    <div className={s.code}>
      <p className={s.file}>
        <b>e2e/seo.spec.ts</b>
        <span>Playwright</span>
      </p>
      <ol className={s.lines}>
        {CODE.map((l, i) => (
          <li key={i}>
            <span>{60 + i}</span>
            <code>{l}</code>
          </li>
        ))}
      </ol>
    </div>
  );
}

const WINDOWS = [
  { url: "figma.com/design/brand-system", mono: "F", body: <Board /> },
  { url: "notion.so/principles", mono: "N", body: <Principles /> },
  { url: "github.com/site/blob/main/e2e/seo.spec.ts", mono: "G", body: <Code /> },
];

export function DeskScene() {
  const { beat, ended, playing, ref, seek, still, toggle } = useFilm(DELAYS);
  const b = beat;
  return (
    <figure className={st.figure} ref={ref}>
      <div className={st.scene}>
        <ol className={st.layers} aria-label="Three crafts">
          {NATURE.map((n, i) => (
            <li key={n.word}>
              <button type="button" className={st.layer} aria-pressed={i === b} data-past={i < b || undefined} onClick={() => seek(i, false)}>
                <span className={st.layerIdx}>0{i + 1}</span>
                <span className={st.layerName}>{n.word}</span>
                <span className={st.layerQ}>{n.line}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className={`${st.stage} ${s.stage}`} role="img" aria-label={`${NATURE[b].word}: ${NATURE[b].detail}`}>
          {WINDOWS.map((w, i) => {
            const depth = b - i;
            if (depth < 0) return null;
            return (
              <Browser key={w.url} url={w.url} mono={w.mono} className={st.win} style={{ "--d": depth } as CSSProperties}>
                {w.body}
              </Browser>
            );
          })}
          <p className={st.output} key={b}>
            <span>{NATURE[b].word}</span> {NATURE[b].detail}
          </p>
        </div>
      </div>
      <figcaption className={st.caption}>
        <span>Three crafts on the one project we can show in full, this website: its brand, its principles and the tests that hold its pages to them.</span>
        {!still && <PlayButton playing={playing} ended={ended} onClick={toggle} />}
      </figcaption>
    </figure>
  );
}
