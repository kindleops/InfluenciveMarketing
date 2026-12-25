"use client";

import { useState } from "react";
import { Segments } from "../controls";
import o from "../optic.module.css";
import s from "./concept.module.css";

const FOUND = ["Save", "Submit", "OK", "Apply changes", "Update", "Done", "Confirm", "Save & close", "Finish", "Go", "Keep", "Accept", "Save draft", "Store"];
const STATES = [
  { key: "rest", label: "Ready" },
  { key: "hover", label: "Under the pointer" },
  { key: "focus", label: "Reached by keyboard" },
  { key: "busy", label: "Saving" },
  { key: "off", label: "Nothing to save" },
];
const VIEWS = [
  { key: "found", label: "As found" },
  { key: "one", label: "One component" },
] as const;

export function Buttons() {
  const [view, setView] = useState<"found" | "one">("found");
  return (
    <div className={s.buttons}>
      <div className={o.wrap}>
        <Segments label="The buttons" options={VIEWS} value={view} onChange={setView} />
      </div>
      <div className={s.wallBox} data-view={view}>
        <div className={s.found} role="img" aria-label={`Fourteen buttons in fourteen styles: ${FOUND.join(", ")}`} aria-hidden={view !== "found"}>
          {FOUND.map((t, i) => (
            <span key={t} data-b={i + 1}>
              {t}
            </span>
          ))}
        </div>
        <div className={s.one} aria-hidden={view !== "one"}>
          <span className={s.the}>Save</span>
          <ul role="list">
            {STATES.map((x) => (
              <li key={x.key}>
                <span className={s.the} data-state={x.key} aria-hidden="true">
                  {x.key === "busy" ? "Saving" : "Save"}
                </span>
                {x.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
