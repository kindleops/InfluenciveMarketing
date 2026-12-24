import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { inDesign } from "@/content/library/research";
import type { Research } from "@/content/library/types";
import { JsonLd } from "@/components/seo/JsonLd";
import { FORMAT_LABEL } from "@/components/reading/labels";
import { Onward } from "@/components/reading/Onward";
import { Band, Masthead, ReadingClose, ReadingPage } from "@/components/reading/Parts";
import { fmtDate } from "@/components/reading/Prose";
import { Contents, Shelf } from "@/components/reading/Shelf";
import { coverFor } from "@/components/reading/plates";
import { curly, heading } from "@/components/reading/typeset";
import { breadcrumbLd, collectionLd } from "@/seo/jsonld";
import { allEntries, published } from "@/seo/registry";
import { textOf, wordCount } from "@/seo/quality";
import { pageMetadata } from "@/seo/site";
import h from "@/components/reading/hub.module.css";

const reports = [...published.research].sort((a, b) => b.number - a.number);
const description =
  "Reports on how growth actually works — the economics, the systems and the decisions behind them. Every piece states what it rests on; nothing is invented to fill a chart.";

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
  ["blueprint", "How a system is put together, with an example that is labeled as an example — not a benchmark, not a promise."],
  ["study", "Original data. Published only with its sample, period, sources and limitations in full, and after review."],
] as const;

export default function ResearchHub() {
  // Lead with the report readers can use on their own numbers, else the newest.
  const lead = reports.find(hasModel) ?? reports[0];
  const ordered = lead ? [lead, ...reports.filter((r) => r !== lead)] : [];
  const updated = reports.map((r) => r.updated).sort().at(-1);
  const library = allEntries();
  const items = ordered.map((r) => ({
    href: `/research/${r.slug}`,
    title: r.title,
    dek: r.dek,
    meta: [FORMAT_LABEL[r.format], `${minutes(r)} min read`, ...(hasModel(r) ? ["Includes a model you can run"] : [])],
    cover: coverFor("research", r.slug, true),
    cta: "Read the report",
  }));

  return (
    <ReadingPage>
      <JsonLd data={collectionLd({ name: "Research", description, path: "/research", items: reports.map((r) => ({ name: r.title, path: `/research/${r.slug}` })) })} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Research", path: "/research" }])} />
      <Masthead
        trail={[{ name: "Home", path: "/" }, { name: "Research" }]}
        kicker={[<b key="k">Research</b>]}
        title={`${brand.name} Research`}
        dek={description}
        meta={[
          `${reports.length} ${reports.length === 1 ? "report" : "reports"}`,
          ...(inDesign.length ? [`${inDesign.length} ${inDesign.length === 1 ? "study" : "studies"} in design`] : []),
          ...(updated ? [`Updated ${fmtDate(updated)}`] : []),
        ]}
        figure={reports.length > 0 ? <Contents title="In this collection" groups={[{ title: "Reports", items: ordered.map((r) => ({ href: `/research/${r.slug}`, title: r.title, meta: FORMAT_LABEL[r.format] })) }]} /> : undefined}
      />

      {reports.length > 0 && <Shelf label="All reports" groups={[{ id: "reports", title: "Reports", note: "Each says what kind of piece it is and what it rests on.", items }]} />}
      {reports.length === 0 && (
        <Band id="reports-empty" title="Nothing published yet.">
          <p className={h.empty}>We only publish what we can stand behind. Until then, our guides and playbooks set out how we work.</p>
        </Band>
      )}

      {inDesign.length > 0 && (
        <Band id="lab" title="Studies in design" lead="Original research, announced with its question and its method — never with results we don’t have yet. Each gets a page when the data is in and the method has been reviewed.">
          <ul className={h.studies} role="list">
            {inDesign.map((st) => (
              <li key={st.title} className={h.study}>
                <span className={h.status}>
                  <i aria-hidden="true" />
                  {st.status}
                </span>
                <h3 className={h.studyTitle}>{heading(st.title)}</h3>
                <p className={h.question}>{curly(st.question)}</p>
                <p className={h.protocolLabel}>The protocol</p>
                <ol className={h.protocol} role="list">
                  {st.protocol.map((p) => (
                    <li key={p}>{curly(p)}</li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </Band>
      )}

      <Band id="standards" title="How we publish" lead="Every report says what kind of thing it is, and what it rests on.">
        <dl className={h.formats}>
          {FORMATS.map(([f, d]) => (
            <div key={f} className={h.format}>
              <dt>{FORMAT_LABEL[f]}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
        <p className={h.rule}>The rule underneath all of them: no number appears that we can’t show the working for.</p>
      </Band>

      <Onward title="Guides, playbooks and essays" id="library" entries={library.filter((e) => e.kind === "guide" || e.kind === "playbook" || e.kind === "insight")} />
      <ReadingClose title="Want this worked through with your numbers?" lead="Tell us what you are weighing. We reply with how we would think about it for your business." />
    </ReadingPage>
  );
}
