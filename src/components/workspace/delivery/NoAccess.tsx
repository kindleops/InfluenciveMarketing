import { PageHead } from "@/components/portal/ui";
import { Notice } from "@/components/workspace/ui";
import s from "./delivery.module.css";

/** Shown instead of a screen the signed-in role has no capability for. */
export function NoAccess({ title, needs }: { title: string; needs: string }) {
  return (
    <div className={s.page}>
      <PageHead title={title} />
      <Notice tone="warn" title="Not available for your role">
        This screen needs the “{needs}” capability. The founder can change roles in Settings.
      </Notice>
    </div>
  );
}
