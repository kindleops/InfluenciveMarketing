import { LabsChrome } from "../_site/LabsChrome";
import { Showcase } from "../_site/discovery/Division";
import s from "../_site/division.module.css";

export const metadata = { title: "Brand kits", description: "Complete identity systems for fictional businesses, to study, customise and download." };

export default function Page() {
  return (
    <LabsChrome division="brand">
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Brand Studio</p>
          <h1 className={s.title}>Brand kits</h1>
          <p className={s.lede}>Complete identity systems for fictional businesses, made to the standard of a real engagement. Study them, change their palettes and download the permitted sources. None of them is client work.</p>
        </header>
        <Showcase kind="kit" ratio="12 / 24" />
      </main>
    </LabsChrome>
  );
}
