import { Skeleton, SkeletonCard } from "@/components/workspace/ui";
import s from "@/components/workspace/shell/pages.module.css";

/** Shown inside the frame while a workspace screen loads: the shape of a page, not a spinner. */
export default function Loading() {
  return (
    <div className={s.page} aria-busy="true">
      <p className="sr-only" role="status">
        Loading…
      </p>
      <div className={s.skelHead} aria-hidden="true">
        <Skeleton h={12} w={120} />
        <Skeleton h={28} w="min(420px, 70%)" />
        <Skeleton h={12} w="min(560px, 90%)" />
      </div>
      <div className={s.skelStats} aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <Skeleton h={10} w="50%" />
            <Skeleton h={24} w="40%" />
          </div>
        ))}
      </div>
      <div className={s.skelGrid} aria-hidden="true">
        <SkeletonCard rows={5} />
        <SkeletonCard rows={5} />
      </div>
      <SkeletonCard rows={6} />
    </div>
  );
}
