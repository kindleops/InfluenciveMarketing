import Link from "next/link";
import s from "@/components/workspace/shell/pages.module.css";

/** A record that does not exist, or that this account cannot see. */
export default function WorkspaceNotFound() {
  return (
    <div className={s.page}>
      <div className={s.state}>
        <p className={s.stateKicker}>Not found</p>
        <h1 className={s.stateTitle}>That record isn’t here</h1>
        <p className={s.stateBody}>It may have been removed, the link may be incomplete, or it may belong to an area your role cannot open. Search with ⌘K (Ctrl+K), or go back to a list.</p>
        <div className={s.stateActions}>
          <Link href="/workspace/opportunities" className={s.stateLink}>
            Opportunities
          </Link>
          <Link href="/workspace/companies" className={s.stateLink}>
            Companies
          </Link>
          <Link href="/workspace/projects" className={s.stateLink}>
            Projects
          </Link>
        </div>
      </div>
    </div>
  );
}
