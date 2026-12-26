import type { ReactNode } from "react";
import o from "@/components/optic/optic.module.css";
import { keepWhole } from "@/components/optic/whole";

export { keepWhole };

/** The line break ends a headline for the eye; the period is there for speech and for a copy of the text. */
export function sentence(t: string): ReactNode {
  const words = t.trim();
  if (!words.endsWith(".") || words.endsWith("..")) return keepWhole(t);
  return (
    <>
      {keepWhole(words.slice(0, -1))}
      <span className="sr-only">
        <span>.</span>
      </span>
    </>
  );
}

/**
 * A long first paragraph in two: what the opening says beside its picture
 * (whole sentences, fifty letters or more), and what is read with the film.
 */
export function inTwo(text: string, most = 200): { first: string; rest?: string } {
  const end = text.length > most ? text.slice(50).search(/(?<!\b(?:vs|U\.S|Dr|Mr|St|Co|Inc))[.?!] (?=[A-Z“])/) : -1;
  return end < 0 ? { first: text } : { first: text.slice(0, 51 + end), rest: text.slice(52 + end) };
}

/** A phrase that stays on one line, in any heading. */
export function Whole({ children }: { children: ReactNode }) {
  return <span className={o.whole}>{children}</span>;
}
