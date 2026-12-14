/*
 * Ascervon Composer · source emitters · MIT licence · Copyright (c) 2026 Ascervon
 *
 * The only functions allowed to put a value into generated source. Templates
 * in the registry never interpolate a raw value: strings go through `lit`
 * (a JSON string literal, which escapes quotes, backslashes, line breaks and
 * every control character), numbers through `num`, colours through `hex`.
 * Nothing generated is ever evaluated in the browser.
 */

import { HEX } from "./tokens";

/** A JavaScript string literal for any visitor string. Also escapes "<" so a literal can never close a tag in any context. */
export function lit(s: string): string {
  return JSON.stringify(String(s))
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/** A finite number literal, rounded to a fixed precision. Throws on anything else, so a bug cannot emit NaN or code. */
export function num(n: number, digits = 3): string {
  if (typeof n !== "number" || !Number.isFinite(n)) throw new Error("composer: non-finite number in template");
  return String(Math.round(n * 10 ** digits) / 10 ** digits);
}

/** A colour literal: only #rrggbb passes. */
export function hex(h: string): string {
  if (!HEX.test(h)) throw new Error("composer: invalid colour in template");
  return `"${h}"`;
}

/** An identifier from the registry itself (never visitor input). */
export function ident(s: string): string {
  if (!/^[A-Za-z_][\w]*$/.test(s)) throw new Error("composer: invalid identifier in template");
  return s;
}

/** Indent every line of a block. */
export const indent = (block: string, by: number) =>
  block
    .split("\n")
    .map((l) => (l ? " ".repeat(by) + l : l))
    .join("\n");
