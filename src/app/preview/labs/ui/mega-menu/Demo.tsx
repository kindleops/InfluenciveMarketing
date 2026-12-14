"use client";

import { MegaMenu, type MegaLink } from "@/labs/ui/mega-menu/MegaMenu";
import { LinkDrawing } from "./drawings";
import { SECTIONS } from "./site";
import { useUrlState } from "../../_site/url-state";
import { PreviewStage } from "../../_site/stage/PreviewStage";
import { installed, literal } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import s from "./demo.module.css";

/* Developer mode: the fictional Datumvale navigation on the shared stage,
   open on Platform, every link with its own drawing (drawings.tsx). Phone
   width narrows the stage below 900 px, so the component's container query
   switches it to the phone sheet, opened with the drawing on top
   (sheetPreview). The light environment is the paper theme, set through the
   --a-* tokens. Example data. */

function Plate({ link }: { link: MegaLink }) {
  return (
    <figure className={s.plate}>
      <div className={s.drawingFrame}>
        <LinkDrawing href={link.href} className={s.drawing} />
      </div>
      <figcaption>
        <b>{link.label}</b>
        {link.note ? <span>{link.note}</span> : null}
      </figcaption>
    </figure>
  );
}

export function Demo() {
  const stage = useStage();
  const [st, set, resetSettings] = useUrlState({ preview: true });
  const jsx = [
    "<MegaMenu",
    '  label="Main"',
    '  brand={<a href="/">Datumvale</a>}',
    "  sections={SECTIONS}",
    '  currentId="platform"',
    ...(st.preview ? ["  renderPreview={(link) => <Plate link={link} />}"] : []),
    '  utilities={<a href="#start">Start a survey</a>}',
    "/>",
  ].join("\n");

  const controls = (
    <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the menu">
      <label className={s.check}>
        <input type="checkbox" checked={st.preview} onChange={(e) => set("preview", e.target.checked)} /> Preview pane
      </label>
      <p className={s.hint}>Each link draws its own small plate in the preview pane: hover or focus a link to change it.</p>
      <p className={s.hint}>
        Keyboard: arrows move between sections, Down enters a panel, Escape closes it and returns to its button. Tab out of the menu and the panel closes.
      </p>
    </form>
  );

  return (
    <div className={s.wrap}>
      <PreviewStage
        stage={stage}
        label="Mega-menu, live preview"
        slug="mega-menu"
        component="MegaMenu"
        themes
        code={jsx}
        controls={controls}
        align="stretch"
        onReset={resetSettings}
        phoneNote="Below 900 px of its own width the menu becomes a full-height sheet with accordion sections. This is a container query, so the stage's width decides, not the window's."
        example={() => ({
          title: "Mega-menu",
          slug: "mega-menu",
          component: "MegaMenu",
          imports: [`import type { CSSProperties } from "react";`, `import { MegaMenu, type MegaLink, type MegaSection } from "${installed("mega-menu", "MegaMenu")}";`],
          before: [
            stage.env === "light"
              ? 'const theme = { background: "#f3f2ee", color: "#16181a", minHeight: 480, padding: "0 24px", "--a-field": "#f3f2ee", "--a-ink": "#16181a", "--a-ink-2": "#55534e", "--a-line": "rgba(22, 24, 26, 0.14)", "--a-accent": "#2140d8" } as CSSProperties;'
              : 'const theme: CSSProperties = { background: "#0d0e11", color: "#eceae6", minHeight: 480, padding: "0 24px" };',
            "",
            "/* Example data: a fictional company. */",
            `const SECTIONS: MegaSection[] = ${literal(SECTIONS)};`,
            "",
            "function Plate({ link }: { link: MegaLink }) {",
            "  return (",
            '    <p style={{ margin: 0 }}>',
            "      <b>{link.label}</b> {link.note}",
            "    </p>",
            "  );",
            "}",
          ].join("\n"),
          jsx: [
            "<div style={theme}>",
            ...jsx.split("\n").map((l) => `  ${l}`),
            "</div>",
          ].join("\n"),
        })}
      >
        <div className={s.stage}>
          <MegaMenu
            label="Example navigation"
            brand={
              <a href="#top" className={s.brand}>
                Datumvale
              </a>
            }
            sections={SECTIONS}
            currentId="platform"
            defaultOpen="platform"
            defaultSheetOpen
            defaultSheetSection="platform"
            sheetPreview={st.preview}
            lockScroll={false}
            renderPreview={st.preview ? (l) => <Plate link={l} /> : undefined}
            utilities={
              <a href="#start" className={s.cta}>
                Start a survey
              </a>
            }
          />
          <div className={s.page}>
            <p className={s.kicker}>Datumvale · fictional company · example data</p>
            <p className={s.hero}>Every building, measured once and kept true.</p>
          </div>
        </div>
      </PreviewStage>
    </div>
  );
}
