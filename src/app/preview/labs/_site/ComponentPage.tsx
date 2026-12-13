import type { ReactNode } from "react";
import Link from "next/link";
import verification from "@/content/labs/verification.generated.json";
import { LabsChrome } from "./LabsChrome";
import s from "./component-page.module.css";

/* The Ascervon UI component page (docs/labs/09-COMPONENTS.md §1). Every fact
   comes from the generated registry item, so the page cannot drift from what
   the CLI installs. Demo and tutorial are passed in by the route. */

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

const REGISTRY = "https://ascervon.com/labs/r";

export function ComponentPage({ item, demo, tutorial, related }: { item: RegistryItem; demo: ReactNode; tutorial?: ReactNode; related?: ReactNode }) {
  const m = item.meta;
  const shipped = item.files.filter((f) => f.type === "registry:component");
  const libs = item.files.filter((f) => f.type === "registry:lib");
  const v = VERIFIED.items?.[item.name];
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
        </header>

        <section className={s.head} aria-labelledby="title">
          <h1 id="title" className={s.title}>
            {item.title}
          </h1>
          <p className={s.lede}>{item.description}</p>
        </section>

        <section aria-label="Live demonstration" className={s.demo}>
          {demo}
        </section>

        <div className={s.sheet}>
          <section className={s.block} aria-labelledby="install">
            <h2 id="install">Install</h2>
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
            <p>Or download the item file and install it locally, which is how every release is verified:</p>
            <pre className={s.code} tabIndex={0}>
              <code>{`npx shadcn@latest add ./${item.name}.json`}</code>
            </pre>
            <p className={s.note}>The registry address is planned: nothing is published until the founder authorises the release.</p>
          </section>

          <section className={s.block} aria-labelledby="files">
            <h2 id="files">What it adds to your project</h2>
            <ul className={s.files}>
              {shipped.map((f) => (
                <li key={f.path}>
                  <code>{(f.target ?? f.path).replace(/^components\//, "components/")}</code>
                </li>
              ))}
              {libs.map((f) => (
                <li key={f.path}>
                  <code>lib/{f.path.split("/").pop()}</code> <span className={s.muted}>shared Ascervon runtime</span>
                </li>
              ))}
            </ul>
            <p>
              <b>Remove:</b> delete <code>components/ascervon/{item.name}/</code>. Keep the <code>lib/ascervon-*</code> files while any other Ascervon component uses them.
            </p>
            <p>
              <b>Upgrade:</b> run the install again with <code>--overwrite</code>. Local edits to these files will be replaced, so keep customisations in your own wrapper.
            </p>
          </section>

          <section className={s.block} aria-labelledby="deps">
            <h2 id="deps">Dependencies</h2>
            <dl className={s.schedule}>
              <dt>Packages</dt>
              <dd>{item.dependencies.length ? item.dependencies.join(", ") : "None beyond React 19"}</dd>
              {m.fonts ? (
                <>
                  <dt>Fonts</dt>
                  <dd>{m.fonts}</dd>
                </>
              ) : null}
              {m.theming ? (
                <>
                  <dt>Theming</dt>
                  <dd>{m.theming}</dd>
                </>
              ) : null}
            </dl>
          </section>

          <section className={s.block} aria-labelledby="a11y">
            <h2 id="a11y">Accessibility</h2>
            <p>{m.accessibility}</p>
            {m.keyboard ? (
              <p>
                <b>Keyboard:</b> {m.keyboard}
              </p>
            ) : null}
          </section>

          <section className={s.block} aria-labelledby="motion">
            <h2 id="motion">Reduced motion</h2>
            <p>{m.reducedMotion}</p>
          </section>

          <section className={s.block} aria-labelledby="responsive">
            <h2 id="responsive">Responsive behaviour</h2>
            <p>{m.responsive}</p>
          </section>

          <section className={s.block} aria-labelledby="perf">
            <h2 id="perf">Performance</h2>
            <dl className={s.schedule}>
              <dt>Declared budget</dt>
              <dd>{m.budget?.jsKbGzipDeclared ?? "?"} KB of JavaScript, compressed</dd>
              <dt>Source, gzipped</dt>
              <dd>{(m.sourceGzipBytes / 1024).toFixed(1)} KB across all files written, comments included</dd>
              <dt>GPU</dt>
              <dd>{m.budget?.gpu ? "Yes (WebGL, poster first, paused off screen)" : "None"}</dd>
              <dt>Animation library</dt>
              <dd>{m.budget?.animationLibrary ?? "none"}</dd>
            </dl>
          </section>

          <section className={s.block} aria-labelledby="verified">
            <h2 id="verified">Verification</h2>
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

          <section className={s.block} aria-labelledby="licence">
            <h2 id="licence">Licence</h2>
            <p>MIT. Use it in personal and commercial work, change it, ship it. Keep the copyright line in the files.</p>
          </section>
        </div>

        {tutorial ? (
          <section className={s.tutorial} aria-labelledby="tutorial">
            <h2 id="tutorial">Tutorial</h2>
            {tutorial}
          </section>
        ) : null}

        <section className={s.source} aria-labelledby="source">
          <h2 id="source">Source</h2>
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

        {related ? <section className={s.related}>{related}</section> : null}

        <p className={s.service}>
          Ascervon builds production interfaces like this for real products. <Link href="/services">See the services</Link>.
        </p>
      </main>
    </LabsChrome>
  );
}
