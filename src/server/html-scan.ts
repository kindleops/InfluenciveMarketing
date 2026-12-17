/**
 * A lenient, single-pass HTML scanner for the public website audit
 * (src/server/audit.ts, src/server/audit-findings.ts).
 *
 * It reads markup the way browsers tolerate it: attribute values double
 * quoted, single quoted, unquoted or absent (`<img alt>`, `<meta
 * name=viewport content=width=device-width>`), any case, comments skipped,
 * script, style, textarea and title read as raw text. It is not a full HTML
 * parser: it keeps only what the audit asks about.
 *
 * Every step moves forward through the input and never re-reads it, so the
 * cost grows linearly with the length of the page, and only the first
 * SCAN_MAX_CHARS characters are read at all.
 */

/** How much of a page the audit reads. Enough for the head and the top of any real homepage. */
export const SCAN_MAX_CHARS = 300_000;
const MAX_TAGS = 20_000;
const MAX_TEXT = 60_000;
const ELEMENT_TEXT = 300;
const RAW_CLIP = 400;

export type Tag = {
  /** Lower case. */
  name: string;
  /** Lower-case names; "" for a bare attribute; the first occurrence wins, as in browsers. */
  attrs: Record<string, string>;
  /** The tag as written, clipped. */
  raw: string;
};
export type Anchor = { tag: Tag; text: string; raw: string; imgAlt: boolean; ariaInside: boolean };
export type ScannedPage = {
  /** True when the page was longer than what was read, or had more tags than were kept. */
  truncated: boolean;
  /** Every start tag, in document order. */
  tags: Tag[];
  title: { text: string; raw: string } | null;
  headings: { level: number; text: string }[];
  anchors: Anchor[];
  buttons: { tag: Tag; text: string; raw: string }[];
  inputs: { tag: Tag; inLabel: boolean }[];
  /** application/ld+json blocks. */
  ldJson: { raw: string; content: string }[];
  /** Visible text (scripts and styles excluded), whitespace collapsed, clipped. */
  text: string;
};

const RAW_TEXT = new Set(["script", "style", "textarea", "title"]);
const closers = new Map<string, RegExp>();
const closer = (name: string) => {
  let r = closers.get(name);
  if (!r) closers.set(name, (r = new RegExp(`</${name}`, "gi")));
  return r;
};

const isSpace = (c: number) => c === 32 || c === 9 || c === 10 || c === 12 || c === 13;
const isAlpha = (c: number) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
const isNameChar = (c: number) => isAlpha(c) || (c >= 48 && c <= 57) || c === 45 || c === 58 || c === 95;

/** Collapses whitespace and non-breaking spaces. */
export const squash = (s: string) => s.replace(/&nbsp;|\u00a0/g, " ").replace(/\s+/g, " ").trim();

type Open = { text: string };

export function scanHtml(input: string): ScannedPage {
  const truncatedInput = input.length > SCAN_MAX_CHARS;
  const html = truncatedInput ? input.slice(0, SCAN_MAX_CHARS) : input;
  const n = html.length;
  const out: ScannedPage = { truncated: truncatedInput, tags: [], title: null, headings: [], anchors: [], buttons: [], inputs: [], ldJson: [], text: "" };
  const textParts: string[] = [];
  let textLen = 0;

  let anchor: (Anchor & { start: number; buf: Open }) | null = null;
  let button: { tag: Tag; start: number; buf: Open } | null = null;
  let heading: { level: number; buf: Open } | null = null;
  let labelDepth = 0;

  const addText = (s: string) => {
    if (anchor && anchor.buf.text.length < ELEMENT_TEXT) anchor.buf.text += s;
    if (button && button.buf.text.length < ELEMENT_TEXT) button.buf.text += s;
    if (heading && heading.buf.text.length < ELEMENT_TEXT) heading.buf.text += s;
    if (textLen < MAX_TEXT) {
      textParts.push(s);
      textLen += s.length;
    }
  };
  const closeAnchor = (end: number) => {
    if (!anchor) return;
    out.anchors.push({ tag: anchor.tag, text: squash(anchor.buf.text), raw: html.slice(anchor.start, Math.min(end, anchor.start + RAW_CLIP)), imgAlt: anchor.imgAlt, ariaInside: anchor.ariaInside });
    anchor = null;
  };
  const closeButton = (end: number) => {
    if (!button) return;
    out.buttons.push({ tag: button.tag, text: squash(button.buf.text), raw: html.slice(button.start, Math.min(end, button.start + RAW_CLIP)) });
    button = null;
  };
  const closeHeading = () => {
    if (!heading) return;
    out.headings.push({ level: heading.level, text: squash(heading.buf.text) });
    heading = null;
  };

  let i = 0;
  while (i < n) {
    const lt = html.indexOf("<", i);
    if (lt < 0) {
      addText(html.slice(i));
      break;
    }
    if (lt > i) addText(html.slice(i, lt));
    i = lt;
    const c1 = html.charCodeAt(i + 1);

    // Comments, doctypes, processing instructions.
    if (c1 === 33 /* ! */ || c1 === 63 /* ? */) {
      const isComment = html.startsWith("<!--", i);
      const end = isComment ? html.indexOf("-->", i + 4) : html.indexOf(">", i + 2);
      i = end < 0 ? n : end + (isComment ? 3 : 1);
      continue;
    }

    // End tags.
    if (c1 === 47 /* / */) {
      let j = i + 2;
      while (j < n && isNameChar(html.charCodeAt(j))) j++;
      const name = html.slice(i + 2, j).toLowerCase();
      const gt = html.indexOf(">", j);
      const end = gt < 0 ? n : gt + 1;
      if (name === "a") closeAnchor(end);
      else if (name === "button") closeButton(end);
      else if (/^h[1-6]$/.test(name)) closeHeading();
      else if (name === "label") labelDepth = Math.max(0, labelDepth - 1);
      i = end;
      continue;
    }

    // Anything else that is not a tag is text.
    if (!isAlpha(c1)) {
      addText("<");
      i++;
      continue;
    }

    // Start tag: name, then attributes.
    const start = i;
    let j = i + 1;
    while (j < n && isNameChar(html.charCodeAt(j))) j++;
    const name = html.slice(i + 1, j).toLowerCase();
    const attrs: Record<string, string> = {};
    for (;;) {
      while (j < n && (isSpace(html.charCodeAt(j)) || html.charCodeAt(j) === 47)) j++;
      if (j >= n) break;
      if (html.charCodeAt(j) === 62 /* > */) {
        j++;
        break;
      }
      const a = j;
      if (html.charCodeAt(j) === 61 /* = */) j++;
      while (j < n) {
        const c = html.charCodeAt(j);
        if (isSpace(c) || c === 47 || c === 62 || c === 61) break;
        j++;
      }
      const attr = html.slice(a, j).toLowerCase();
      while (j < n && isSpace(html.charCodeAt(j))) j++;
      let value = "";
      if (html.charCodeAt(j) === 61) {
        j++;
        while (j < n && isSpace(html.charCodeAt(j))) j++;
        const q = html.charCodeAt(j);
        if (q === 34 || q === 39) {
          const close = html.indexOf(q === 34 ? '"' : "'", j + 1);
          value = html.slice(j + 1, close < 0 ? n : close);
          j = close < 0 ? n : close + 1;
        } else {
          const v = j;
          while (j < n && !isSpace(html.charCodeAt(j)) && html.charCodeAt(j) !== 62) j++;
          value = html.slice(v, j);
        }
      }
      if (attr && !(attr in attrs)) attrs[attr] = value;
    }
    i = j;
    const tag: Tag = { name, attrs, raw: html.slice(start, Math.min(j, start + RAW_CLIP)) };
    if (out.tags.length >= MAX_TAGS) {
      out.truncated = true;
      break;
    }
    out.tags.push(tag);

    if (anchor && ("aria-label" in attrs || "aria-labelledby" in attrs)) anchor.ariaInside = true;
    if (name === "a") {
      closeAnchor(start);
      anchor = { tag, text: "", raw: "", imgAlt: false, ariaInside: false, start, buf: { text: "" } };
    } else if (name === "img") {
      if (anchor && (attrs.alt ?? "").trim()) anchor.imgAlt = true;
    } else if (name === "button") {
      closeButton(start);
      button = { tag, start, buf: { text: "" } };
    } else if (/^h[1-6]$/.test(name)) {
      closeHeading();
      heading = { level: Number(name[1]), buf: { text: "" } };
    } else if (name === "label") labelDepth++;
    else if (name === "input" || name === "select" || name === "textarea") out.inputs.push({ tag, inLabel: labelDepth > 0 });

    // Raw text: read to the matching end tag in one step.
    if (RAW_TEXT.has(name)) {
      const r = closer(name);
      r.lastIndex = i;
      const m = r.exec(html);
      const contentEnd = m ? m.index : n;
      const content = html.slice(i, contentEnd);
      const gt = m ? html.indexOf(">", contentEnd) : -1;
      i = gt < 0 ? n : gt + 1;
      // The first <title> outside a link is the document's; an <svg><title> names its graphic, so it counts as text.
      if (name === "title" && !out.title && !anchor && !button) out.title = { text: squash(content), raw: html.slice(start, Math.min(i, start + RAW_CLIP)) };
      else if (name === "title") addText(` ${content} `);
      else if (name === "script" && (attrs.type ?? "").toLowerCase().includes("application/ld+json")) out.ldJson.push({ raw: html.slice(start, Math.min(i, start + RAW_CLIP)), content });
      else if (name === "textarea") addText(content);
    }
  }
  closeAnchor(n);
  closeButton(n);
  closeHeading();
  out.text = squash(textParts.join(" "));
  return out;
}

/* ---- Lookups the audit uses ------------------------------------------- */

export const tagsNamed = (p: ScannedPage, name: string) => p.tags.filter((t) => t.name === name);

/** The first <meta> whose name or property equals `key` (case-insensitive). */
export function metaTag(p: ScannedPage, key: string): Tag | null {
  const k = key.toLowerCase();
  for (const t of p.tags) if (t.name === "meta" && ((t.attrs.name ?? "").toLowerCase() === k || (t.attrs.property ?? "").toLowerCase() === k)) return t;
  return null;
}

/** The first <link> whose rel includes `rel`. */
export function linkRel(p: ScannedPage, rel: string): Tag | null {
  for (const t of p.tags) if (t.name === "link" && (t.attrs.rel ?? "").toLowerCase().split(/\s+/).includes(rel)) return t;
  return null;
}

export const hasRole = (p: ScannedPage, tagName: string, role: string) => p.tags.some((t) => t.name === tagName || (t.attrs.role ?? "").toLowerCase() === role);
