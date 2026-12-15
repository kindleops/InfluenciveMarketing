import { redirect } from "next/navigation";
import { legacyTarget } from "../../../_site/legacy";

/* The practice's kit moved to /preview/labs/kits/fenholm on 15 Dec (doc 20
   section 6). Old links, subpages included, follow it with their query string
   ("fw-" keys become "fh-"). */
type Props = { params: Promise<{ rest?: string[] }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LegacyRedirect({ params, searchParams }: Props) {
  redirect(legacyTarget("kits", (await params).rest, await searchParams));
}
