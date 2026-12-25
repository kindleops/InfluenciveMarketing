"use client";

import { useState } from "react";
import { Switch } from "@/components/optic/controls";
import o from "@/components/optic/optic.module.css";
import { Behind } from "./Behind";
import { src } from "./parts";
import type { Shoot } from "./types";
import s from "./social.module.css";

/** The same picture three times, further from the lamp each time: how far a post carries by itself. */
export function Falloff({ shoot }: { shoot: Shoot }) {
  const [paid, setPaid] = useState(false);
  const [open, setOpen] = useState(false);
  const x = shoot.setups.find((y) => y.key === shoot.paid.best)!;
  const pic = (small = false) => <img src={src(shoot.id, x.key, x.cover, small)} alt="" width={small ? 420 : 960} height={small ? 280 : 640} loading="lazy" decoding="async" />;
  return (
      <div className={o.wrap} data-paid={paid || undefined} data-open={open || undefined}>
        <Behind id="reach-title" title="How far a post carries by itself" className={o.headline} open={open} onTurn={() => setOpen(!open)} />
        <ol className={s.far} role="list">
          <li>
            <span>{pic()}</span>
            <h4 className={o.sub}>People who already follow you</h4>
            <p>Some of them see it. This is what organic does well: it keeps you familiar, and it gives people who like you something to pass on.</p>
          </li>
          <li>
            <span>{pic(true)}</span>
            <h4 className={o.sub}>People the app decides to show</h4>
            <p>If the first group stops, watches or sends it on, the app tries it on others. You can earn this. You cannot schedule it.</p>
          </li>
          <li>
            <span>{pic(true)}</span>
            <h4 className={o.sub}>People who have never heard of you</h4>
            <p>{paid ? "Now you choose who, where and for how long, and it is labeled as an ad. It stops the day you stop paying." : "Mostly dark. If you need a number of strangers by a certain date, a post will not get you there."}</p>
          </li>
        </ol>
        <div className={s.pay}>
          <div data-js="">
            <Switch checked={paid} onChange={(e) => setPaid(e.target.checked)}>
              Put money behind it
            </Switch>
          </div>
          <div>
            <p>Only behind a post that has already earned attention, and only when:</p>
            <ul role="list">
              {shoot.paid.before.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
  );
}
