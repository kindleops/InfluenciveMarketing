import type { Template } from "./types";
import { first } from "./types";

export type ProjectUpdateData = { name: string; projectName: string; summary: string; highlights?: string[]; next?: string | null; url: string };

export const projectUpdate: Template<ProjectUpdateData> = {
  name: "project_update",
  label: "Project update",
  when: "When the studio posts a written update on an active project.",
  sample: { name: "Dana Sample", projectName: "Sample project (fictional)", summary: "Sample: the intake workflow is built and in internal review.", highlights: ["Sample highlight one", "Sample highlight two"], next: "Sample: client review of version 1.", url: "https://example.com/portal" },
  render: (d) => ({
    subject: `Project update: ${d.projectName}`,
    preheader: d.summary.slice(0, 120),
    heading: `${first(d.name)}, here is where ${d.projectName} stands.`,
    paragraphs: [d.summary, ...(d.highlights?.length ? [`Done since the last update: ${d.highlights.join("; ")}.`] : []), ...(d.next ? [`Next: ${d.next}`] : [])],
    action: { label: "Open the project", url: d.url },
  }),
};
