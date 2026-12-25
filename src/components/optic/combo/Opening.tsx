"use client";

import { Fragment, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Crumbs, Room } from "../Optic";
import { Light } from "./Light";
import o from "../optic.module.css";
import s from "./opening.module.css";

type Lang = "en" | "es";
const LANGS: { key: Lang; name: string }[] = [
  { key: "en", name: "English" },
  { key: "es", name: "Español" },
];

type Props = {
  trail: { name: string; path: string }[];
  start: string;
  note: { from: string; day: string; text: string };
  /** The two sheets of each edition: the one behind, then the one in front. */
  en: ReactNode[];
  es: ReactNode[];
};

const SHEETS = ["back", "front"] as const;

/** The title in the lines it is meant to be read in, so it stands still when its font arrives. */
const TITLE = ["Law firm website", "design for the client", "reading at midnight"];

export function Opening({ trail, start, note, en, es }: Props) {
  const [lang, setLang] = useState<Lang>("en");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (e: KeyboardEvent, i: number) => {
    const to = { ArrowRight: (i + 1) % 2, ArrowLeft: (i + 1) % 2, Home: 0, End: 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setLang(LANGS[to].key);
    tabs.current[to]?.focus();
  };

  return (
    <Room ground="void" bleed className={s.place}>
      <div className={s.words}>
        <Crumbs trail={trail} />
        <h1 className={o.display}>
          {TITLE.map((line, i) => (
            <Fragment key={line}>
              {i ? " " : null}
              <span>{line}</span>
            </Fragment>
          ))}
        </h1>
        <p className={`${o.lede} ${s.lede}`}>People seldom call a lawyer cold. They read the practice page and the attorney’s bio first, usually on a phone and often late at night. We design and build both, and the form that comes after them.</p>
        <div className={`${o.actions} ${s.actions}`}>
          <Button href={start} size="lg" arrow>
            Start a project
          </Button>
        </div>
        <p className={`${o.fine} ${s.example}`}>Ivelstone is an example firm.</p>
      </div>

      <div className={s.stage} data-stage="">
        <div className={s.scene}>
          <Light hour="night" className={s.light} first />
          <div className={s.sheets}>
            {LANGS.map((l) => (
              <div key={l.key} role="tabpanel" id={`open-${l.key}`} aria-labelledby={`open-tab-${l.key}`} lang={l.key} data-on={lang === l.key ? "" : undefined} inert={lang !== l.key} className={s.panel}>
                {(l.key === "en" ? en : es).map((sheet, i) => (
                  <div key={SHEETS[i]} className={s.sheet} data-at={SHEETS[i]}>
                    {sheet}
                  </div>
                ))}
              </div>
            ))}
            <a href="#wall" className={s.note}>
              <span className={s.noteText}>{note.text}</span>
              <span className={s.noteBy}>
                {note.from}, {note.day}
              </span>
            </a>
          </div>
          <div role="tablist" aria-label="Read the site in" className={s.langs}>
            {LANGS.map((l, i) => (
              <button
                key={l.key}
                ref={(n) => {
                  tabs.current[i] = n;
                }}
                type="button"
                role="tab"
                id={`open-tab-${l.key}`}
                aria-controls={`open-${l.key}`}
                aria-selected={lang === l.key}
                tabIndex={lang === l.key ? 0 : -1}
                lang={l.key}
                onClick={() => setLang(l.key)}
                onKeyDown={(e) => move(e, i)}
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Room>
  );
}
