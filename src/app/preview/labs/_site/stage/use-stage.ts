"use client";

import { useUrlState } from "../url-state";

/* The preview stage's own settings: phone width and the light environment.
   They live in the URL beside each demo's settings (keys `view` and `env`,
   which no demo uses), so a copied link opens the same stage. */

export type StageView = "desktop" | "phone";
export type StageEnv = "dark" | "light";

const DEFAULTS = { view: "desktop", env: "dark" };
type Raw = typeof DEFAULTS;
const accept = (n: Raw): Raw => ({ view: n.view === "phone" ? "phone" : "desktop", env: n.env === "light" ? "light" : "dark" });

export type StageState = {
  view: StageView;
  env: StageEnv;
  setView: (v: StageView) => void;
  setEnv: (v: StageEnv) => void;
  reset: () => void;
};

export function useStage(): StageState {
  const [st, set, reset] = useUrlState(DEFAULTS, accept);
  return {
    view: st.view as StageView,
    env: st.env as StageEnv,
    setView: (v) => set("view", v),
    setEnv: (v) => set("env", v),
    reset,
  };
}

/** Phone preview size, in CSS pixels (an iPhone 14 class viewport). */
export const PHONE_WIDTH = 390;
export const PHONE_HEIGHT = 844;
