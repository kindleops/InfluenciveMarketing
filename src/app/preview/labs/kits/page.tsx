import { LabsChrome } from "../_site/LabsChrome";
import { DivisionGallery } from "../_site/discovery/DivisionGallery";
import s from "../_site/division.module.css";

export const metadata = { title: "Brand kits" };

export default function Page() {
  return (
    <LabsChrome division="brand">
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Brand Studio</p>
          <h1 className={s.title}>Brand kits</h1>
          <p className={s.lede}>Complete identity systems for fictional businesses, made to the standard of a real engagement. Study them, customise them and download the permitted sources. None of them is client work.</p>
        </header>
        <DivisionGallery kind="kit" sizes={["wide", "mid"]} />
      </main>
    </LabsChrome>
  );
}
