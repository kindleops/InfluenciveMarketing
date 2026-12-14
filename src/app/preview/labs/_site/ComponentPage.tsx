import type { ReactNode } from "react";
import Link from "next/link";
import verification from "@/content/labs/verification.generated.json";
import measurements from "@/content/labs/measurements.generated.json";
import { LabsChrome } from "./LabsChrome";
import { DocTabs } from "./stage/DocTabs";
import { FavoriteToggle } from "./stage/FavoriteToggle";
import { Related } from "./stage/Related";
import s from "./component-page.module.css";

/* The Ascervon UI component page (docs/labs/09-COMPONENTS.md §1, refined by
   F-14D-REFINE §03). The work comes first: a compact head, then the demo on
   the shared preview stage (_site/stage), then the documentation as tabs,
   then related resources. Every fact comes from the generated registry item,
   the clean-app verification and the bundle measurements, so the page cannot
   drift from what the CLI installs. Demo and tutorial are passed in by the
   route. */

type RegistryFile = { path: string; type: string; target?: string; content: string };
export type RegistryItem = {
  name: string;
  title: string;
  description: string;
  dependencies: string[];
  files: RegistryFile[];
  categories?: string[];
  meta: {
    code: string;
    version: string;
    license: string;
    collection: string;
    family: string;
    sourceGzipBytes: number;
    sourceSha256: string;
    budget?: { jsKbGzipDeclared?: number; gpu?: boolean; animationLibrary?: string };
    fonts?: string;
    theming?: string;
    reducedMotion?: string;
    accessibility?: string;
    keyboard?: string;
    responsive?: string;
    browsers?: string;
    [k: string]: unknown;
  };
};

type Verified = {
  install?: string;
  idempotent?: boolean | string[];
  files?: string[];
  browsers?: Record<string, { version: string; ok: boolean; notes: string[] }>;
};
const VERIFIED = (verification as { date?: string; tsc?: string; build?: string; items?: Record<string, Verified> }) ?? {};

type Measured = { modules: string[]; js: { minified: number; gzip: number }; css: { minified: number; gzip: number }; declaredJsKbGzip: number | null; withinBudget: boolean | null };
const MEASURED = measurements as { date: string; tool: string; method: string; items: Record<string, Measured> };

const REGISTRY = "https://ascervon.com/labs/r";
const kb = (bytes: number) => `${(bytes / 1024).toFixed(2)} KB`;

/** The props type, exactly as written in the shipped source. */
function propsSource(item: RegistryItem): { name: string; code: string; others: string[] } | null {
  const main = item.files.find((f) => f.type === "registry:component" && f.path.endsWith(".tsx"));
  if (!main) return null;
  const src = main.content;
  const m = /export type (\w+Props) =/.exec(src);
  if (!m) return null;
  const open = src.indexOf("{", m.index);
  let depth = 0;
  let end = -1;
  for (let i = open; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}" && --depth === 0) {
      end = src.indexOf(";", i);
      break;
    }
  }
  if (open < 0 || end < 0) return null;
  const others = [...src.matchAll(/^export (?:type|function|const) (\w+)/gm)].map((x) => x[1]).filter((n) => n !== m[1]);
  return { name: m[1], code: src.slice(m.index, end + 1), others };
}

/** Contract for the F-15D lanes (docs/labs/REFINEMENT-LANES-2.md):
 *  - `experience`: the resource in a designed, real application context
 *    (Experience mode). Built by the component lanes in ui/<slug>/Experience.tsx.
 *  - `demo`: the live configuration stage (Developer mode), unchanged.
 *  - `limitations`: technical limitations, shown in Developer mode.
 *  The page-framework lane owns how the two modes are presented. */
export type ComponentPageProps = { item: RegistryItem; demo: ReactNode; tutorial?: ReactNode; experience?: ReactNode; limitations?: ReactNode };

export function ComponentPage({ item, demo, tutorial, experience, limitations }: ComponentPageProps) {
  const m = item.meta;
  const shipped = item.files.filter((f) => f.type === "registry:component");
  const libs = item.files.filter((f) => f.type === "registry:lib");
  const v = VERIFIED.items?.[item.name];
  const measured = MEASURED.items[item.name];
  const api = propsSource(item);
  const declared = m.budget?.jsKbGzipDeclared;
  const href = `/preview/labs/ui/${item.name}`;

  const install = (
    <div className={s.sheet}>
      <section className={s.block} aria-labelledby="install-h">
        <h2 id="install-h">Install</h2>
        <p>With the shadcn CLI, from the registry:</p>
        <pre className={s.code} tabIndex={0}>
          <code>{`npx shadcn@latest add ${REGISTRY}/${item.name}.json`}</code>
        </pre>
        <p>
          Or once, in <code>components.json</code>, then by name:
        </p>
        <pre className={s.code} tabIndex={0}>
          <code>{`"registries": { "@ascervon": "${REGISTRY}/{name}.json" }\n\nnpx shadcn@latest add @ascervon/${item.name}`}</code>
        </pre>
        <p>
          Or save the item file (<b>Item .json</b> on the stage) and install it locally, which is how every release is verified:
        </p>
        <pre className={s.code} tabIndex={0}>
          <code>{`npx shadcn@latest add ./${item.name}.json`}</code>
        </pre>
        <p className={s.note}>The registry address is planned: nothing is published until the founder authorises the release.</p>
      </section>

      <section className={s.block} aria-labelledby="files-h">
        <h2 id="files-h">What it adds to your project</h2>
        <ul className={s.files}>
          {shipped.map((f) => (
            <li key={f.path}>
              <code>{f.target ?? f.path}</code>
            </li>
          ))}
          {libs.map((f) => (
            <li key={f.path}>
              <code>lib/{f.path.split("/").pop()}</code> <span className={s.muted}>shared Ascervon runtime</span>
            </li>
          ))}
        </ul>
        <dl className={s.schedule}>
          <dt>Packages</dt>
          <dd>{item.dependencies.length ? item.dependencies.join(", ") : "None beyond React 19"}</dd>
          {m.fonts ? (
            <>
              <dt>Fonts</dt>
              <dd>{m.fonts}</dd>
            </>
          ) : null}
          <dt>Remove</dt>
          <dd>
            Delete <code>components/ascervon/{item.name}/</code>. Keep the <code>lib/ascervon-*</code> files while any other Ascervon component uses them.
          </dd>
          <dt>Upgrade</dt>
          <dd>
            Run the install again with <code>--overwrite</code>. Local edits to these files are replaced, so keep customisations in your own wrapper.
          </dd>
          <dt>Licence</dt>
          <dd>MIT. Use it in personal and commercial work, change it, ship it. Keep the copyright line in the files.</dd>
        </dl>
      </section>
    </div>
  );

  const apiPanel = (
    <div className={s.sheet}>
      <section className={s.block} aria-labelledby="props-h">
        <h2 id="props-h">Props</h2>
        {api ? (
          <>
            <p>
              <code>{api.name}</code>, exactly as written in the source, comments included.
            </p>
            <pre className={s.code} tabIndex={0}>
              <code>{api.code}</code>
            </pre>
            {api.others.length ? (
              <p className={s.note}>
                The module also exports{" "}
                {api.others.map((o, i) => (
                  <span key={o}>
                    {i ? ", " : ""}
                    <code>{o}</code>
                  </span>
                ))}
                .
              </p>
            ) : null}
          </>
        ) : (
          <p>See the Source tab.</p>
        )}
      </section>
      <section className={s.block} aria-labelledby="theming-h">
        <h2 id="theming-h">Theming</h2>
        <p>{m.theming ?? "No theming hooks."}</p>
        <h3>Responsive behaviour</h3>
        <p>{m.responsive}</p>
      </section>
    </div>
  );

  const a11y = (
    <div className={s.sheet}>
      <section className={s.block} aria-labelledby="a11y-h">
        <h2 id="a11y-h">Accessibility</h2>
        <p>{m.accessibility}</p>
        {m.keyboard ? (
          <p>
            <b>Keyboard:</b> {m.keyboard}
          </p>
        ) : null}
        <h3>Reduced motion</h3>
        <p>{m.reducedMotion}</p>
      </section>
      <section className={s.block} aria-labelledby="verified-h">
        <h2 id="verified-h">Verification</h2>
        {v ? (
          <>
            <p>
              Installed from its local registry file into a clean Next.js and shadcn app on {VERIFIED.date?.slice(0, 10)}: install {v.install}, re-install {v.idempotent === true ? "idempotent" : "changed files"}, TypeScript {VERIFIED.tsc}, production build {VERIFIED.build}.
            </p>
            <ul className={s.files}>
              {Object.entries(v.browsers ?? {}).map(([b, r]) => (
                <li key={b}>
                  {b} {r.version}: {r.ok ? "no errors, no axe violations, no overflow, nothing running under reduced motion" : r.notes.join("; ")}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>Not yet verified in a clean app.</p>
        )}
        {m.browsers ? <p className={s.note}>{m.browsers}</p> : null}
      </section>
    </div>
  );

  const perf = (
    <div className={s.sheet}>
      <section className={s.block} aria-labelledby="perf-h">
        <h2 id="perf-h">Measured cost</h2>
        {measured ? (
          <>
            <div className={s.meter}>
              <p className={s.meterFigure}>
                <span className={s.big}>{kb(measured.js.gzip)}</span> JavaScript, minified and gzipped
              </p>
              {declared ? (
                <div className={s.bar} role="img" aria-label={`${kb(measured.js.gzip)} measured against a declared budget of ${declared} KB`}>
                  <span style={{ inlineSize: `${Math.min(100, (measured.js.gzip / (declared * 1024)) * 100).toFixed(1)}cqi` }} data-over={measured.withinBudget === false ? "" : undefined} />
                </div>
              ) : null}
              <p className={s.note}>
                {declared
                  ? measured.withinBudget
                    ? `Within the declared budget of ${declared} KB.`
                    : `Over the declared budget of ${declared} KB.`
                  : "No budget declared."}
              </p>
            </div>
            <dl className={s.schedule}>
              <dt>JavaScript</dt>
              <dd>
                {kb(measured.js.gzip)} gzipped, {kb(measured.js.minified)} minified
              </dd>
              <dt>CSS</dt>
              <dd>
                {kb(measured.css.gzip)} gzipped, {kb(measured.css.minified)} minified, counted separately
              </dd>
              <dt>Declared budget</dt>
              <dd>{declared ?? "None"} KB of JavaScript, gzipped</dd>
              <dt>Bundled</dt>
              <dd>
                {measured.modules.map((x, i) => (
                  <span key={x}>
                    {i ? ", " : ""}
                    <code>{x.split("/").pop()}</code>
                  </span>
                ))}
                {libs.length ? ", with the lib files they import" : ""}
              </dd>
            </dl>
            <p className={s.note}>
              Measured on {MEASURED.date} with {MEASURED.tool}. {MEASURED.method} React itself is not counted: your app already ships it. Script:{" "}
              <code>scripts/labs-measure.mjs</code>.
            </p>
          </>
        ) : (
          <p>Not measured yet.</p>
        )}
      </section>
      <section className={s.block} aria-labelledby="runtime-h">
        <h2 id="runtime-h">At runtime</h2>
        <dl className={s.schedule}>
          <dt>GPU</dt>
          <dd>{m.budget?.gpu ? "Yes: WebGL, poster first, paused off screen, one still frame under reduced motion" : "None"}</dd>
          <dt>Animation library</dt>
          <dd>{m.budget?.animationLibrary ?? "none"}</dd>
          <dt>Source as installed</dt>
          <dd>{kb(m.sourceGzipBytes)} gzipped across all files written, comments included</dd>
        </dl>
      </section>
    </div>
  );

  const source = (
    <section className={s.source} aria-labelledby="source-h">
      <h2 id="source-h">Source</h2>
      <p className={s.note}>
        Exactly what the CLI installs. SHA-256 <code>{m.sourceSha256.slice(0, 16)}</code>.
      </p>
      {item.files.map((f, i) => (
        <details key={f.path} className={s.file} open={i === 0}>
          <summary>
            <code>{f.target ?? `lib/${f.path.split("/").pop()}`}</code>
          </summary>
          <pre className={s.code} tabIndex={0}>
            <code>{f.content}</code>
          </pre>
        </details>
      ))}
    </section>
  );

  const tabs = [
    { id: "install", label: "Install", panel: install },
    ...(tutorial
      ? [
          {
            id: "tutorial",
            label: "Tutorial",
            panel: (
              <section className={s.tutorial} aria-labelledby="tutorial-h">
                <h2 id="tutorial-h">Tutorial</h2>
                {tutorial}
              </section>
            ),
          },
        ]
      : []),
    { id: "api", label: "API", panel: apiPanel },
    { id: "accessibility", label: "Accessibility", panel: a11y },
    { id: "performance", label: "Performance", panel: perf },
    { id: "source", label: "Source", panel: source },
  ];

  return (
    <LabsChrome division="ui">
      <main className={s.main} id="main">
        <header className={s.strip}>
          <span>Ascervon UI</span>
          <span>
            {m.code} · {m.family}
          </span>
          <span>v{m.version}</span>
          <span>Licence {m.license}</span>
          <span>Founding Collection</span>
          <span className={s.status}>Local preview · not published</span>
          <span className={s.stripActions}>
            {measured ? (
              <a className={s.headFact} href="#performance">
                {kb(measured.js.gzip)} JS measured
              </a>
            ) : null}
            <FavoriteToggle href={href} title={item.title} />
          </span>
        </header>

        <section className={s.head} aria-labelledby="title">
          <h1 id="title" className={s.title}>
            {item.title}
          </h1>
          <p className={s.lede}>{item.description}</p>
        </section>

        {experience ? <section aria-label="Experience">{experience}</section> : null}

        <section aria-label="Live demonstration" className={s.demo}>
          {demo}
        </section>
        {limitations ? <section aria-label="Limitations">{limitations}</section> : null}

        <section className={s.docs} aria-label="Documentation">
          <DocTabs label="Documentation" tabs={tabs} />
        </section>

        <Related kind="component" slug={item.name} />

        <p className={s.service}>
          Ascervon builds production interfaces like this for real products. <Link href="/services">See the services</Link>.
        </p>
      </main>
    </LabsChrome>
  );
}
