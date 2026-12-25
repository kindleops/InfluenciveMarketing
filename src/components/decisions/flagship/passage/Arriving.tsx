"use client";

import { useEffect, useRef, useState } from "react";
import s from "./arriving.module.css";

/*
 * The bill in the opening photograph arrives. One camera took the tube empty,
 * the capsule alone and the brass mouth in front of it, so the capsule can
 * come down the tube and settle behind the mouth. It happens once, when all
 * three have loaded; then this whole layer gives way to the photograph
 * underneath, which has the capsule and its shadow in it. Without script or
 * with reduced motion only that photograph is there.
 */
const HAND = "(max-width: 69.9375em)";
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

function Shot({ part }: { part: "base" | "capsule" | "front" }) {
  const at = (frame: string, type: string) => `/optic/still/workflow-tube-${part}-${frame}.${type}`;
  return (
    <picture className={s.shot} data-part={part}>
      <source media="(prefers-reduced-motion: reduce)" srcSet={BLANK} />
      <source media={HAND} type="image/avif" srcSet={at("tall", "avif")} width={1000} height={1200} />
      <source media={HAND} type="image/webp" srcSet={at("tall", "webp")} width={1000} height={1200} />
      <source type="image/avif" srcSet={at("wide", "avif")} width={2000} height={1200} />
      <img src={at("wide", "webp")} alt="" width={2000} height={1200} decoding="async" fetchPriority={part === "base" ? "high" : undefined} />
    </picture>
  );
}

export function Arriving() {
  const over = useRef<HTMLDivElement>(null);
  const [go, setGo] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    let gone = false;
    Promise.all([...over.current!.querySelectorAll("img")].map((i) => i.decode())).then(
      () => gone || setGo(true),
      () => gone || setDone(true),
    );
    return () => {
      gone = true;
    };
  }, []);
  if (done) return null;
  return (
    <div ref={over} className={s.over} data-go={go ? "" : undefined} aria-hidden="true" onAnimationEnd={(e) => e.target === over.current && setDone(true)}>
      <div className={s.frame}>
        <Shot part="base" />
        <Shot part="capsule" />
        <Shot part="front" />
      </div>
    </div>
  );
}
