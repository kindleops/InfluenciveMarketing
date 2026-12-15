import Link from "next/link";
import { Wordmark } from "@/components/brand/BrandMark";
import s from "@/components/account/account.module.css";
import a from "./area.module.css";
import { customerSignOut } from "../customer-actions";

const NAV = [
  { href: "/account", label: "Overview" },
  { href: "/account/profile", label: "Profile" },
  { href: "/account/saved", label: "Saved" },
  { href: "/account/email", label: "Email preferences" },
] as const;

/** The signed-in customer area: the account card, wider, with a section nav and sign-out. */
export function AccountShell({ current, title, lead, children }: { current: (typeof NAV)[number]["href"]; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <main className={s.page}>
      <div className={`${s.card} ${s.wide}`}>
        <div className={a.top}>
          <Link href="/" className={a.home} aria-label="Back to the website">
            <Wordmark />
          </Link>
          <form action={customerSignOut}>
            <button type="submit" className={a.signout}>
              Sign out
            </button>
          </form>
        </div>
        <nav aria-label="Account">
          <ul className={a.nav}>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={n.href === current ? "page" : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h1 className={s.title}>{title}</h1>
          {lead && <p className={s.lead}>{lead}</p>}
        </div>
        {children}
      </div>
    </main>
  );
}
