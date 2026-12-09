import type { ReactNode } from "react";
import { brand } from "@/config/brand";
import { STAFF_LABEL, type StaffRole } from "@/server/auth/roles";
import { navFor, mobilePrimary, quickFor } from "./shell/nav";
import { ShellFrame } from "./shell/ShellFrame";

/**
 * The workspace frame. The server decides what this role may see (navigation
 * and quick-create are filtered by capability); the client pieces handle
 * interaction: collapsible sidebar, breadcrumbs, command palette, notification
 * bell, shortcuts and the phone navigation. Every page still authorizes
 * itself — hidden navigation is not authorization.
 */
export function WorkspaceShell({
  user,
  notices,
  collapsed = false,
  children,
}: {
  user: { name: string; role: StaffRole; email?: string };
  notices: number;
  collapsed?: boolean;
  children: ReactNode;
}) {
  const nav = navFor(user.role);
  return (
    <ShellFrame
      nav={nav}
      mobile={mobilePrimary(nav)}
      quick={quickFor(user.role)}
      user={{ name: user.name, role: STAFF_LABEL[user.role], email: user.email ?? "" }}
      org={brand.name}
      unread={notices}
      initialCollapsed={collapsed}
    >
      {children}
    </ShellFrame>
  );
}
