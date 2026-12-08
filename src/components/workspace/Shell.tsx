import Link from "next/link";
import type { ReactNode } from "react";
import { Ascent } from "@/components/brand/Ascent";
import { Icon, type IconName } from "@/components/portal/ui";
import { brand } from "@/config/brand";
import { STAFF_LABEL, type StaffRole } from "@/server/auth/roles";
import { signOut } from "@/app/workspace/auth-actions";
import { NavLink } from "./NavLink";
import s from "./shell.module.css";

/**
 * The workspace frame: a quiet sidebar (navigation is the only glass), one
 * column of work. Fast before beautiful; the brand appears once, small.
 */
const NAV: { group: string; items: { href: string; label: string; icon: IconName }[] }[] = [
  { group: "Command", items: [{ href: "/workspace", label: "Command center", icon: "command" }] },
  {
    group: "Commercial",
    items: [
      { href: "/workspace/pipeline", label: "Pipeline", icon: "columns" },
      { href: "/workspace/opportunities", label: "Opportunities", icon: "target" },
      { href: "/workspace/companies", label: "Companies", icon: "layers" },
      { href: "/workspace/contacts", label: "Contacts", icon: "team" },
      { href: "/workspace/tasks", label: "Tasks", icon: "check" },
    ],
  },
  {
    group: "Delivery",
    items: [
      { href: "/workspace/projects", label: "Projects", icon: "deliverables" },
      { href: "/workspace/billing", label: "Billing", icon: "billing" },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/workspace/automation", label: "Automation", icon: "bolt" },
      { href: "/workspace/settings", label: "Authority & integrations", icon: "settings" },
    ],
  },
];

export function WorkspaceShell({ user, notices, children }: { user: { name: string; role: StaffRole }; notices: number; children: ReactNode }) {
  return (
    <div className={s.shell}>
      <a href="#main" className="sr-only">
        Skip to content
      </a>
      <aside className={s.side} aria-label="Workspace">
        <Link href="/workspace" className={s.brand}>
          <Ascent variant="mark" className={s.mark} />
          <span>
            {brand.name}
            <small>Workspace</small>
          </span>
        </Link>
        <nav className={s.nav} aria-label="Workspace sections">
          {NAV.map((g) => (
            <div key={g.group} className={s.group}>
              <p className={s.groupLabel}>{g.group}</p>
              <ul role="list">
                {g.items.map((i) => (
                  <li key={i.href}>
                    <NavLink href={i.href} className={s.link} exact={i.href === "/workspace"}>
                      <Icon name={i.icon} size={17} />
                      <span>{i.label}</span>
                      {i.href === "/workspace" && notices > 0 && <b className={s.badge}>{notices}</b>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className={s.me}>
          <span className={s.meName}>
            {user.name}
            <small>{STAFF_LABEL[user.role]}</small>
          </span>
          <form action={signOut}>
            <button type="submit" className={s.signout} aria-label="Sign out">
              <Icon name="logout" size={17} />
            </button>
          </form>
        </div>
      </aside>
      <main id="main" className={s.main}>
        {children}
      </main>
    </div>
  );
}
