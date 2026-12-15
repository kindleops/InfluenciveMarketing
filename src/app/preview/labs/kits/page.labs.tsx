import { LabsChrome } from "../_site/LabsChrome";
import { KitsDiptych } from "../_site/discovery/Division";
import s from "../_site/division.module.css";
import { labsMetadata } from "../_site/seo";
import { LabsJsonLd } from "../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/kits");

export default function Page() {
  return (
    <LabsChrome division="brand">
      <LabsJsonLd path="/preview/labs/kits" />
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Brand Studio</p>
          <h1 className={s.title}>Brand kits</h1>
          <p className={s.lede}>Complete identity systems for fictional businesses, made to the standard of a real engagement. Study them, change their palettes and download the permitted sources. None of them is client work.</p>
        </header>
        <KitsDiptych />
      </main>
    </LabsChrome>
  );
}
