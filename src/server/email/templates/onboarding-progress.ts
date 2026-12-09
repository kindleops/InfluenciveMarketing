import type { Template } from "./types";
import { first } from "./types";

export type OnboardingProgressData = { name: string; projectName: string; done: number; total: number; nextItems?: string[]; url: string };

export const onboardingProgress: Template<OnboardingProgressData> = {
  name: "onboarding_progress",
  label: "Onboarding progress",
  when: "When onboarding items are outstanding, or onboarding completes.",
  sample: { name: "Dana Sample", projectName: "Sample project (fictional)", done: 3, total: 6, nextItems: ["Systems access", "Stakeholders"], url: "https://example.com/portal/onboarding" },
  render: (d) => {
    const complete = d.total > 0 && d.done >= d.total;
    return {
      subject: complete ? `Onboarding complete: ${d.projectName}` : `Onboarding: ${d.done} of ${d.total} items done`,
      preheader: complete ? "Everything we need is in. The project is active." : "A few onboarding items are still open.",
      heading: complete ? `Onboarding is complete, ${first(d.name)}.` : `${first(d.name)}, a few onboarding items are still open.`,
      paragraphs: complete
        ? ["Thank you. We have everything we need to start, and the project is now active."]
        : ["These answers let us start work without a long kickoff questionnaire.", ...(d.nextItems?.length ? [`Still open: ${d.nextItems.join(", ")}.`] : [])],
      facts: [["Project", d.projectName], ["Progress", `${d.done} of ${d.total} items`]],
      action: { label: complete ? "Open your portal" : "Continue onboarding", url: d.url },
    };
  },
};
