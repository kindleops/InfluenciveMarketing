import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Icon, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./cms.module.css";

/*
 * A content management system's page editor: the site's pages in a tree,
 * the page itself in the middle, and the settings panel where search and
 * structure are decided (the address, the title, the description, the
 * redirect, the schema). Fields change as the scene plays, and the page is
 * published at the end: its state in the tree turns with the button.
 */

export function Cms({
  app,
  site,
  tree,
  page,
  fields,
  publish,
}: {
  scene?: string;
  app: { name: string; mark: ReactNode };
  site: string;
  tree: { label: string; depth?: number; on?: boolean; status?: string; tone?: Tone }[];
  page: { kicker?: string; title: string; lines: string[]; blocks?: string[]; art?: ReactNode };
  fields: { k: string; v: string; to?: string; at?: number; mono?: boolean }[];
  /** `state` is what the open page's tag says afterward. */
  publish: { at: number; label?: string; done?: string; state?: string };
}) {
  return (
    <div className={w.app}>
      <div className={s.top}>
        <span className={s.brand}>
          {app.mark}
          {app.name}
        </span>
        <span className={s.site}>
          <Icon name="globe" size={13} />
          {site}
        </span>
        <span className={s.actions}>
          <span className={s.preview}>
            <Icon name="eye" size={13} />
            Preview
          </span>
          <span className={s.publishBox}>
            <span className={`${s.publish} ${m.out}`} style={at(publish.at)} {...cue(publish.at - 260)}>
              {publish.label ?? "Publish"}
            </span>
            <span className={`${s.published} ${m.swap}`} style={at(publish.at + 80)}>
              <Icon name="check" size={13} stroke={2.2} />
              {publish.done ?? "Published"}
            </span>
          </span>
        </span>
      </div>
      <div className={s.body}>
        <nav className={s.tree} aria-hidden="true">
          <span className={s.treeHead}>Pages</span>
          {tree.map((t) => (
            <span key={t.label} className={s.node} data-on={t.on ? "" : undefined} style={{ paddingLeft: 8 + (t.depth ?? 0) * 14 }}>
              <Icon name="doc" size={13} />
              <span className={s.nodeLabel}>{t.label}</span>
              {t.status &&
                (t.on ? (
                  <span className={`${s.nodeStatus} ${s.swapBox}`}>
                    <Status tone={t.tone ?? "plain"} className={m.out} style={at(publish.at + 160)}>
                      {t.status}
                    </Status>
                    <Status tone="good" className={m.swap} style={at(publish.at + 240)}>
                      {publish.state ?? "Live"}
                    </Status>
                  </span>
                ) : (
                  <Status tone={t.tone ?? "plain"} className={s.nodeStatus}>
                    {t.status}
                  </Status>
                ))}
            </span>
          ))}
        </nav>
        <div className={s.canvas}>
          <div className={s.page}>
            {page.kicker && <span className={s.kicker}>{page.kicker}</span>}
            <span className={s.pTitle}>{page.title}</span>
            {page.lines.map((l) => (
              <span key={l} className={s.pLine}>
                {l}
              </span>
            ))}
            {page.art && <div className={s.art}>{page.art}</div>}
            {page.blocks && (
              <div className={s.blocks}>
                {page.blocks.map((b) => (
                  <span key={b} className={s.block}>
                    {b}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className={s.panel}>
          <span className={s.panelHead}>
            <Icon name="gear" size={13} />
            Page settings
          </span>
          {fields.map((f) => (
            <div key={f.k} className={s.field}>
              <span className={s.fk}>{f.k}</span>
              <span className={`${s.input} ${f.at !== undefined ? m.mark : ""}`} data-mono={f.mono ? "" : undefined} style={f.at !== undefined ? at(f.at, 500, { "--mark-from": "#fff", "--mark-line-from": "#c3c4c7" }) : undefined} data-changed={f.at !== undefined ? "" : undefined} {...(f.at !== undefined ? cue(f.at - 260) : {})}>
                {f.to !== undefined && f.at !== undefined ? (
                  <span className={s.swapBox}>
                    <span className={m.out} style={at(f.at)}>
                      {f.v}
                    </span>
                    <span className={m.swap} style={at(f.at + 60)}>
                      {f.to}
                    </span>
                  </span>
                ) : (
                  f.v
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
