import item from "@/content/labs/registry/width-axis-headline.json";
import { Demo } from "./Demo";
import s from "./page.module.css";

/* Ascervon Labs proof of concept: the component page anatomy (directive §02,
   docs/labs/09-COMPONENTS.md §1) for one component, U7. Behind the Stage 3
   preview gate (src/app/preview/layout.tsx: STAGE3_PREVIEW=on, noindex). It
   reads everything from the generated registry item, so the page cannot
   drift from what the CLI installs. */

export const metadata = { title: "Labs · Width-axis headline" };

const REGISTRY_URL = "https://ascervon.com/labs/r/width-axis-headline.json";

export default function WidthAxisHeadlinePage() {
  const meta = item.meta;
  const kb = (meta.sourceGzipBytes / 1024).toFixed(1);
  return (
    <main className={s.main}>
      <header className={s.strip}>
        <span>{"Ascervon Labs"} · UI</span>
        <span>{meta.code} · Kinetic typography</span>
        <span>v{meta.version}</span>
        <span>Licence {meta.license}</span>
        <span className={s.status}>Proof of concept · not published</span>
      </header>

      <section className={s.head} aria-labelledby="title">
        <h1 id="title" className={s.title}>{item.title}</h1>
        <p className={s.lede}>{item.description}</p>
      </section>

      <section aria-label="Live demonstration">
        <Demo />
      </section>

      <div className={s.sheet}>
        <section className={s.block} aria-labelledby="install">
          <h2 id="install">Install</h2>
          <p>With the shadcn CLI, by URL:</p>
          <pre className={s.code}><code>{`npx shadcn@latest add ${REGISTRY_URL}`}</code></pre>
          <p>Or declare the namespace once in <code>components.json</code>, then install by name:</p>
          <pre className={s.code}><code>{`"registries": { "@ascervon": "https://ascervon.com/labs/r/{name}.json" }\n\nnpx shadcn@latest add @ascervon/width-axis-headline`}</code></pre>
          <p>Or copy the two files below into your project. They import nothing but React.</p>
          <p className={s.note}>Planned addresses: nothing is published yet, so these commands do not work until Labs is released.</p>
        </section>

        <section className={s.block} aria-labelledby="deps">
          <h2 id="deps">Dependencies</h2>
          <dl className={s.schedule}>
            <dt>Runtime packages</dt>
            <dd>{item.dependencies.length ? item.dependencies.join(", ") : "None beyond React 19"}</dd>
            <dt>Font</dt>
            <dd>{meta.fonts}</dd>
            <dt>Theme variables</dt>
            <dd>
              <code>--a-display-font</code>, <code>--a-ink</code>
            </dd>
          </dl>
        </section>

        <section className={s.block} aria-labelledby="a11y">
          <h2 id="a11y">Accessibility</h2>
          <p>{meta.accessibility}</p>
        </section>

        <section className={s.block} aria-labelledby="motion">
          <h2 id="motion">Reduced motion</h2>
          <p>{meta.reducedMotion} The second specimen in the demo shows this state at all times.</p>
        </section>

        <section className={s.block} aria-labelledby="responsive">
          <h2 id="responsive">Responsive behaviour</h2>
          <p>{meta.responsive}</p>
        </section>

        <section className={s.block} aria-labelledby="perf">
          <h2 id="perf">Performance</h2>
          <dl className={s.schedule}>
            <dt>Declared budget</dt>
            <dd>{meta.budget.jsKbGzipDeclared} KB of JavaScript, compressed</dd>
            <dt>Source, gzipped</dt>
            <dd>{kb} KB across both files, comments included (measured at registry build)</dd>
            <dt>GPU</dt>
            <dd>{meta.budget.gpu ? "Yes" : "None"}</dd>
            <dt>Animation library</dt>
            <dd>{meta.budget.animationLibrary}</dd>
            <dt>Browsers</dt>
            <dd>{meta.browsers}</dd>
          </dl>
          <p className={s.note}>Release builds will print the compiled bundle size and idle cost measured in CI, not the source size.</p>
        </section>

        <section className={s.block} aria-labelledby="licence">
          <h2 id="licence">Licence</h2>
          <p>
            MIT. Use it in personal and commercial work, change it, ship it. Keep the copyright line. Archivo is under the SIL Open Font License 1.1.
          </p>
        </section>
      </div>

      <section className={s.source} aria-labelledby="source">
        <h2 id="source">Source</h2>
        <p className={s.note}>
          Read from the registry item, so this is exactly what the CLI installs. SHA-256 <code>{meta.sourceSha256.slice(0, 16)}</code>.
        </p>
        {item.files.map((f) => (
          <details key={f.path} className={s.file} open={f.path.endsWith(".tsx")}>
            <summary>
              <code>{f.path.split("/").pop()}</code>
            </summary>
            <pre className={s.code}><code>{f.content}</code></pre>
          </details>
        ))}
      </section>
    </main>
  );
}
