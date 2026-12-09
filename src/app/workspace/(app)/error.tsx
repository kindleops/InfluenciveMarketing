"use client";

import Link from "next/link";
import { useEffect } from "react";
import { PButton } from "@/components/portal/ui";
import s from "@/components/workspace/shell/pages.module.css";

/**
 * Recovery for a workspace screen that failed. The frame (navigation,
 * search) keeps working; only this screen is replaced. Server error details
 * are never shown — only the reference that matches the server log.
 */
export default function WorkspaceError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className={s.page}>
      <div className={s.state} role="alert">
        <p className={s.stateKicker}>Something went wrong</p>
        <h1 className={s.stateTitle}>This screen could not be loaded</h1>
        <p className={s.stateBody}>
          Nothing you entered has been lost by leaving this screen. Try again; if it keeps failing, the screen may need a capability your role does not have, or a service it depends on (the database, for example) may be unavailable.
        </p>
        {error.digest && (
          <p className={s.stateRef}>
            Reference <code>{error.digest}</code> — quote it when reporting the problem.
          </p>
        )}
        <div className={s.stateActions}>
          <PButton variant="primary" size="sm" icon="refresh" onClick={() => retry()}>
            Try again
          </PButton>
          <Link href="/workspace/notifications" className={s.stateLink}>
            Notifications
          </Link>
          <Link href="/workspace/projects" className={s.stateLink}>
            Projects
          </Link>
        </div>
      </div>
    </div>
  );
}
