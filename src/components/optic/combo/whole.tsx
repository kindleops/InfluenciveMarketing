import s from "./findings.module.css";

/**
 * Words that stay on one line: what a hyphen holds together, a citation such as
 * 10-457 or the conflict-check, and the last three of a paragraph, so that none
 * ends on a stub.
 */
export const whole = (text: string) =>
  text.split(/(\d+-\d+|conflict-check|\S+ \S+ \S+$)/).map((x, k) =>
    k % 2 ? (
      <span key={k} className={s.whole}>
        {x}
      </span>
    ) : (
      x
    )
  );
