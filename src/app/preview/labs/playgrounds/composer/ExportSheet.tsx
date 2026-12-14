"use client";

import { forwardRef, useId, useMemo } from "react";
import { EXPORT_FILE, exportRequirements, exportSource, installCommands } from "@/labs/composer/export";
import type { FontSource } from "@/labs/composer/Hero";
import { findPart, SLOTS } from "@/labs/composer/registry";
import type { Composition } from "@/labs/composer/schema";
import { labsFile } from "@/labs/static-path";
import { Segments } from "./controls";
import type { Check } from "./Inspector";
import s from "./composer.module.css";

/* The export sheet: a native modal dialog (focus kept inside, Escape
   closes, focus returns to the button that opened it). Four steps in the
   order a developer needs them: install, fonts, requirements, the file. */

export type Manifest = Record<string, { title: string; version: string; license: string; files: string[]; dependencies: string[] }>;

type Props = {
  doc: Composition;
  fonts: FontSource;
  setFonts: (f: FontSource) => void;
  manifest: Manifest;
  shareUrl: string;
  copy: (text: string, done: string) => void;
  download: (source: string) => void;
  onClose: () => void;
  /** The workspace's current message; announced from here while the sheet is open, since the page behind is inert. */
  status: string;
  /** Open warnings, repeated at the top of the sheet with their fixes. */
  warnings: Check[];
  runFix: (id: "accent" | "fit") => void;
};

function Code({ source, label }: { source: string; label: string }) {
  const lines = source.split("\n");
  return (
    <pre className={s.codeView} tabIndex={0} aria-label={label}>
      <code>
        {lines.map((l, i) => {
          const t = l.trimStart();
          const kind = t.startsWith("/*") || t.startsWith("*") || t.startsWith("//") ? "comment" : t.startsWith("import") || t.startsWith("export") || t.startsWith('"use client"') ? "key" : undefined;
          return (
            <span key={i} className={s.codeLine} data-kind={kind}>
              {l || " "}
              {"\n"}
            </span>
          );
        })}
      </code>
    </pre>
  );
}

export const ExportSheet = forwardRef<HTMLDialogElement, Props>(function ExportSheet({ doc, fonts, setFonts, manifest, shareUrl, copy, download, onClose, status, warnings, runFix }, ref) {
  const id = useId();
  const source = useMemo(() => exportSource(doc, { fonts }), [doc, fonts]);
  const install = useMemo(() => installCommands(doc), [doc]);
  const reqs = exportRequirements(doc, { fonts });
  const bytes = new TextEncoder().encode(source).length;
  const parts = SLOTS.map((x) => ({ slot: x.label, part: findPart(x.id, doc.parts[x.id].type)?.label ?? doc.parts[x.id].type }));

  return (
    <dialog ref={ref} className={s.sheet} aria-labelledby={`${id}-title`} onClose={onClose}>
      <div className={s.sheetInner}>
        <header className={s.sheetHead}>
          <div>
            <p className={s.kicker}>Export · experimental beta</p>
            <h2 id={`${id}-title`} className={s.sheetTitle}>
              {EXPORT_FILE}
            </h2>
            <p className={s.sheetLede}>One React file for one hero section. It installs four Labs components or fewer, and nothing else. Review it before you ship it, as you would any generated code.</p>
          </div>
          <form method="dialog">
            <button type="submit" className={s.close} aria-label="Close export">
              <span aria-hidden="true">×</span>
            </button>
          </form>
        </header>

        <p className={s.sheetStatus} role="status">
          {status}
        </p>

        {warnings.length ? (
          <section className={s.sheetWarn} aria-label="Before you export">
            <h3>Before you export</h3>
            <ul>
              {warnings.map((w) => (
                <li key={w.text}>
                  {w.text}
                  {w.action ? (
                    <button type="button" className={s.fix} onClick={() => runFix(w.action!.id)}>
                      {w.action.label}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <ul className={s.partsList} aria-label="What the file contains">
          {parts.map((p) => (
            <li key={p.slot}>
              <span>{p.slot}</span>
              {p.part}
            </li>
          ))}
        </ul>

        <section className={s.step} aria-labelledby={`${id}-s1`}>
          <h3 id={`${id}-s1`}>
            <span aria-hidden="true">1</span> Install the components
          </h3>
          <table className={s.deps}>
            <caption className={s.sr}>Components the file imports</caption>
            <thead>
              <tr>
                <th scope="col">Component</th>
                <th scope="col">Version</th>
                <th scope="col">Licence</th>
                <th scope="col">Files the CLI writes</th>
              </tr>
            </thead>
            <tbody>
              {install.slugs.map((slug) => {
                const m = manifest[slug];
                return (
                  <tr key={slug}>
                    <th scope="row">
                      {m?.title ?? slug}
                      <a className={s.itemLink} href={labsFile(`r/${slug}.json`)} download>
                        {slug}.json
                      </a>
                    </th>
                    <td>{m?.version ?? "unknown"}</td>
                    <td>{m?.license ?? "MIT"}</td>
                    <td>
                      {(m?.files ?? []).map((f) => (
                        <code key={f}>{f}</code>
                      ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className={s.stepNote}>
            npm packages: none beyond React and Next.js. Each item declares an empty dependency list{Object.values(manifest).some((m) => m.dependencies.length) ? ", except where listed" : ""}.
          </p>
          <p className={s.stepNote}>Download the item files above into your project folder, then run:</p>
          <div className={s.cmd}>
            <pre tabIndex={0} aria-label="Install commands">
              <code>{install.local.join("\n")}</code>
            </pre>
            <button type="button" className={s.secondary} onClick={() => copy(install.local.join("\n"), "Install commands copied.")}>
              Copy commands
            </button>
          </div>
          <details className={s.planned}>
            <summary>Planned: install from the registry address</summary>
            <p className={s.stepNote}>Not published yet, so these do not work today.</p>
            <pre tabIndex={0} aria-label="Planned registry commands">
              <code>{install.remote.join("\n")}</code>
            </pre>
          </details>
        </section>

        <section className={s.step} aria-labelledby={`${id}-s2`}>
          <h3 id={`${id}-s2`}>
            <span aria-hidden="true">2</span> Choose how fonts load
          </h3>
          <Segments<FontSource>
            label="Fonts"
            variant="list"
            options={[
              { v: "google", label: "Google Fonts at build", note: "next/font/google downloads Archivo once during next build and serves it from your app. The build needs network." },
              { v: "system", label: "System fonts", note: "Nothing is downloaded and the build works offline. The width axis only moves where the system face has one." },
            ]}
            value={fonts}
            onChange={setFonts}
            hint="The preview follows this choice, so you see what the file will render."
          />
        </section>

        <section className={s.step} aria-labelledby={`${id}-s3`}>
          <h3 id={`${id}-s3`}>
            <span aria-hidden="true">3</span> Requirements
          </h3>
          <dl className={s.reqs}>
            {reqs.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.step} aria-labelledby={`${id}-s4`}>
          <h3 id={`${id}-s4`}>
            <span aria-hidden="true">4</span> Add the file
          </h3>
          <p className={s.stepNote}>
            The generated file is provided under the MIT No Attribution licence (MIT-0): use it without credit. The components it imports keep their MIT licence.
          </p>
          <p className={s.stepNote}>
            Save it in your components folder and render <code>&lt;ComposedHero /&gt;</code> at the top of a page. {source.split("\n").length} lines, {(bytes / 1024).toFixed(1)} KB.
          </p>
          <div className={s.actions}>
            <button type="button" className={s.primary} onClick={() => download(source)}>
              Download {EXPORT_FILE}
            </button>
            <button type="button" className={s.secondary} onClick={() => copy(source, "React source copied.")}>
              Copy source
            </button>
          </div>
          <Code source={source} label={`${EXPORT_FILE} source`} />
        </section>

        <section className={s.step} aria-labelledby={`${id}-s5`}>
          <h3 id={`${id}-s5`}>Share this composition</h3>
          <p className={s.stepNote}>The link holds the whole composition. Nothing is stored anywhere else.</p>
          <div className={s.share}>
            <label htmlFor={`${id}-link`} className={s.sr}>
              Share link
            </label>
            <input id={`${id}-link`} type="text" readOnly value={shareUrl} onFocus={(e) => e.currentTarget.select()} />
            <button type="button" className={s.secondary} onClick={() => copy(shareUrl, "Share link copied.")}>
              Copy link
            </button>
          </div>
        </section>
      </div>
    </dialog>
  );
});
