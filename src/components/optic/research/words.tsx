import type { ReactNode } from "react";

/** A compound holds together: no line ends on the hyphen inside it. */
export function whole(text: string): ReactNode {
  const bits = text.split(/([\w’]+(?:-[\w’]+)+)/);
  if (bits.length < 2) return text;
  return bits.map((x, i) =>
    i % 2 ? (
      <span key={i} style={{ whiteSpace: "nowrap" }}>
        {x}
      </span>
    ) : (
      x
    ),
  );
}
