import type { Template } from "./types";
import { first } from "./types";

export type DeliverableAvailableData = { name: string; title: string; projectName: string; url: string; note?: string | null };

export const deliverableAvailable: Template<DeliverableAvailableData> = {
  name: "deliverable_available",
  label: "Deliverable available",
  when: "When a deliverable is shared with the client.",
  sample: { name: "Dana Sample", title: "Sample workflow specification", projectName: "Sample project (fictional)", url: "https://example.com/portal/deliverables" },
  render: (d) => ({
    subject: `New deliverable: ${d.title}`,
    preheader: `${d.title} is available in your portal.`,
    heading: `${first(d.name)}, a new deliverable is available.`,
    paragraphs: [`${d.title} for ${d.projectName} is in your portal.`, ...(d.note ? [d.note] : [])],
    action: { label: "Open the deliverable", url: d.url },
  }),
};
