import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import k from "../../screen-kit/kit.module.css";
import s from "./letters.module.css";

/*
 * Branding for a firm: the documents are the brand. A proposal cover, an
 * engagement letter and a memo laid out in one system, the serif, the
 * oxblood rule, the margins; the pointer brings the proposal forward, as
 * a partner would before a pitch. Wexcombe is fictional.
 */

export function Letters() {
  return (
    <div className={s.desk}>
      <div className={s.fan}>
        <div className={`${s.doc} ${s.memo} ${m.rise}`} style={at(150)}>
          <p className={s.mark}>Wexcombe</p>
          <p className={s.kind}>Memo</p>
          <p className={s.docTitle}>Year-end planning: what to decide before December 31</p>
          <span className={s.lines} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
        </div>
        <div className={`${s.doc} ${s.letter} ${m.rise}`} style={at(300)}>
          <p className={s.mark}>Wexcombe</p>
          <p className={s.kind}>Engagement letter</p>
          <p className={s.docTitle}>Research credit study, tax years 2024 to 2026</p>
          <span className={s.lines} aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className={s.sign}>Signature</span>
        </div>
        <div className={`${s.doc} ${s.proposal} ${m.rise}`} style={at(450)} {...cue(1500)}>
          <div className={`${s.lift} ${m.press}`} style={at(1500)}>
            <p className={s.markLight}>Wexcombe</p>
            <span className={s.rule} />
            <p className={s.propTitle}>A proposal for a fractional CFO</p>
            <p className={s.propFor}>Prepared for the owners · March 2027</p>
          </div>
        </div>
      </div>
      <aside className={`${s.spec} ${m.rise}`} style={at(700)}>
        <p className={k.label}>The system</p>
        <p className={s.face}>Newsreader</p>
        <p className={s.specLine}>One serif for letters, memos and the site</p>
        <span className={s.swatches} aria-hidden="true">
          <span style={{ background: "#6e2a26" }} />
          <span style={{ background: "#2b2421" }} />
          <span style={{ background: "#efe8de" }} />
        </span>
        <p className={s.specLine}>Oxblood for the rule and the name, never for body text</p>
      </aside>
    </div>
  );
}
