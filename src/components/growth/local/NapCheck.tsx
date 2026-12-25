"use client";

import { useState, type CSSProperties, type ChangeEvent } from "react";
import { Field } from "@/components/optic/controls";
import o from "@/components/optic/optic.module.css";
import s from "./nap.module.css";

/*
 * "Do your listings agree?": the visitor's name, address and phone as two
 * listings show them, compared the way a search engine reads them. Each
 * field is normalized (case, punctuation, "&" and "and", LLC and Inc.,
 * Street and St, Suite and #, North and N, the phone's digits) and then
 * called the same, the same but written differently, or different. Worked
 * out in the page; nothing is sent anywhere. The two listings lie side by
 * side as index cards, and what differs is marked by hand on the second. It starts on an example the
 * visitor can overwrite.
 */

type Nap = { name: string; address: string; phone: string };
const A: Nap = { name: "Tervale Plumbing & Air", address: "4120 N Quillmar Pkwy, Suite 120, Phoenix, AZ 85016", phone: "(602) 555-0148" };
const B: Nap = { name: "Tervale Plumbing and Air LLC", address: "4120 North Quillmar Parkway #120, Phoenix AZ 85016", phone: "602.555.0119" };

const WORDS: Record<string, string> = {
  st: "street", str: "street", ave: "avenue", av: "avenue", rd: "road", blvd: "boulevard", dr: "drive", ln: "lane", ct: "court", pl: "place", pkwy: "parkway", hwy: "highway", cir: "circle", ter: "terrace",
  n: "north", s: "south", e: "east", w: "west", ne: "northeast", nw: "northwest", se: "southeast", sw: "southwest",
  ste: "suite", unit: "suite", apt: "suite", rm: "suite", fl: "floor",
};
const BUSINESS = new Set(["llc", "inc", "co", "corp", "company", "ltd", "the", "pllc", "pc"]);

const tokens = (v: string) =>
  v
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/#\s*/g, " suite ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const normName = (v: string) => tokens(v).filter((w) => !BUSINESS.has(w)).join(" ");
const normAddress = (v: string) =>
  tokens(v)
    .map((w) => WORDS[w] ?? w)
    .join(" ")
    .replace(/\b(\d{5})\d{4}\b/, "$1");
const normPhone = (v: string) => v.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");

type Verdict = { tone: "same" | "styled" | "diff" | "empty"; label: string; why: string };

function judge(field: keyof Nap, a: string, b: string): Verdict {
  if (!a.trim() || !b.trim()) return { tone: "empty", label: "Fill in both", why: "" };
  if (a.trim() === b.trim()) return { tone: "same", label: "Identical", why: "Nothing to change." };
  const n = field === "name" ? normName : field === "address" ? normAddress : normPhone;
  if (n(a) === n(b)) {
    const why =
      field === "phone"
        ? "Same number, formatted differently. Fine as it is."
        : field === "name"
          ? "Reads as the same business. Use the exact name from your profile everywhere."
          : "Same place, abbreviated differently. One spelling everywhere is tidier.";
    return { tone: "styled", label: "Same, written differently", why };
  }
  const why =
    field === "phone"
      ? "A different number. Customers will call it, and it splits the signals that tie the listings together."
      : field === "name"
        ? "A different name. Correct this listing to match the profile."
        : "A different address. If you moved, this listing still sends people to the old one.";
  return { tone: "diff", label: "Different", why };
}

const FIELDS = ["name", "address", "phone"] as const;

/** One listing on an index card. A field that differs from the other card is ringed, one that is only written differently is underlined. */
function Card({ title, v, set, marks }: { title: string; v: Nap; set: (v: Nap) => void; marks?: Verdict["tone"][] }) {
  return (
    <fieldset className={s.card}>
      <legend>{title}</legend>
      {FIELDS.map((k, i) => {
        const on = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ ...v, [k]: e.target.value });
        const tone = marks?.[i];
        return (
          <div key={k} className={s.line} style={{ "--len": Math.min(30, Math.max(6, v[k].length)) } as CSSProperties}>
            <Field label={k === "name" ? "Business name" : k === "address" ? "Address" : "Phone"}>
              {/* An address is read whole, against the other one: its field wraps rather than cut it. */}
              {(id) => (k === "address" ? <textarea id={id} rows={2} value={v[k]} onChange={on} autoComplete="off" spellCheck={false} /> : <input id={id} value={v[k]} onChange={on} autoComplete="off" spellCheck={false} />)}
            </Field>
            {tone === "diff" && (
              <svg className={s.ring} viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
                <path d="M34 9C78 1 150 2 178 13c25 10 24 29-8 38-40 11-116 11-150-1C-6 41 0 20 30 11c22-7 62-8 96-6" />
              </svg>
            )}
            {tone === "styled" && (
              <svg className={s.under} viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 6c30-5 58 2 92-1s70-2 104 1" />
              </svg>
            )}
          </div>
        );
      })}
    </fieldset>
  );
}

export function NapCheck() {
  const [a, setA] = useState(A);
  const [b, setB] = useState(B);
  const fields = FIELDS.map((k) => ({ k, v: judge(k, a[k], b[k]) }));
  const diffs = fields.filter((f) => f.v.tone === "diff").length;
  return (
    <div className={s.check}>
      <div className={s.cards}>
        <Card title="As your Business Profile has it" v={a} set={setA} />
        <Card title="As another listing has it" v={b} set={setB} marks={fields.map((f) => f.v.tone)} />
      </div>
      <div className={s.result}>
        <div aria-live="polite" className={s.read}>
          <p className={o.title}>
            {fields.some((f) => f.v.tone === "empty") ? "Fill in both listings to compare them" : diffs ? diffs === 1 ? "One field needs correcting on that listing" : `${diffs} fields need correcting on that listing` : "These listings agree"}
          </p>
          <ul role="list">
            {fields.map(({ k, v }) => (
              <li key={k} data-tone={v.tone}>
                <span className={s.name}>{k === "name" ? "Name" : k === "address" ? "Address" : "Phone"}</span>
                <span>
                  <b>{v.label}</b> {v.why}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className={o.small}>
          Nothing you type leaves this page.{" "}
          <button
            type="button"
            className={o.link}
            onClick={() => {
              setA({ name: "", address: "", phone: "" });
              setB({ name: "", address: "", phone: "" });
            }}
          >
            Clear
          </button>
        </p>
      </div>
    </div>
  );
}
