import { redirect } from "next/navigation";
import { legacyTarget } from "../../_site/legacy";

/* The collection moved to brand-launch-fenholm on 15 Dec (doc 20 section 6). */
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LegacyRedirect({ searchParams }: Props) {
  redirect(legacyTarget("collections", undefined, await searchParams));
}
