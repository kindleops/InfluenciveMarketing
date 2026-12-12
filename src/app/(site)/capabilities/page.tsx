import type { Metadata } from "next";
import { capabilityLayers } from "@/content/capabilities";
import { CapabilitiesHero } from "@/components/pages/CapabilitiesHero";
import { CapabilityStack } from "@/components/home/CapabilityStack";
import { ConnectedSystem } from "@/components/home/ConnectedSystem";
import { ProjectCTA } from "@/components/home/ProjectCTA";
import { ModuleCard } from "@/components/hero/ModuleCard";
import { SectionHeading } from "@/components/ui/Typography";
import { Section } from "@/components/ui/Surface";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Capabilities",
  description: "Twelve capabilities across six layers — brand, experience, acquisition, conversion, automation and intelligence — built as one machine.",
};

export default function CapabilitiesPage() {
  return (
    <>
      <CapabilitiesHero
        title={["The full stack", "of growth."]}
        lead="Six layers, twelve capabilities, one operating system. We build each layer to feed the next — so improvements travel through the whole machine."
        layers={capabilityLayers}
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "Select a layer", href: "#stack-title" }}
      />

      <Section tone="dark" labelledBy="stack-title" spacing="tight">
        <SectionHeading
          id="stack-title"
          eyebrow="The stack"
          layout="split"
          size="3"
          title={["Select a layer."]}
          lead="Each layer answers one question every growing company has to get right."
        />
        <CapabilityStack />
      </Section>

      <ConnectedSystem index="02" />

      <Section tone="dark" labelledBy="index-title">
        <SectionHeading
          id="index-title"
          eyebrow="Index"
          layout="split"
          title={["Every capability,", <em key="a" className="t-accent">in detail.</em>]}
        />
        <div className={styles.index}>
          {capabilityLayers.map((l) => (
            <section key={l.id} className={styles.layer} aria-labelledby={`idx-${l.id}`}>
              <div className={styles.layerSide}>
                <div className={styles.layerHead} data-reveal="up">
                  <span className={styles.layerIdx}>{l.index}</span>
                  <h3 id={`idx-${l.id}`} className={styles.layerName}>
                    {l.layer}
                  </h3>
                  <p className={styles.layerQ}>{l.question}</p>
                </div>
                <p className={styles.layerOutput} data-reveal="up">
                  <span>Output</span>
                  {l.output}
                </p>
              </div>
              <div className={styles.layerBody}>
                <div className={styles.moduleWrap} data-reveal="scale">
                  <ModuleCard layer={l.id} />
                </div>
              <div className={styles.caps}>
                {l.capabilities.map((c) => (
                  <div key={c.name} className={styles.cap} data-reveal="up">
                    <p className={styles.capName}>{c.name}</p>
                    <p className={styles.capLine}>{c.line}</p>
                    <ul role="list" className={styles.scope}>
                      {c.scope.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      </Section>

      <ProjectCTA />
    </>
  );
}
