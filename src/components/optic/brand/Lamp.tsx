"use client";

import type { InputHTMLAttributes, Ref } from "react";
import s from "./brand.module.css";

/* The hand on a light: a native range drawn as a thin rail and a lit knob. Arrows, Home and End are the browser's. */
export function Lamp({ label, ref, ...rest }: { label: string; ref?: Ref<HTMLInputElement> } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={s.lamp}>
      <span>{label}</span>
      <input ref={ref} type="range" {...rest} />
    </label>
  );
}
