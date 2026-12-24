"use client";

import { useId, useState, type ChangeEvent } from "react";
import t from "../tool.module.css";
import s from "./nap.module.css";

/*
 * "Do your listings agree?": the visitor's name, address and phone as two
 * listings show them, compared the way a search engine reads them. Each
 * field is normalized (case, punctuation, "&" and "and", LLC and Inc.,
 * Street and St, Suite and #, North and N, the phone's digits) and then
 * called the same, the same but written differently, or different. Worked
 * out in the page; nothing is sent anywhere. It starts on an example the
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

function Column({ title, v, set }: { title: string; v: Nap; set: (v: Nap) => void }) {
  const id = useId();
  return (
    <fieldset className={s.col}>
      <legend className={s.legend}>{title}</legend>
      {(["name", "address", "phone"] as const).map((k) => {
        const props = {
          id: `${id}-${k}`,
          value: v[k],
          onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set({ ...v, [k]: e.target.value }),
          autoComplete: "off",
          spellCheck: false,
        };
        return (
          <label key={k} className={s.input} htmlFor={props.id}>
            <span>{k === "name" ? "Business name" : k === "address" ? "Address" : "Phone"}</span>
            {/* An address is read whole, against the other one: its field wraps rather than cut it. */}
            {k === "address" ? <textarea rows={2} {...props} /> : <input {...props} />}
          </label>
        );
      })}
    </fieldset>
  );
}

export function NapCheck() {
  const [a, setA] = useState(A);
  const [b, setB] = useState(B);
  const fields = (["name", "address", "phone"] as const).map((k) => ({ k, v: judge(k, a[k], b[k]) }));
  const diffs = fields.filter((f) => f.v.tone === "diff").length;
  return (
    <div className={t.frame}>
      <div className={t.bar}>
        <span className={t.barTitle}>Listing check</span>
        <span className={t.barNote}>Nothing you type leaves this page</span>
        <button
          type="button"
          className={t.reset}
          onClick={() => {
            setA({ name: "", address: "", phone: "" });
            setB({ name: "", address: "", phone: "" });
          }}
        >
          Clear
        </button>
      </div>
      <div className={s.cols}>
        <Column title="As your Business Profile has it" v={a} set={setA} />
        <Column title="As another listing has it" v={b} set={setB} />
      </div>
      <div className={s.result} aria-live="polite">
        <p className={s.verdict} data-tone={diffs ? "diff" : "same"}>
          {fields.some((f) => f.v.tone === "empty") ? "Fill in both listings to compare them." : diffs ? diffs === 1 ? "One field needs correcting on that listing." : `${diffs} fields need correcting on that listing.` : "These listings agree."}
        </p>
        <ul className={s.rows} role="list">
          {fields.map(({ k, v }) => (
            <li key={k} className={s.row} data-tone={v.tone}>
              <span className={s.field}>{k === "name" ? "Name" : k === "address" ? "Address" : "Phone"}</span>
              <span className={s.label}>{v.label}</span>
              <span className={s.why}>{v.why}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
