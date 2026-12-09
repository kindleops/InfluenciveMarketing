import { cookies } from "next/headers";
import { getDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { notificationCounts } from "@/server/notifications";
import { WorkspaceShell } from "@/components/workspace/Shell";

/** Every workspace page: a signed-in staff member, or the sign-in page. */
export default async function WorkspaceApp({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const db = await getDb();
  const unread = db ? (await notificationCounts(db, staff).catch(() => ({ unread: 0 }))).unread : 0;
  const collapsed = (await cookies()).get("asx_nav")?.value === "collapsed";
  return (
    <WorkspaceShell user={{ name: staff.name, role: staff.role, email: staff.email }} notices={unread} collapsed={collapsed}>
      {children}
    </WorkspaceShell>
  );
}
