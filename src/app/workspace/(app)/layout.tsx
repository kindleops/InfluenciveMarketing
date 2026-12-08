import { getDb } from "@/server/db";
import { requireStaff } from "@/server/next/auth";
import { WorkspaceShell } from "@/components/workspace/Shell";

/** Every workspace page: a signed-in staff member, or the sign-in page. */
export default async function WorkspaceApp({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  const db = await getDb();
  const unread = db ? Number((await db.get<{ n: number }>("SELECT COUNT(*) AS n FROM notifications WHERE user_id = ? AND read_at IS NULL", [staff.id]))?.n ?? 0) : 0;
  return (
    <WorkspaceShell user={{ name: staff.name, role: staff.role }} notices={unread}>
      {children}
    </WorkspaceShell>
  );
}
