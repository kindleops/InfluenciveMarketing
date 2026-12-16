/**
 * Re-mounts on every navigation. A new route is complete on its first frame:
 * there is no curtain and no entrance animation between pages. (The home
 * page's own title sequence on a first visit is separate and unchanged.)
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
