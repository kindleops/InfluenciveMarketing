import { LabsChrome } from "../../_site/LabsChrome";
import { Playground } from "./Playground";

export const metadata = { title: "Optical glass playground" };

export default function Page() {
  return (
    <LabsChrome division="playgrounds">
      <Playground />
    </LabsChrome>
  );
}
