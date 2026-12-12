import type { IconName } from "@/components/portal/ui/Icon";
import type { StaffCapability, StaffRole } from "@/server/auth/roles";
import { staffCan } from "@/server/auth/roles";

/**
 * Workspace navigation, grouped by responsibility. Each item names the
 * capability its route requires; the shell shows only what the role can
 * open. Hidden navigation is not authorization — every page checks again.
 */
export type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  /** Any one of these capabilities opens the route. Empty = every staff member. */
  caps: StaffCapability[];
  /** `g` + key jumps here. */
  key?: string;
  /** Exact path match only (the command center). */
  exact?: boolean;
  /** Match a query parameter too (Clients = companies?status=client). */
  query?: [string, string];
  /** Shown as a count badge. */
  badge?: "notifications";
};
export type NavGroup = { group: string; items: NavItem[] };

export const NAV: NavGroup[] = [
  {
    group: "Overview",
    items: [
      { href: "/workspace", label: "Command center", icon: "command", caps: ["reports.read"], key: "h", exact: true },
      { href: "/workspace/notifications", label: "Notifications", icon: "bell", caps: [], key: "n", badge: "notifications" },
    ],
  },
  {
    group: "Commercial",
    items: [
      { href: "/workspace/pipeline", label: "Pipeline", icon: "columns", caps: ["crm.read"], key: "p" },
      { href: "/workspace/opportunities", label: "Opportunities", icon: "target", caps: ["crm.read"], key: "o" },
      { href: "/workspace/companies", label: "Companies", icon: "layers", caps: ["crm.read"], key: "c" },
      { href: "/workspace/contacts", label: "Contacts", icon: "team", caps: ["crm.read"] },
      { href: "/workspace/proposals", label: "Proposals", icon: "send", caps: ["crm.read"], key: "r" },
      { href: "/workspace/agreements", label: "Agreements", icon: "file", caps: ["crm.read"], key: "a" },
      { href: "/workspace/tasks", label: "Tasks", icon: "check", caps: ["crm.read"], key: "t" },
      { href: "/workspace/revenue", label: "Revenue", icon: "signal", caps: ["reports.read"] },
    ],
  },
  {
    group: "Delivery",
    items: [
      { href: "/workspace/projects", label: "Projects", icon: "deliverables", caps: ["project.read"], key: "j" },
      { href: "/workspace/companies?status=client", label: "Clients", icon: "account", caps: ["crm.read"], query: ["status", "client"] },
      { href: "/workspace/billing", label: "Billing", icon: "billing", caps: ["invoice.read"], key: "b" },
    ],
  },
  {
    group: "Intelligence",
    items: [{ href: "/workspace/intelligence", label: "Intelligence", icon: "signal", caps: ["intelligence.run"], key: "i" }],
  },
  {
    group: "Operations",
    items: [
      { href: "/workspace/automation", label: "Automations", icon: "bolt", caps: ["events.manage"] },
      { href: "/workspace/integrations", label: "Integrations", icon: "integrations", caps: ["integrations.read"] },
      { href: "/workspace/readiness", label: "Readiness", icon: "flag", caps: ["integrations.read"] },
    ],
  },
  {
    group: "Admin",
    items: [
      { href: "/workspace/catalog", label: "Catalog", icon: "grid", caps: ["catalog.write", "reports.read"] },
      { href: "/workspace/commercial", label: "Commercial model", icon: "layers", caps: ["catalog.write", "reports.read"] },
      // catalog.write = founder or executive: the register's readers (founders record, executives read).
      { href: "/workspace/decisions", label: "Founder decisions", icon: "approvals", caps: ["catalog.write"] },
      { href: "/workspace/settings", label: "Settings", icon: "settings", caps: [], key: "s" },
      { href: "/workspace/account/security", label: "Account security", icon: "lock", caps: [] },
    ],
  },
];

export const allowed = (role: StaffRole, item: NavItem) => !item.caps.length || item.caps.some((c) => staffCan(role, c));

export function navFor(role: StaffRole): NavGroup[] {
  return NAV.map((g) => ({ group: g.group, items: g.items.filter((i) => allowed(role, i)) })).filter((g) => g.items.length);
}

/** Bottom-bar destinations on phones: the four most used for this role. */
const MOBILE_PRIORITY = ["/workspace", "/workspace/pipeline", "/workspace/projects", "/workspace/tasks", "/workspace/opportunities", "/workspace/companies"];
export function mobilePrimary(groups: NavGroup[]): NavItem[] {
  const flat = groups.flatMap((g) => g.items).filter((i) => i.href !== "/workspace/notifications");
  const picked = MOBILE_PRIORITY.map((h) => flat.find((i) => i.href === h)).filter((i): i is NavItem => Boolean(i));
  for (const i of flat) if (picked.length < 4 && !picked.includes(i)) picked.push(i);
  return picked.slice(0, 4);
}

/** Quick-create: links to the existing create flows only. */
export type QuickItem = { href: string; label: string; hint: string; icon: IconName; caps: StaffCapability[] };
export const QUICK_CREATE: QuickItem[] = [
  { href: "/workspace/opportunities", label: "Task", hint: "Added on an opportunity", icon: "check", caps: ["crm.write"] },
  { href: "/workspace/opportunities", label: "Opportunity note", hint: "Open an opportunity, then add a note", icon: "comment", caps: ["crm.write"] },
  { href: "/workspace/projects", label: "Deliverable", hint: "Added on a project", icon: "deliverables", caps: ["project.write"] },
  { href: "/workspace/billing", label: "Invoice record", hint: "Manual invoice on Billing", icon: "billing", caps: ["invoice.write"] },
  { href: "/workspace/settings", label: "Staff member", hint: "Invite from Settings", icon: "team", caps: ["users.manage"] },
];
export const quickFor = (role: StaffRole) => QUICK_CREATE.filter((q) => q.caps.some((c) => staffCan(role, c)));

/** Second-level labels for breadcrumbs on record pages. */
export const SUBPAGE_LABEL: Record<string, string> = { audit: "Audit report", preview: "Preview", security: "Security", edit: "Edit", new: "New" };
