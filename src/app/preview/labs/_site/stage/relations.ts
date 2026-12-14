import catalog from "@/content/labs/catalog.generated.json";

/* Related resources for a component page. Real relationships first (one
   component renders another, a tool hands a setting to it, a playground is
   built on it), each with the reason in a sentence; then components of the
   same family, then shared tags, to make up three. */

type Entry = { kind: string; slug: string; code: string | null; title: string; description: string; family: string | null; tags: string[]; href: string };
const ALL = catalog as Entry[];
const key = (kind: string, slug: string) => `${kind}:${slug}`;

const LINKS: Record<string, { to: string; why: string }[]> = {
  "component:approval-gate": [
    { to: "component:agent-run-log", why: "The run log hands its approval steps to this gate through renderApproval." },
    { to: "component:citation-answer", why: "The same family of agent interfaces: what the agent claims, with its sources." },
    { to: "component:trace-waterfall", why: "Once a person confirms, the calls that follow can be read here as timed spans." },
  ],
  "component:agent-run-log": [
    { to: "component:approval-gate", why: "Its approval steps render this gate: arm, confirm, undo." },
    { to: "component:trace-waterfall", why: "The same run seen as timed spans, for the engineers behind the agent." },
    { to: "component:citation-answer", why: "Its [S1] source marks follow the same idea: every claim points at a source." },
  ],
  "component:citation-answer": [
    { to: "component:agent-run-log", why: "Runs that end in an answer can show it here, sources and all." },
    { to: "component:approval-gate", why: "The same family of agent interfaces: a person confirms before money moves." },
  ],
  "component:trace-waterfall": [
    { to: "component:agent-run-log", why: "The same kind of run, written for the person who asked rather than the engineer." },
    { to: "component:command-palette", why: "Keyboard-first like the waterfall's tree grid: arrows, Enter and Escape." },
  ],
  "component:optical-glass": [
    { to: "playground:optical-glass", why: "The playground is built on this glass: drag a lens over type and export the settings." },
    { to: "component:caustic-field", why: "The other optic: light through water, a good field to set glass over." },
    { to: "component:mega-menu", why: "Navigation that can sit on a glass header bar." },
  ],
  "component:caustic-field": [
    { to: "component:optical-glass", why: "Glass over a caustic field: refraction bends the light lines behind it." },
    { to: "playground:optical-glass", why: "The optical playground, where glass is tuned over moving material." },
    { to: "component:width-axis-headline", why: "A headline that moves its own letters, for type set above the field." },
  ],
  "component:width-axis-headline": [
    { to: "tool:easing-editor", why: "Shape the entry curve there; it opens this page with ?ease= set to your curve." },
    { to: "component:caustic-field", why: "A moving field to set the headline over." },
    { to: "component:wipe-comparator", why: "Compare two type settings side by side, one frame each." },
  ],
  "component:wipe-comparator": [
    { to: "component:width-axis-headline", why: "Type that moves on its own axes; compare its settings in a wipe." },
    { to: "component:optical-glass", why: "Glass tiers make a fair before and after: refract against solid." },
  ],
  "component:command-palette": [
    { to: "component:mega-menu", why: "The other half of site navigation: browse with the menu, jump with the palette." },
    { to: "component:trace-waterfall", why: "Keyboard-first in the same way: arrows to move, Enter to act, Escape to leave." },
  ],
  "component:mega-menu": [
    { to: "component:command-palette", why: "Pair it with the palette: browse here, or press Ctrl K and type." },
    { to: "component:optical-glass", why: "A glass header bar for the menu to sit on." },
  ],
};

export type Related = Entry & { why: string };

export function relatedTo(kind: string, slug: string, count = 3): Related[] {
  const self = ALL.find((e) => e.kind === kind && e.slug === slug);
  if (!self) return [];
  const out: Related[] = [];
  const seen = new Set([key(kind, slug)]);
  const add = (e: Entry | undefined, why: string) => {
    if (!e || seen.has(key(e.kind, e.slug)) || out.length >= count) return;
    seen.add(key(e.kind, e.slug));
    out.push({ ...e, why });
  };
  for (const l of LINKS[key(kind, slug)] ?? []) {
    const [k, s] = l.to.split(":");
    add(
      ALL.find((e) => e.kind === k && e.slug === s),
      l.why,
    );
  }
  for (const e of ALL) if (e.kind === "component" && self.family && e.family === self.family) add(e, `Also in the ${self.family} family.`);
  const shared = (e: Entry) => e.tags.filter((t) => self.tags.includes(t));
  for (const e of [...ALL].sort((a, b) => shared(b).length - shared(a).length)) if (shared(e).length) add(e, `Shares ${shared(e).slice(0, 2).join(" and ")}.`);
  // Last, the rest of the collection's components, so every page offers three.
  for (const e of ALL) if (e.kind === "component") add(e, "Also in the Founding Collection.");
  return out;
}
