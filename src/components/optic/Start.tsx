"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type { NeedId } from "@/content/intake";

/** The way into the project intake. It takes along what the page was about (need) and which part of the site it was on (from), for attribution. */
export function Start({ need, children = "Start a project" }: { need?: NeedId; children?: ReactNode }) {
  const from = (usePathname() ?? "/").split("/")[1] || "home";
  const q = new URLSearchParams({ ...(need ? { need } : {}), from });
  return (
    <Button href={`/start?${q}`} size="lg" arrow>
      {children}
    </Button>
  );
}
