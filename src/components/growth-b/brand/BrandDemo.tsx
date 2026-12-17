"use client";

import type { CSSProperties } from "react";
import { brand } from "@/config/brand";
import { BarLead, Workspace, type ActDef } from "../kit/Workspace";
import { Mark, PALETTE, Wordmark } from "./Quernwood";
import s from "./brand.module.css";

/*
 * The /services/branding hero: a mill and bakery's identity in the living
 * guidelines product, in three views.
 *
 *   Identity      the lockup on its artboard; its construction (the circles
 *                 and the clear space it is drawn to); then its versions for
 *                 dark, color and small sizes.
 *   Type & color  the type specimen and scale; the palette, then the pairs
 *                 checked for contrast, with the one that is not for text.
 *   Applications  the system on real things: the flour bag in its three
 *                 grinds, the shop sign, the website header.
 */

const ACTS: ActDef[] = [
  { key: "identity", label: "Identity", caption: "The mark and its rules", delays: [900, 1200, 1200] },
  { key: "type", label: "Type & color", caption: "A system, not a palette", delays: [1200, 1600] },
  { key: "apps", label: "Applications", caption: "Bag, sign and site", delays: [1000, 1400] },
];

export function BrandDemo({ id }: { id: string }) {
  return (
    <Workspace
      id={id}
      label={`${brand.name} brand guidelines, demonstration: Quernwood Mill, Minneapolis`}
      acts={ACTS}
      theme={s.theme}
      chrome="paper"
      bar={<BarLead product={brand.name} initial="Q" name="Quernwood Mill" host="Brand guidelines" tint="linear-gradient(160deg, #b85a32, #8a3a1a)" />}
    >
      {(film) => (
        <>
          {film.act === 0 && <IdentityAct beat={film.beat} />}
          {film.act === 1 && <TypeAct beat={film.beat} />}
          {film.act === 2 && <AppsAct beat={film.beat} />}
        </>
      )}
    </Workspace>
  );
}

function IdentityAct({ beat }: { beat: number }) {
  const build = beat >= 1;
  const versions = beat >= 2;
  const small = beat >= 3;
  return (
    <div className={s.identity}>
      <div className={s.artboard} data-versions={versions ? "" : undefined}>
        <div className={s.lockup} role="img" aria-label="Quernwood Mill lockup: the millstone mark over the wordmark">
          <span className={s.markBox} data-build={build ? "" : undefined}>
            <Mark size={116} color="#3b2a20" />
            <svg className={s.construct} viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="46" />
              <circle cx="50" cy="50" r="15" />
              <circle cx="50" cy="50" r="9" />
              <path d="M50 -10V110M-10 50H110M50 35H110M65 50V110M50 65H-10M35 50V-10" />
            </svg>
            <span className={s.clear} aria-hidden="true">
              <i data-side="t">x</i>
              <i data-side="b">x</i>
              <i data-side="l">x</i>
              <i data-side="r">x</i>
            </span>
          </span>
          <Wordmark size={38} color="#3b2a20" />
        </div>
        <div className={s.versions} aria-hidden={versions ? undefined : true}>
          {[
            { bg: "#3b2a20", fg: "#f3ead9", label: "On rye", kind: "h" },
            { bg: "#a84a24", fg: "#f3ead9", label: "On kiln", kind: "m" },
            { bg: "#2c4a5e", fg: "#f3ead9", label: "On lake", kind: "h" },
          ].map((v, i) => (
            <figure key={v.label} className={s.version} style={{ background: v.bg, color: v.fg, "--i": i } as CSSProperties}>
              {v.kind === "h" ? (
                <span className={s.horiz}>
                  <Mark size={30} color={v.fg} stroke={2.8} />
                  <span className={s.hword}>
                    <Wordmark size={18} color={v.fg} sub={false} />
                  </span>
                </span>
              ) : (
                <Mark size={44} color={v.fg} stroke={2.6} />
              )}
              <figcaption>{v.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <aside className={s.spec} aria-label="Logo rules">
        <p className={s.specTitle}>Logo</p>
        <dl className={s.rules}>
          <div data-on={build ? "" : undefined}>
            <dt>Construction</dt>
            <dd>Three circles: rim, eye, and the circle all eight master furrows touch</dd>
          </div>
          <div data-on={build ? "" : undefined}>
            <dt>Clear space</dt>
            <dd>
              <i>x</i> on every side, where <i>x</i> is the eye&apos;s width
            </dd>
          </div>
          <div data-on={versions ? "" : undefined}>
            <dt>Versions</dt>
            <dd>Stacked, horizontal, mark alone</dd>
          </div>
          <div data-on={small ? "" : undefined}>
            <dt>Smallest</dt>
            <dd className={s.sizes}>
              <span>
                <Mark size={16} color="#3b2a20" stroke={3.4} /> 16 px
              </span>
              <span>Wordmark 72 px</span>
            </dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}

const PAIRS = [
  { fg: "rye", bg: "flour", ratio: "11.4", grade: "AAA" },
  { fg: "lake", bg: "flour", ratio: "7.8", grade: "AAA" },
  { fg: "kiln", bg: "flour", ratio: "4.8", grade: "AA" },
  { fg: "kiln", bg: "rye", ratio: "2.4", grade: "Not for text" },
] as const;
const hex = (k: string) => PALETTE.find((p) => p.key === k)!.hex;
const nameOf = (k: string) => PALETTE.find((p) => p.key === k)!.name;

function TypeAct({ beat }: { beat: number }) {
  const checked = beat >= 1;
  const tokens = beat >= 2;
  return (
    <div className={s.type}>
      <div className={s.specimen}>
        <p className={s.face}>
          <span>Display</span>
          <span>Newsreader, Medium</span>
        </p>
        <p className={s.display}>Milled this morning.</p>
        <p className={s.face}>
          <span>Text</span>
          <span>Inter, Regular</span>
        </p>
        <p className={s.body}>Stone-ground flour from Minnesota wheat and rye, milled in small batches and baked into bread down the hall.</p>
        <ol className={s.scale} role="list" aria-label="Type scale">
          {[
            ["Display", "56 / 60", "s1"],
            ["Heading", "32 / 38", "s2"],
            ["Body", "17 / 26", "s3"],
            ["Label", "13 / 18", "s4"],
          ].map(([n, v, c]) => (
            <li key={n} className={s[c]}>
              <span>{n}</span>
              <span>{v}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className={s.colors}>
        <ul className={s.swatches} role="list" aria-label="Palette" data-tokens={tokens ? "" : undefined}>
          {PALETTE.map((p, i) => (
            <li key={p.key} style={{ background: p.hex, color: p.ink, "--i": i } as CSSProperties}>
              <b>{p.name}</b>
              <span>
                {tokens ? (
                  <>
                    <span className={s.tokPre}>color.</span>
                    {p.key}
                  </>
                ) : (
                  p.hex.toUpperCase()
                )}
              </span>
            </li>
          ))}
        </ul>
        <ul className={s.pairs} role="list" aria-label="Contrast" data-on={checked ? "" : undefined}>
          {PAIRS.map((p, i) => (
            <li key={`${p.fg}-${p.bg}`} style={{ "--i": i } as CSSProperties} data-fail={p.grade === "Not for text" ? "" : undefined}>
              <span className={s.sample} aria-hidden="true" style={{ background: hex(p.bg), color: hex(p.fg) }}>
                Aa
              </span>
              <span className={s.pairName}>
                {nameOf(p.fg)} on {nameOf(p.bg)}
              </span>
              <span className={s.ratio}>{p.ratio}:1</span>
              <span className={s.grade}>{p.grade}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const GRINDS = [
  { name: "Bread flour", band: "#a84a24", lb: "5 LB" },
  { name: "Whole wheat", band: "#2c4a5e", lb: "5 LB" },
  { name: "Dark rye", band: "#3b2a20", lb: "3 LB" },
];

function Bag({ grind, i }: { grind: (typeof GRINDS)[number]; i: number }) {
  return (
    <div className={s.bag} style={{ "--i": i } as CSSProperties}>
      <span className={s.bagTop} aria-hidden="true" />
      <span className={s.bagBody}>
        <Mark size={34} color="#3b2a20" stroke={2.8} />
        <span className={s.bagWord}>QUERNWOOD</span>
        <span className={s.bagBand} style={{ background: grind.band }}>
          {grind.name}
        </span>
        <span className={s.bagFoot}>
          Stone milled
          <br />
          {grind.lb}
        </span>
      </span>
    </div>
  );
}

function AppsAct({ beat }: { beat: number }) {
  const range = beat >= 1;
  const site = beat >= 2;
  return (
    <div className={s.apps} data-range={range ? "" : undefined} data-site={site ? "" : undefined}>
      <figure className={`${s.tile} ${s.shelf}`}>
        <figcaption className={s.tileName}>Packaging</figcaption>
        <div className={s.bags} role="img" aria-label={`Quernwood flour bags on a store shelf${range ? ", in bread flour, whole wheat and dark rye" : ""}`}>
          {GRINDS.map((g, i) => (
            <Bag key={g.name} grind={g} i={i} />
          ))}
        </div>
        <span className={s.ledge} aria-hidden="true" />
        <p className={s.talker}>
          <Mark size={16} color="#f3ead9" stroke={3.4} />
          Milled 40 miles from this store.
        </p>
      </figure>
      <figure className={`${s.tile} ${s.signTile}`}>
        <figcaption className={s.tileName}>Signage</figcaption>
        <div className={s.sign} role="img" aria-label="A round hanging bakery sign in kiln red">
          <span className={s.bracket} />
          <span className={s.disc}>
            <Mark size={46} color="#f3ead9" stroke={2.8} />
            <span>BAKERY</span>
          </span>
        </div>
      </figure>
      <figure className={`${s.tile} ${s.sackTile}`}>
        <figcaption className={s.tileName}>Wholesale</figcaption>
        <div className={s.sack}>
          <p className={s.sackHead}>
            <Mark size={20} color="#3b2a20" stroke={3.4} />
            QUERNWOOD MILL
          </p>
          <p className={s.sackName}>Bread flour</p>
          <dl className={s.sackFacts}>
            <div>
              <dt>Net</dt>
              <dd>50 lb</dd>
            </div>
            <div>
              <dt>Lot</dt>
              <dd>26-118</dd>
            </div>
            <div>
              <dt>Milled</dt>
              <dd>Dec 8</dd>
            </div>
          </dl>
        </div>
      </figure>
      <figure className={`${s.tile} ${s.webTile}`}>
        <figcaption className={s.tileName}>Web</figcaption>
        <div className={s.web}>
          <p className={s.webBar}>quernwoodmill.example</p>
          <div className={s.webBody}>
            <p className={s.webNav}>
              <span className={s.webLogo}>
                <Mark size={18} color="#3b2a20" stroke={3.2} />
                QUERNWOOD
              </span>
              <span>Flour</span>
              <span>Bakery</span>
              <span>Visit</span>
            </p>
            <p className={s.webHead}>Milled this morning.</p>
            <span className={s.webCta}>Order flour</span>
          </div>
        </div>
      </figure>
    </div>
  );
}
