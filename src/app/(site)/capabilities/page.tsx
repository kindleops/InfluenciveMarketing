import type { Metadata } from "next";
import { capabilityLayers } from "@/content/capabilities";
import { Page } from "@/components/kit/Kit";
import { Band, Close, Head, Hero } from "@/components/company/Kit";
import { Track } from "@/components/company/Lower";
import { StackScene } from "@/components/company/capabilities/StackScene";
import s from "@/components/company/capabilities/index.module.css";

export const metadata: Metadata = {
  title: "Capabilities",
  description: "Twelve capabilities across six layers — brand, experience, acquisition, conversion, automation and intelligence — built as one machine.",
};

/** /capabilities: the six layers played as one business's work, then every capability in detail. */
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

      <Band id="difference" label="difference-title" light="silver" at="left">
        <Head id="difference-title" title={["Most agencies sell disconnected services.", "We build connected systems."]} />
        <Track
          label="Disconnected, connected, compounding"
          steps={[
            { title: "Disconnected", detail: "Brand here. Website there. Ads, SEO and automation somewhere else. Every handoff loses signal — and no one owns the whole." },
            { title: "Connected", detail: "Each layer is designed to feed the next: brand into experience, experience into traffic, traffic into conversion, conversion into automation and data." },
            { title: "Compounding", detail: "Intelligence loops back into every layer. Each improvement makes the others more effective — growth becomes a property of the system, not a campaign." },
          ]}
        />
      </Band>

      <Band id="index" label="index-title">
        <Head id="index-title" title={["Every capability,", "in detail."]} lead="Each layer answers one question every growing company has to get right." />
        <div className={s.index}>
          {capabilityLayers.map((l) => (
            <section key={l.id} id={`idx-${l.id}`} className={s.layer} aria-labelledby={`idx-${l.id}-name`}>
              <div className={s.side}>
                <p className={s.idx}>{l.index}</p>
                <h3 id={`idx-${l.id}-name`} className={s.name}>
                  {l.layer}
                </h3>
                <p className={s.q}>{l.question}</p>
                <p className={s.out}>
                  <span>Output</span> {l.output}
                </p>
              </div>
              <div className={s.caps}>
                {l.capabilities.map((c) => (
                  <div key={c.name} className={s.cap}>
                    <p className={s.capName}>{c.name}</p>
                    <p className={s.capLine}>{c.line}</p>
                    <ul role="list" className={s.scope}>
                      {c.scope.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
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
