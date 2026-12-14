import { LabsChrome } from "../../_site/LabsChrome";
import { Composer } from "./Composer";

export const metadata = { title: "Composer (proof of concept)" };

export default function Page() {
  return (
    <LabsChrome division="playgrounds">
      <Composer />
    </LabsChrome>
  );
}
