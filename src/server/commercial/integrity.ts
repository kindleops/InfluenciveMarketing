/**
 * Checks the service register against the public site, the managed-service
 * offerings and the pricing policies, so no system can present a service the
 * register does not define. Tests assert an empty list.
 */
import { servicePages } from "../../content/commercial/services";
import { MANAGED } from "../../content/offerings";
import { POLICY_KEYS } from "../catalog";
import { registerProblems } from "./register";

export function registerIntegrity(): string[] {
  return registerProblems({ pageSlugs: servicePages.map((p) => p.slug), offeringSlugs: MANAGED.map((m) => m.slug), policyKeys: POLICY_KEYS });
}
