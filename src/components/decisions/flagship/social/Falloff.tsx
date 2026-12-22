"use client";

import { useState } from "react";
import env from "../../material/environments.module.css";
import { src } from "./parts";
import type { Shoot } from "./types";
import s from "./social.module.css";

/** The same picture three times, further from the lamp each time: how far a post carries by itself. */
export function Falloff({ shoot }: { shoot: Shoot }) {
  const [paid, setPaid] = useState(false);
  const x = shoot.setups.find((y) => y.key === shoot.paid.best)!;
  const pic = (small = false) => <img src={src(shoot.id, x.key, x.cover, small)} alt="" width={small ? 420 : 960} height={small ? 280 : 640} loading="lazy" decoding="async" />;
  return (
    <div className={`${env.dusk} ${s.falloff}`} data-paid={paid || undefined} id="reach">
      <div className={s.wrap}>
        <h3 className={s.h3}>How far a post carries by itself</h3>
        <ol className={s.far} role="list">
          <li>
            <span>{pic()}</span>
            <h4>People who already follow you</h4>
            <p>Some of them see it. This is what organic does well: it keeps you familiar, and it gives people who like you something to pass on.</p>
          </li>
          <li>
            <span>{pic(true)}</span>
            <h4>People the app decides to show</h4>
            <p>If the first group stops, watches or sends it on, the app tries it on others. You can earn this. You cannot schedule it.</p>
          </li>
          <li>
            <span>{pic(true)}</span>
            <h4>People who have never heard of you</h4>
            <p>{paid ? "Now you choose who, where and for how long, and it is labeled as an ad. It stops the day you stop paying." : "Mostly dark. If you need a number of strangers by a certain date, a post will not get you there."}</p>
          </li>
        </ol>
        <div className={s.pay}>
          <label className={s.switch} data-js="">
            <input type="checkbox" role="switch" checked={paid} onChange={(e) => setPaid(e.target.checked)} />
            <i aria-hidden="true" />
            <span>Put money behind it</span>
          </label>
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
    </div>
  );
}
