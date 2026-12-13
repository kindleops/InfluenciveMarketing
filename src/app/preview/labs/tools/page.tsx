import { LabsChrome } from "../_site/LabsChrome";
import { ResourceIndex } from "../_site/ResourceIndex";
import s from "../_site/division.module.css";

export const metadata = { title: "Tools" };

export default function Page() {
  return (
    <LabsChrome division="tools">
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Tools</p>
          <h1 className={s.title}>Tools</h1>
          <p className={s.lede}>Utilities that run entirely in your browser. Nothing you enter is uploaded, nothing needs an account, and every result can be exported or shared as a link.</p>
        </header>
        <ResourceIndex kind="tool" title="Index" />
      </main>
    </LabsChrome>
  );
}
