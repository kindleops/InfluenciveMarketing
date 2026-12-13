"use client";

import { useMemo } from "react";
import Link from "next/link";
import { FICTIONAL_LINE, shareQuery } from "@/labs/kits/halvarre/brand";
import { guidelinesParts } from "@/labs/kits/halvarre/guidelines";
import { useKitConfig } from "../useKitConfig";
import s from "./guidelines.module.css";

/* The printable guidelines: the same document the ZIP carries, generated
   from the settings in the URL, laid out as A4 sheets. Print or save as PDF
   from the browser; the toolbar does not print. */

export function GuidelinesView() {
  const [cfg] = useKitConfig();
  const parts = useMemo(() => guidelinesParts(cfg, "page"), [cfg]);
  return (
    <div className={s.wrap}>
      <style dangerouslySetInnerHTML={{ __html: parts.css }} />
      <header className={`${s.toolbar} hvg-toolbar`}>
        <Link href={`/preview/labs/kits/halvarre${shareQuery(cfg)}`} className={s.back}>
          Back to the kit
        </Link>
        <p className={s.meta}>
          Halvarre identity guidelines · {parts.pages} A4 pages · {FICTIONAL_LINE}
        </p>
        <button type="button" className={s.print} onClick={() => window.print()}>
          Print or save as PDF
        </button>
      </header>
      <main id="main" className="hvg" dangerouslySetInnerHTML={{ __html: parts.body }} />
    </div>
  );
}
