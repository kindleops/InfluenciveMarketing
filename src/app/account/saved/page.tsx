import type { Metadata } from "next";
import { requireCustomer } from "@/server/next/auth";
import { AccountShell } from "../_ui/Shell";
import a from "../_ui/area.module.css";

export async function generateMetadata(): Promise<Metadata> {
  await requireCustomer();
  return { title: "Saved" };
}

/** Server-side saved items arrive with the catalogue (migration 0013, saved_items). Until then: an honest empty state. */
export default async function Saved() {
  const me = await requireCustomer();
  return (
    <AccountShell current="/account/saved" title="Saved">
      <p className={a.empty}>
        Nothing saved yet. Saving resources to your account is on its way; until then, favourites you mark in the resource library stay on this device.
        {!me.verified && " Confirm your email address to use it when it arrives."}
      </p>
    </AccountShell>
  );
}
