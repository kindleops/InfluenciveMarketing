import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { inDesign } from "@/content/library/research";
import type { Research } from "@/content/library/types";
import { JsonLd } from "@/components/seo/JsonLd";
import { Opening } from "@/components/optic/Opening";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { photograph } from "@/components/optic/stills";
import { FORMAT_LABEL } from "@/components/reading/labels";
import { Library, Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { Pieces } from "@/components/reading/Pieces";
import { plateFor } from "@/components/reading/plates";
import { fmtDate } from "@/components/reading/Prose";
import { curly, heading } from "@/components/reading/typeset";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";
import h from "@/components/reading/hub.module.css";

const reports = [...published.research].sort((a, b) => b.number - a.number);
const description = "Reports on how growth works: the economics, the systems and the decisions behind them. Each one states what it rests on and marks example figures as examples.";

/** The page says it in one sentence; how each report is marked follows under "How we publish". */
const intro = "Reports on how growth works: the economics, the systems and the decisions behind them.";

export const metadata: Metadata = pageMetadata({
  title: "Research",
  description,
  path: "/research",
  // Kept out of the index until there's something to read.
  noindex: reports.length === 0,
});

const minutes = (r: Research) => Math.max(1, Math.round(wordCount(textOf(r.body)) / 230));
const hasModel = (r: Research) => r.body.some((b) => b.type === "figure" && b.figure.kind === "calculator");

const FORMATS = [
  ["analysis", "An argument built from how the work actually goes. Reasoned, specific, and clear about where it is judgment."],
  ["model", "Economics worked through with every input stated. Where it helps, you can run the model with your own numbers."],
  ["blueprint", "How a system is put together, with an example that is labeled as an example, not as a benchmark or a promise."],
  ["study", "Original data. Published only with its sample, period, sources and limitations in full, and after review."],
] as const;

export default function ResearchHub() {
  // Lead with the report readers can use on their own numbers, else the newest.
  const lead = reports.find(hasModel) ?? reports[0];
  const ordered = lead ? [lead, ...reports.filter((r) => r !== lead)] : [];
  const updated = reports
    .map((r) => r.updated)
    .sort()
    .at(-1);
  const library = allEntries();
  const items = ordered.map((r) => ({
    href: `/research/${r.slug}`,
    title: r.title,
    dek: r.dek,
    meta: [FORMAT_LABEL[r.format], `${minutes(r)} min read`, fmtDate(r.published), ...(hasModel(r) ? ["With a model you can run"] : [])],
  }));
  const trail = [
    { name: "Home", path: "/" },
    { name: "Research", path: "/research" },
  ];
  const title = `${brand.name} Research`;
  const photo = photograph("reading-booklets");

  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Research", description, path: "/research", items: reports.map((r) => ({ name: r.title, path: `/research/${r.slug}` })) })} />
      <JsonLd data={breadcrumbLd(trail)} />
      {photo ? (
        <Opening {...photo} place="middle" title={title} measure={9} lead={intro} trail={trail} href="/start" aside={{ label: "All reports", href: "#reports" }} />
      ) : (
        <Masthead trail={trail} title={title} dek={intro} meta={[`${reports.length} ${reports.length === 1 ? "report" : "reports"}`, ...(updated ? [`Updated ${fmtDate(updated)}`] : [])]} />
      )}

      {reports.length > 0 && (
        <Pieces
          label="All reports"
          figure={plateFor("research", ordered[0].slug, true)}
          groups={[{ id: "reports", title: "Reports", note: photo && updated ? `Updated ${fmtDate(updated)}. Each says what kind of piece it is and what it rests on.` : "Each says what kind of piece it is and what it rests on.", items }]}
        />
      )}
      {reports.length === 0 && (
        <Room ground="porcelain" id="reports-empty">
          <div className={o.wrap}>
            <p className={o.lede}>We only publish what we can stand behind. Until then, our guides and playbooks set out how we work.</p>
          </div>
        </Room>
      )}

      {inDesign.length > 0 && (
        <Room id="lab" aria-labelledby="lab-title">
          <div className={`${o.wrap} ${h.room}`}>
            <div>
              <h2 id="lab-title" className={o.headline}>
                Studies in design
              </h2>
              <p className={`${o.body} ${h.lead}`}>Original research, announced with its question and its method but never with results we don’t have yet. Each gets a page when the data is in and the method has been reviewed.</p>
            </div>
            <ul className={h.studies} role="list">
              {inDesign.map((st) => (
                <li key={st.title}>
                  <h3 className={o.title}>{heading(st.title)}</h3>
                  <p className={h.question}>{curly(st.question)}</p>
                  <ol className={h.protocol} role="list" aria-label="The protocol">
                    {st.protocol.map((p) => (
                      <li key={p}>{curly(p)}</li>
                    ))}
                  </ol>
                  <p className={h.status}>{st.status}</p>
                </li>
              ))}
            </ul>
          </div>
        </Room>
      )}

      <Room ground="porcelain" id="standards" aria-labelledby="standards-title">
        <div className={`${o.wrap} ${h.room}`}>
          <div>
            <h2 id="standards-title" className={o.headline}>
              How we publish
            </h2>
            <p className={`${o.body} ${h.lead}`}>Every report says what kind of thing it is, and what it rests on.</p>
          </div>
          <div>
            <dl className={h.formats}>
              {FORMATS.map(([f, d]) => (
                <div key={f}>
                  <dt>{FORMAT_LABEL[f]}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
            <p className={h.rule}>The rule underneath all of them: no number appears that we can’t show the working for.</p>
          </div>
        </div>
      </Room>

      <Library title="Guides, playbooks and essays" entries={library.filter((e) => e.kind === "guide" || e.kind === "playbook" || e.kind === "insight")} />
      <ReadingClose title="Bring us your numbers" lead="Tell us what you are weighing. We reply with how we would think about it for your business." />
    </ReadingPage>
  );
}
