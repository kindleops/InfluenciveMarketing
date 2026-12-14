# Stage 3 cinematic performance

Phase II, F-14D-P2A §04. **Status: engineering changes made; real-device
measurement still to do.** This document does not declare the performance
problem resolved. It records what changed, what was measured, what could not be
measured here, and the procedure for measuring on real devices.

## What changed

| Area | Change | Where |
|---|---|---|
| Poster first | Every 3D scene paints a still poster (AI agents floor, Biluxr silk) and only fades the live canvas in after its first drawn frame. | `ai-agents/Stage.tsx`, `biluxr/Silk.tsx` |
| Reduced motion | Under `prefers-reduced-motion: reduce` no scene is created at all: no WebGL context, no shader compile, no geometry. The poster and the live labels carry every state. | `ai-agents/Stage.tsx`, `biluxr/Silk.tsx`, homepage heroes |
| GPU detection | `gpuWorthTrying()` skips WebGL on Save-Data, under 2 GB device memory or under 3 logical cores. Contexts are requested with `failIfMajorPerformanceCaveat`, and a context that reports a software renderer (SwiftShader, llvmpipe, and so on) is released and the poster kept. `?gl` in the URL forces the scene for testing. | `stage3/gpu.ts` |
| Non-blocking compile | Three.js scenes warm with `renderer.compileAsync` and draw nothing until it resolves. The Biluxr shader uses `KHR_parallel_shader_compile` and polls completion in animation frames; boot waits for an idle callback. | `ai-agents/scene.ts`, `biluxr/Silk.tsx` |
| Adaptive quality | Device pixel ratio is capped; Biluxr lowers its render scale on slow frames (0.55 down to 0.35) and then halves its frame rate. | `ai-agents/scene.ts`, `biluxr/Silk.tsx` |
| Offscreen suspension | Scenes stop their loop when out of view or when the tab is hidden; homepage demos run on one shared clock and at most two animate at once (the scheduler picks the most visible). | `ai-agents/Stage.tsx`, `home2/live/scheduler.ts`, `home2/live/clock.ts` |
| Disposal | Scenes dispose geometry, materials, render targets and the renderer on unmount and on context loss. | `ai-agents/scene.ts`, `biluxr/Silk.tsx` |
| Long pages | AI agents' lower sections use `content-visibility: auto`, so their layout and paint are skipped until they near the viewport. | `ai-agents/lower.module.css` |

Dynamic import of the graphics library is in place, but it is not counted as a
fix on its own: the measurements below are what matter.

## AI agents under reduced motion: what the blocking time was

Measured on a production build in headless Chromium with a 4x CPU throttle,
desktop viewport, reduced motion, first 4 seconds after load:

- No canvas is created, and the three.js chunk is not requested.
- Main-thread task time about 1.24 s: script about 0.35 s, layout about 0.30 s,
  style about 0.09 s, the rest parsing and painting a 2,300-node page with
  1,200 CSS rules.
- So the remaining blocking time is the size of the page and its hydration,
  not the floor. The `content-visibility` change targets the layout share; see
  the table below for the result.

Before and after the `content-visibility` change, same build settings, one run
each (single runs are noisy; treat differences under about 50 ms as noise):

| Page, mode, viewport | Total blocking time | Longest task | Layout | Style |
|---|---|---|---|---|
| AI agents, reduced motion, 1440 (before) | 600 ms | 421 ms | 303 ms | 87 ms |
| AI agents, reduced motion, 1440 (after) | 149 ms | 151 ms | 212 ms | 46 ms |
| AI agents, default (poster), 1440 (before) | 465 ms | 189 ms | | |
| AI agents, default (poster), 1440 (after) | 128 ms | 132 ms | | |
| AI agents, reduced motion, 390 (before) | 155 ms | 175 ms | | |
| AI agents, reduced motion, 390 (after) | 133 ms | 137 ms | | |

Other pages on the same build (before any change to them), 4x throttle:

| Page, mode, viewport | Total blocking time | Longest task |
|---|---|---|
| Biluxr, default (poster), 1440 | 629 ms | 549 ms |
| Biluxr, default (poster), 390 | 1,477 ms | 527 ms |
| Biluxr, reduced motion, 390 | 73 ms | 106 ms |
| Hospitality, default, 1440 | 210 ms | 114 ms |
| Hospitality, default, 390 | 307 ms | 155 ms |

Biluxr's default-path blocking on phones is the next thing to investigate: it
is script (hydration of the reel and duet), not graphics, since no canvas is
drawn in that run.

## What could not be measured here

This work runs in a cloud container with no GPU. Chromium here renders WebGL
with SwiftShader (software), which the scenes now decline by design, so:

- The default path in this container always shows the posters; it says nothing
  about how the live scenes run on a phone or laptop GPU.
- `?gl` forces the live scene onto SwiftShader. Those numbers (several seconds
  of blocking) are a software-rendering artefact and must not be read as device
  performance.
- CPU throttling approximates a slower phone's main thread, not its GPU,
  thermal limits or memory pressure.

Real-device measurement is therefore still owed. The procedure below is written
so the founder, or anyone with the devices, can run it in about thirty minutes.

## Real-device testing procedure

### Devices

Use at least: one mid-range Android phone from the last three years (for
example a Pixel 6a or Galaxy A54 class device), one iPhone from the last four
years, and one ordinary laptop with integrated graphics. Charge them, close
other apps, and let each sit for a minute before measuring.

### Pages

Run the private preview build (not production) and open, in order:

1. `/preview/ai-agents`
2. `/preview/biluxr`
3. `/preview/home` and `/preview/home/hero/a`, `/b`, `/c`
4. `/preview/hospitality` (no live 3D, the comparison baseline)

### On each device, for each page

1. **First look.** Load the page cold. Note whether the poster appears at once,
   whether the live scene fades in, and roughly how long that takes. If it never
   fades in, the device was judged unable to draw it smoothly; note that.
2. **Scroll.** Scroll steadily from top to bottom and back. Note any visible
   stutter, especially when a scene enters or leaves the screen.
3. **Interact.** On AI agents, choose another objective and inject a failure.
   On Biluxr, use the reel and the duet. On the homepage, use each demo's
   play, step and replay controls.
4. **Reduced motion.** Turn on Reduce Motion (iOS: Settings, Accessibility,
   Motion; Android: Settings, Accessibility, Remove animations). Reload. The
   live scenes should not start at all; every demo should show its still state.
5. **Forced.** Append `?gl` to the URL to force the live scene even where it
   would be declined, and repeat steps 1 and 2. Note whether it is acceptable.

### Traces (Android and laptop)

1. On the laptop, open Chrome DevTools, Performance panel. With the phone
   connected by USB and USB debugging on, use `chrome://inspect` to trace the
   phone instead.
2. Start recording, reload the page, wait ten seconds, stop.
3. Record: First Contentful Paint, Largest Contentful Paint, Total Blocking
   Time (sum of long-task time over 50 ms), the longest task and what it was,
   and the frame rate while scrolling past the scene.
4. Run Lighthouse (mobile) once per page as a second reading.

On iPhone, use Safari Web Inspector from a Mac (Develop menu, the phone, the
page), Timelines tab, with the same steps.

### What good looks like

- Poster visible with the first paint; no blank hero.
- No single task over 200 ms after first paint on the mid-range phone.
- Scrolling at or near 60 frames per second past each scene on the laptop, and
  without visible stutter on the phones.
- Under Reduce Motion: no WebGL context created (in DevTools, no canvas
  drawing), and no long task attributable to graphics.

### Recording results

Add one row per device and page to the table in this file, with the build's
commit (shown in `.next/COMMIT`), and attach the trace files privately, not to
the public repository.
