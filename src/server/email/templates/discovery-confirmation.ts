import type { Template } from "./types";
import { first, formatDay } from "./types";

export type DiscoveryConfirmationData = { name: string; when: string; durationMinutes?: number; location?: string | null; agenda?: string[]; rescheduleUrl?: string | null };

export const discoveryConfirmation: Template<DiscoveryConfirmationData> = {
  name: "discovery_confirmation",
  label: "Discovery call confirmation",
  when: "When a discovery call is booked with a prospect.",
  sample: { name: "Dana Sample", when: "2027-01-12T15:00:00.000Z", durationMinutes: 45, location: "Video call (link in the calendar invitation)", agenda: ["How requests arrive today", "Systems involved", "What a good outcome looks like"] },
  render: (d) => ({
    subject: `Discovery call confirmed for ${formatDay(d.when)}`,
    preheader: "Your discovery call is booked.",
    heading: `Your discovery call is booked, ${first(d.name)}.`,
    paragraphs: [
      "We will use the time to understand how the work runs today and what would make the biggest difference. No preparation is required; bring examples if you have them.",
      ...(d.agenda?.length ? [`Agenda: ${d.agenda.join("; ")}.`] : []),
    ],
    facts: [
      ["When", `${new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeStyle: "short", timeZone: "UTC" }).format(new Date(d.when))} UTC`],
      ...(d.durationMinutes ? ([["Length", `${d.durationMinutes} minutes`]] as [string, string][]) : []),
      ...(d.location ? ([["Where", d.location]] as [string, string][]) : []),
    ],
    action: d.rescheduleUrl ? { label: "Reschedule", url: d.rescheduleUrl } : undefined,
  }),
};
