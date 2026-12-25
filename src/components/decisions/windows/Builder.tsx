import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { AppBar, Icon, Status } from "./ui";
import w from "./win.module.css";
import s from "./builder.module.css";

/*
 * A site being built in its CMS's page builder: the block library, the
 * page on the canvas in the business's own brand, and the page's settings.
 * A block is dragged in and lands; the canvas then shows the same page at
 * phone width; the page is published by the person who owns it.
 */

export interface SitePage {
  brand: { name: string; color: string; ink?: string };
  nav: string[];
  h1: string;
  sub: string;
  cta: string;
  visual: ReactNode;
  blocks: { title: string; body: string }[];
  added: { title: string; cells: { k: string; v: string; note?: string }[] };
}

export function Builder({
  app,
  page,
  library,
  drag,
  phoneAt,
  settings,
  publishAt,
}: {
  app: { name: string; mark: ReactNode; nav?: string[] };
  page: SitePage;
  library: string[];
  /** The block dragged in, and when it lands. */
  drag: { block: string; at: number };
  /** When the canvas switches to phone width (omit to stay wide). */
  phoneAt?: number;
  settings: { k: string; v: string }[];
  publishAt: number;
}) {
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={
        <span className={s.devices} aria-hidden="true">
          <span className={phoneAt ? `${s.dev} ${s.devOff}` : s.dev} data-on={phoneAt ? undefined : ""} style={phoneAt ? at(phoneAt, 260) : undefined}>
            <Icon name="grid" size={12} />
          </span>
          <span className={phoneAt ? `${s.dev} ${s.devPhone}` : s.dev} style={phoneAt ? at(phoneAt, 260) : undefined} {...(phoneAt ? cue(phoneAt - 80) : {})}>
            <Icon name="device" size={12} />
          </span>
        </span>
      } />
      <div className={s.body}>
        <div className={`${w.card} ${s.lib} ${w.wide}`}>
          <p className={s.libHead}>Blocks</p>
          <ul role="list">
            {library.map((b) => (
              <li key={b} className={b === drag.block ? s.dragged : undefined} {...(b === drag.block ? cue(drag.at - 700, 600) : {})}>
                <Icon name="layers" size={12} />
                {b}
              </li>
            ))}
          </ul>
        </div>
        <div className={s.stageArea}>
          <div className={phoneAt ? `${s.page} ${s.toPhone}` : s.page} style={{ ["--b" as string]: page.brand.color, ["--bi" as string]: page.brand.ink ?? "#fff", ...(phoneAt ? at(phoneAt, 760) : {}) }}>
            <div className={s.sheet}>
              <div className={s.pNav}>
                <b>{page.brand.name}</b>
                <span className={s.pLinks}>
                  {page.nav.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
                <span className={s.pBtn}>{page.cta}</span>
              </div>
              <div className={s.pHero}>
                <div>
                  <p className={s.pH1}>{page.h1}</p>
                  <p className={s.pSub}>{page.sub}</p>
                  <span className={s.pBtnBig}>{page.cta}</span>
                </div>
                <div className={s.pVisual}>{page.visual}</div>
              </div>
              <div className={s.pBlocks}>
                {page.blocks.map((b) => (
                  <div key={b.title}>
                    <b>{b.title}</b>
                    <span>{b.body}</span>
                  </div>
                ))}
              </div>
              <div className={`${s.pAdded} ${m.drop}`} style={at(drag.at, 420)}>
                <p className={s.pAddedTitle}>{page.added.title}</p>
                <div className={s.pCells}>
                  {page.added.cells.map((c, i) => (
                    <div key={`${c.k} ${i}`} data-feature={i === 1 ? "" : undefined}>
                      <span>{c.k}</span>
                      <b>{c.v}</b>
                      {c.note && <small>{c.note}</small>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={`${w.card} ${s.settings} ${w.wide}`}>
          <p className={s.libHead}>Page</p>
          <dl>
            {settings.map((x) => (
              <div key={x.k}>
                <dt>{x.k}</dt>
                <dd>{x.v}</dd>
              </div>
            ))}
            <div>
              <dt>Status</dt>
              <dd className={s.stateCell}>
                <Status tone="warn" className={m.out} style={at(publishAt + 120, 160)}>
                  Draft
                </Status>
                <Status tone="good" className={m.pop} style={at(publishAt + 180, 280)}>
                  Published
                </Status>
              </dd>
            </div>
          </dl>
          <span className={`${w.btn} ${w.primary} ${s.publish}`} {...cue(publishAt)}>
            Publish
          </span>
        </div>
      </div>
    </div>
  );
}
