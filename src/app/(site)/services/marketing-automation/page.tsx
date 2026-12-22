import type { Metadata } from "next";
import { benchMetadata } from "@/components/bench/eng/ServiceBench";
import { AutomationPage } from "@/components/decisions/flagship/automation/AutomationPage";

/*
 * /services/marketing-automation, a page of its own: the hero, one month of
 * enquiries played under two sets of rules
 * (src/components/decisions/flagship/automation), and the register, the
 * limits and the working method around it.
 *
 * This static segment takes /services/marketing-automation from
 * services/[slug]; its [industry] child keeps the industry pages on the
 * shared combo page. Delete this folder to restore the template here.
 */

export function generateMetadata(): Metadata {
  return benchMetadata("marketing-automation");
}

export default function MarketingAutomationServicePage() {
  return <AutomationPage />;
}
