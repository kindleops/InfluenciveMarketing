"use client";

/*
 * Memoised wrappers for the shared demo controls. A demo re-renders on every
 * frame of its timeline; the controls only change when the beat, the play
 * state or the chosen scenario does, so they skip the frames in between.
 */
import { memo, type ComponentProps } from "react";
import { Scenarios, Transport } from "../live/Controls";

type TP = ComponentProps<typeof Transport>;

/**
 * The step handlers are rebuilt each frame by the timeline, but they only
 * depend on the beat index (and replay on the motion setting, which canPlay
 * mirrors), so equal data props mean equal behaviour.
 */
export const TransportM = memo(
  Transport,
  (a: TP, b: TP) => a.label === b.label && a.i === b.i && a.n === b.n && a.playing === b.playing && a.canPlay === b.canPlay && a.beatLabel === b.beatLabel && a.onToggle === b.onToggle && a.onReplay === b.onReplay,
);

type SP = ComponentProps<typeof Scenarios<string>>;

export const ScenariosM = memo(
  Scenarios,
  (a: SP, b: SP) => a.label === b.label && a.value === b.value && a.onChange === b.onChange && a.options.length === b.options.length && a.options.every((o, k) => o.id === b.options[k].id && o.label === b.options[k].label),
) as typeof Scenarios;
