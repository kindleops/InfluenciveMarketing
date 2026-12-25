import env from "../../material/environments.module.css";
import { PIECES } from "./pieces";
import s from "./proof.module.css";

/*
 * The page's own article as it lies on the editor's desk: anyone's line
 * struck, the one line that is theirs underlined. It holds the first screen
 * until the photograph of the same sheet is there (ContentPage.tsx).
 */
export function Proof() {
  const p = PIECES.service;
  const anyone = p.draft[0].text;
  const own = p.draft.find((d) => d.own)!.text;
  return (
    <figure className={`${env.porcelain} ${s.proof}`} role="img" aria-label="A sheet of the page’s example article under an editor’s pencil: a general line is struck out, and one sentence about a roof in Dayton is underlined in peach.">
      <div className={s.sheet} aria-hidden="true">
        <p className={s.title}>{p.title}</p>
        <p className={s.text}>
          <span className={s.out}>{anyone}</span>
        </p>
        <p className={s.text}>
          <span className={s.own}>{own}</span>
        </p>
      </div>
    </figure>
  );
}
