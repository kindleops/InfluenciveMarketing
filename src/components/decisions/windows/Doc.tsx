import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Face, Icon } from "./ui";
import w from "./win.module.css";
import s from "./doc.module.css";

/*
 * A shared document in suggesting mode: the page with its headings and
 * paragraphs, suggested insertions and deletions arriving in the text, and
 * the comment thread in the margin where the decision is made. The page is
 * complete from the first frame; the edits and the replies are what move.
 */

export type Run = string | { ins: string; at: number } | { del: string; at: number } | { hi: string; at: number; c?: number };
export type Block = { kind: "h1" | "h2" | "p" | "li" | "meta"; runs: Run[] };

export function Doc({
  title,
  app = "Docs",
  mode = "Suggesting",
  blocks,
  comments,
  share,
  roomy,
}: {
  scene?: string;
  title: string;
  app?: string;
  mode?: "Suggesting" | "Editing" | "Viewing";
  blocks: Block[];
  comments: { who: string; color?: string; role?: string; text: string; at: number; reply?: { who: string; color?: string; text: string; at: number }; resolve?: number; anchor?: number }[];
  share?: string;
  /** A short text: set larger in a phone's tall window. */
  roomy?: boolean;
}) {
  return (
    <div className={w.app}>
      <div className={s.top}>
        <span className={s.glyph} aria-hidden="true">
          <Icon name="doc" size={14} stroke={2} />
        </span>
        <span className={s.titleBox}>
          <span className={s.name}>{title}</span>
          <span className={s.app}>{app}</span>
        </span>
        <span className={s.mode}>
          <Icon name={mode === "Suggesting" ? "spark" : mode === "Editing" ? "doc" : "eye"} size={13} />
          {mode}
        </span>
        {share && <span className={s.share}>{share}</span>}
      </div>
      <div className={s.body}>
        <div className={s.page} data-roomy={roomy ? "" : undefined}>
          {blocks.map((b, i) => {
            return (
              <p key={i} className={s[b.kind]}>
                {b.kind === "li" && <span className={s.bullet} aria-hidden="true" />}
                {b.runs.map((r, j) =>
                  typeof r === "string" ? (
                    <span key={j}>{r}</span>
                  ) : "ins" in r ? (
                    <ins key={j} className={`${s.ins} ${m.fade}`} style={at(r.at, 500)}>
                      {r.ins}
                    </ins>
                  ) : "del" in r ? (
                    <del key={j} className={`${s.del} ${m.mark}`} style={at(r.at, 500, { "--mark-from": "transparent", "--mark-ink-from": "#17191d" })}>
                      {r.del}
                    </del>
                  ) : (
                    <mark key={j} className={`${s.hi} ${m.mark}`} data-c={r.c ?? 0} style={at(r.at, 500, { "--mark-from": "transparent" })}>
                      {r.hi}
                    </mark>
                  ),
                )}
              </p>
            );
          })}
        </div>
        <div className={s.margin} data-comments={comments.length ? "" : undefined}>
          {comments.map((c, i) => (
            <div key={i} className={`${s.comment} ${m.rise}`} style={at(c.at)} data-resolved={c.resolve ? "" : undefined}>
              <div className={s.who}>
                <Face who={c.who} color={c.color} />
                <span className={s.whoText}>
                  <span className={s.whoName}>{c.who}</span>
                  {c.role && <span className={s.role}>{c.role}</span>}
                </span>
                {c.resolve && (
                  <span className={`${s.resolve} ${m.mark}`} style={at(c.resolve, 400, { "--mark-from": "#fff", "--mark-ink-from": "#174ea6" })} {...cue(c.resolve - 200)}>
                    <Icon name="check" size={13} stroke={2.2} />
                    <span>Resolved</span>
                  </span>
                )}
              </div>
              <p className={s.text}>{c.text}</p>
              {c.reply && (
                <div className={`${s.reply} ${m.rise}`} style={at(c.reply.at)}>
                  <Face who={c.reply.who} color={c.reply.color} />
                  <p className={s.text}>
                    <span className={s.whoName}>{c.reply.who}</span> {c.reply.text}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
