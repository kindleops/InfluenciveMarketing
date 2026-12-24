"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};
const apple = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

/**
 * Whether the search shortcut is drawn as ⌘ K (Apple keyboards) or Ctrl K.
 * Both work everywhere; only the hint differs. The server cannot know, so it
 * draws ⌘ and the hint is corrected right after hydration.
 */
export const useAppleKeys = () => useSyncExternalStore(never, apple, () => true);
