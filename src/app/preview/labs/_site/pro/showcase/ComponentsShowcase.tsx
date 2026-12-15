"use client";

import { useState } from "react";
import { AgentRunLog } from "@/labs/ui/agent-run-log/AgentRunLog";
import { useRunReplay } from "@/labs/ui/agent-run-log/run-replay";
import { ApprovalGate } from "@/labs/ui/approval-gate/ApprovalGate";
import { CausticField } from "@/labs/ui/caustic-field/CausticField";
import { CitationAnswer } from "@/labs/ui/citation-answer/CitationAnswer";
import { CommandPalette } from "@/labs/ui/command-palette/CommandPalette";
import { MegaMenu } from "@/labs/ui/mega-menu/MegaMenu";
import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";
import { TraceWaterfall } from "@/labs/ui/trace-waterfall/TraceWaterfall";
import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";
import { WipeComparator } from "@/labs/ui/wipe-comparator/WipeComparator";
import { FULL_SCRIPT, RUN_TITLE, SOURCES as RUN_SOURCES } from "../../../ui/agent-run-log/script";
import { ANSWER, QUESTION, SOURCES as CITE_SOURCES } from "../../../ui/citation-answer/content";
import { SECTIONS } from "../../../ui/mega-menu/site";
import { buildTrace, ROUTE, SERVICES } from "../../../ui/trace-waterfall/trace";
import { SUBJECTS } from "../../../ui/wipe-comparator/scenes";
import { BuiltFrom, ui } from "./BuiltFrom";
import s from "./showcase.module.css";

/* Founding Collection Pro, shown with what exists today: the ten FREE
   components, composed the way the premium sections will be. Every piece is
   labelled with the free component it is built from; nothing on this stage
   is premium work. Two benches, one mounted at a time: marketing sections and
   the agent console. All data is the free pages' own example data. */

function Marketing() {
  const subject = SUBJECTS[0];
  const Before = subject.before;
  const After = subject.after;
  return (
    <div className={s.bench} data-bench="marketing">
      <figure className={s.heroFrame}>
        <div className={s.heroNav}>
          <MegaMenu
            label="Example navigation"
            brand={
              <a href="#fcp-top" className={s.heroBrand}>
                Datumvale
              </a>
            }
            sections={SECTIONS}
            lockScroll={false}
            utilities={
              <a href="#fcp-top" className={s.heroCta}>
                Start a survey
              </a>
            }
          />
        </div>
        <div className={s.heroField} id="fcp-top">
          <CausticField seed={7} ink="#08121a" light="#cfe9f2" scale={220} speed={0.6} lightPosition={[0.78, -0.15]} />
          <OpticalGlass className={s.heroGlass} tint="#0d1a22" ink="#f2efe8" radius={0} bezel={18} thickness={22} refraction={1.45} dispersion={0.25} contrast="AAA">
            <p className={s.heroKicker}>Datumvale · fictional company · example data</p>
            <WidthAxisHeadline text="Measured once, kept true" as="p" trigger="enter" className={s.heroHead} />
            <p className={s.heroLine}>A hero section composed from four components: the navigation, the light, the glass and the headline.</p>
          </OpticalGlass>
        </div>
      </figure>

      <figure className={s.compare}>
        <div className={s.compareText}>
          <p className={s.compareNo}>Comparison section · a fictional place</p>
          <p className={s.compareTitle}>{subject.place}</p>
          <p className={s.compareLine}>{subject.line}</p>
        </div>
        <div className={s.compareStage}>
          <WipeComparator before={<Before />} after={<After />} beforeLabel={subject.beforeLabel} afterLabel={subject.afterLabel} defaultValue={46} aspectRatio="16 / 10" label={`${subject.place}: ${subject.beforeLabel} and ${subject.afterLabel}`} />
        </div>
      </figure>
      <BuiltFrom parts={[ui("mega-menu", "mega-menu"), ui("caustic-field", "caustic field"), ui("optical-glass", "optical glass"), ui("width-axis-headline", "width-axis headline"), ui("wipe-comparator", "wipe comparator")]} />
    </div>
  );
}

function Console() {
  const run = useRunReplay(FULL_SCRIPT);
  const [palette, setPalette] = useState(false);
  const [ran, setRan] = useState("");
  const spans = buildTrace("slow");
  return (
    <div className={s.bench} data-bench="console">
      <div className={s.consoleBar}>
        <p className={s.consoleName}>Larkspur &amp; Vane · operations console · fictional company · example data</p>
        <button type="button" className={s.consoleSearch} onClick={() => setPalette(true)}>
          Search the console
        </button>
        <p className={s.consoleRan} role="status">
          {ran}
        </p>
        <CommandPalette
          open={palette}
          onOpenChange={setPalette}
          label="Search the console"
          placeholder="Runs, traces, sources"
          commands={[
            { id: "run", label: `Open run: ${RUN_TITLE}`, group: "Runs", onSelect: () => setRan(`Opened the run: ${RUN_TITLE}`) },
            { id: "replay", label: "Replay the run from the start", group: "Runs", onSelect: () => (run.restart(), setRan("Replaying the run from the start")) },
            { id: "trace", label: `Open trace: ${ROUTE}`, group: "Traces", onSelect: () => setRan(`Opened the trace: ${ROUTE}`) },
            ...CITE_SOURCES.map((x) => ({ id: `src-${x.id}`, label: x.title, group: "Sources", hint: x.publisher, onSelect: () => setRan(`Opened the source: ${x.title}`) })),
          ]}
        />
      </div>
      <div className={s.consoleGrid}>
        <figure className={s.cell} data-cell="log">
          <AgentRunLog
            title={RUN_TITLE}
            steps={run.steps}
            status={run.status}
            sources={RUN_SOURCES}
            headingLevel={3}
            renderApproval={(step) =>
              step.status === "waiting" ? (
                <div className={s.ask}>
                  <ApprovalGate
                    headingLevel={4}
                    kicker="Agent step · needs a person"
                    action={step.title}
                    consequence={<p>{step.detail}</p>}
                    armLabel="Review the hold"
                    confirmLabel="Approve the hold"
                    mode="click"
                    undoMs={0}
                    doneText="Approved by a person"
                    onConfirm={() => run.respond(step.id, "approved")}
                  />
                  <button type="button" className={s.decline} onClick={() => run.respond(step.id, "declined")}>
                    Decline
                  </button>
                </div>
              ) : (
                <p className={s.decided}>
                  {step.title}: <b>{step.status === "approved" ? "approved by a person" : "declined by a person"}</b>.
                </p>
              )
            }
          />
        </figure>
        <figure className={s.cell} data-cell="answer">
          <CitationAnswer question={QUESTION} answer={ANSWER} sources={CITE_SOURCES} headingLevel={3} scheme="dark" />
        </figure>
        <figure className={s.cell} data-cell="trace">
          <TraceWaterfall title={`${ROUTE} (example data)`} spans={spans} services={SERVICES} headingLevel={3} defaultSelectedId={null} />
        </figure>
      </div>
      <BuiltFrom
        parts={[ui("agent-run-log", "agent run log"), ui("approval-gate", "approval gate"), ui("citation-answer", "citation answer"), ui("trace-waterfall", "trace waterfall"), ui("command-palette", "command palette")]}
        note={`The approval holds in the browser only and the trace has ${spans.length} spans; server-side finalisation and an explorer for thousands of spans are planned for Pro.`}
      />
    </div>
  );
}

const BENCHES = [
  { id: "marketing", name: "Marketing sections", line: "Navigation, a glass and caustic hero, a comparison" },
  { id: "console", name: "Agent console", line: "Run log, approval, citations, trace, search" },
] as const;

export function ComponentsShowcase() {
  const [bench, setBench] = useState<(typeof BENCHES)[number]["id"]>("marketing");
  return (
    <section className={s.showcase} data-show="components" aria-labelledby="show-h">
      <header className={s.showHead}>
        <h2 id="show-h" className={s.showTitle}>
          The free parts, composed
        </h2>
        <p className={s.showLede}>Everything running below is the ten free components, composed the way the Pro sections will be. Use it: open the menu, drag the comparison, approve the step in the run.</p>
      </header>
      <div className={s.benchPick} role="group" aria-label="Bench">
        {BENCHES.map((b) => (
          <button key={b.id} type="button" aria-pressed={bench === b.id} className={s.benchBtn} onClick={() => setBench(b.id)}>
            <span className={s.benchName}>{b.name}</span>
            <span className={s.benchLine}>{b.line}</span>
          </button>
        ))}
      </div>
      {bench === "marketing" ? <Marketing /> : <Console />}
    </section>
  );
}
