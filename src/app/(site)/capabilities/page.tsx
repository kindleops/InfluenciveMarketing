import type { Metadata } from "next";
import { capabilityLayers } from "@/content/capabilities";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { Bench, BenchNote } from "@/components/company/Bench";
import { StackScene } from "@/components/company/capabilities/StackScene";
import s from "@/components/company/capabilities/index.module.css";

export const metadata: Metadata = {
  title: "Capabilities",
  description: "Twelve capabilities across six layers — brand, experience, acquisition, conversion, automation and intelligence — built as one machine.",
};

/** /capabilities: the six layers played as one business's work, then each layer on a bench to choose from. */
export default function CapabilitiesPage() {
  return (
    <Page>
      <Hero
        id="capabilities-title"
        label="Capabilities"
        title={["The full stack", "of growth."]}
        lead="Six layers, twelve capabilities, one operating system. We build each layer to feed the next — so improvements travel through the whole machine."
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "Every capability", href: "#index-title" }}
      >
        <StackScene />
      </Hero>

      <Band id="index" label="index-title" light="silver" at="left">
        <Head id="index-title" title={["Six layers,", "each feeding the next."]} lead="Each layer answers one question every growing company has to get right, and hands what it makes to the next." side />
        <Bench
          label="The six layers"
          items={capabilityLayers.map((l) => ({
            key: l.id,
            name: l.layer,
            note: l.question,
            panel: (
              <>
                <h3>{l.question}</h3>
                <p>{l.summary}</p>
                <ul role="list" className={s.caps}>
                  {l.capabilities.map((c) => (
                    <li key={c.name}>
                      <p className={s.capName}>{c.name}</p>
                      <p className={s.capLine}>{c.line}</p>
                      <p className={s.scope}>{c.scope.join(" · ")}</p>
                    </li>
                  ))}
                </ul>
                <BenchNote label="What it makes.">{l.output}</BenchNote>
              </>
            ),
          }))}
        />
      </Band>

      <Close
        title="Start with the layer that hurts."
        lead="Tell us where demand, conversion or operations are breaking down. We reply with where we would start."
        primary={{ label: "Start a project", href: "/start" }}
        secondary={{ label: "How we work", href: "/approach" }}
      />
    </Page>
  );
}
