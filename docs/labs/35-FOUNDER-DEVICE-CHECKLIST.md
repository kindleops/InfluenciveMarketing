# 35 · Founder device checklist (real hardware)

Prepared 15 Dec 2026 (F-17D, device testing). The sessions ran every check this container allows
(doc 15, "Run of 15 Dec 2026"): Chromium with device emulation, and WebKitGTK as a stand-in for
Safari's engine. What only real hardware can show is below. Each row takes about 5 to 10 minutes.
Skip any row you have no device for and say so in the record; a skipped row stays open.

## 1. Running the preview

- **On the computer you test with:** run the command in `HANDOFF.md` §1 from the repository root,
  then open http://localhost:3000/preview/labs. Ctrl+C stops it.
- **Phone or tablet on the same Wi-Fi:** the server normally listens on 127.0.0.1 only. Start it
  with `-H <your computer's local IP>` instead of `-H 127.0.0.1` (for example 192.168.1.20), then
  open `http://192.168.1.20:3000/preview/labs` on the device. Do this only on a home or office network
  you trust, and stop the server when you finish: anyone on that network can reach it while it runs.
- **Android over USB (no network exposure):** with USB debugging on, run `adb reverse tcp:3000 tcp:3000`
  and open http://localhost:3000/preview/labs on the phone.
- **If you would rather not run it yourself:** a session connected to your computer through Remote
  Control (Claude desktop app) can start and stop the server while you test, and take notes from
  what you report.

Labs is local only; nothing here is deployed. Paths below are relative to `/preview/labs`.

## 2. The URL set

| Key | Path | What it exercises |
|---|---|---|
| H | `/` (Labs home) | Light room: full-screen WebGL, Morning, Noon and Dusk, sun position, Pause |
| C | `/ui/caustic-field?mode=experience` | WebGL ambient light |
| G | `/ui/optical-glass?mode=experience` | Refraction, dragging the lens |
| A | `/ui/approval-gate?mode=experience` | Press and hold to confirm, undo |
| W | `/ui/wipe-comparator?mode=experience` | Dragging the divider while the page scrolls |
| P | `/ui/command-palette?mode=developer` | Ctrl+K or Cmd+K, typing, arrow keys |
| M | `/ui/mega-menu?mode=experience` | Menu on a phone (sheet) and on a desktop (panel) |
| K | `/kits/fenholm` | Kit book, films, ZIP download |
| S | `/sites/fenholm` | Example website, its menu and pages |
| T | `/tools/oklch-palette` | Colour inputs, copy, download |
| X | `/playgrounds/composer` | Composer beta |
| E | `/explore?view=index` | Search box and filters |

## 3. Rows

| # | Device and software | Do this | Look for (any of these is a fail; note the URL) |
|---|---|---|---|
| 1 | iPhone, current iOS, Safari | H, C, G, A, W, M, S, E. Rotate once on H and G. | Text or controls cut off or wider than the screen; pinch zoom blocked; hold-to-confirm in A not completing or selecting text; dragging in W or G scrolling the page instead; anything that flickers or goes blank; the address bar hiding content when it collapses. |
| 2 | iPhone, previous iOS, Safari | Same as row 1, quicker. | Anything that differs from row 1, especially blank WebGL areas (H, C, G) or layout gaps. |
| 3 | Android mid-range, Chrome | H, C, G, A, W, M, K (play a film), T (copy a colour), E. | As row 1; also the on-screen keyboard covering the search box in E or the inputs in T; films not playing; copy doing nothing. |
| 4 | Low-end or older Android, Chrome | H, C, X, E. Leave H open for one minute. | Pages that take longer than about 10 seconds to show anything; taps that take a visible moment to respond; the phone getting warm; H stuttering badly or turning into a still picture (a still is acceptable on slow devices). |
| 5 | iPad, Safari, portrait and landscape | H, G, A, M, K, S, X. With a keyboard attached, try P (Cmd+K) and Tab through H. | Layout switching awkwardly between phone and desktop forms on rotation; menus that open off screen; hover-only information you cannot reach by tapping. |
| 6 | Mac, Safari (current) | All twelve keys. P with Cmd+K. | Fonts falling back (letterforms that look generic); colour bands or hard edges in G; anything Safari draws differently from Chrome on the same Mac. |
| 7 | Windows, Edge, with the GPU noted (Settings, System, Display, Advanced display, or Task Manager, Performance) | All twelve keys. P with Ctrl+K. | As row 6; scrollbars that cause a sideways scroll; blurry text in WebGL areas at 125 or 150 display scaling. |
| 8 | Light room on a real GPU (do it on two machines: one Apple, one Windows or Android) | Open H full screen. Try Morning, Noon, Dusk; drag the sun position; Pause and resume; leave it for one minute. | **The upper frame:** is it too dark, or does it read as a deliberate frame? **The rooflight band:** does it look like light, or a stripe? **Edges:** thin lines, seams or flickering pixels at the screen edges or along the columns. **Motion:** smooth or jerky. **Heat and battery:** fan noise, a warm laptop or phone. Take a screenshot of anything odd. |
| 9 | VoiceOver, iPhone (Settings, Accessibility, VoiceOver) | Swipe through H, A, M, E. Double-tap to use controls. | Controls read without a name ("button"); the order jumping around; A's confirm and undo not announced; the menu in M trapping you or losing your place. |
| 10 | VoiceOver, Mac (Cmd+F5) with Safari | H, A, P, E, S. Use VO+arrows and the rotor (VO+U) for headings and links. | As row 9; headings missing or out of order in the rotor; the palette in P not announcing results. |
| 11 | NVDA (free) or JAWS, Windows, with Edge or Chrome | H, A, P, M, E, T. Use H for headings, Tab for controls, arrows in lists. | Names and states missing (pressed, expanded, selected); results in P or E not announced; T's colour error not read out. |
| 12 | TalkBack, Android | H, A, M, E. | As row 9. |
| 13 | Keyboard only, Windows, with a Contrast theme on (Settings, Accessibility, Contrast themes) | Tab from the top of H, A, P, M, T, E. Use Enter, Space, Escape and the arrows. | The focus ring disappearing anywhere; controls invisible or unlabelled in the contrast theme; being stuck in a menu or dialog; Escape not closing something. |
| 14 | Firefox, any desktop | All twelve keys. | This container could not run Firefox, so any error, blank area or layout difference here is new information. |

## 4. Recording the result

Copy this table, one line per row you ran, and paste it back into a session (or into doc 15).
Record the exact versions (Settings, General, About on iPhone and iPad; `chrome://version` or
`edge://version`; Safari, About Safari).

```
| # | Device and OS version | Browser and version | GPU (rows 7 and 8) | Pass or fail | URL and what happened | Date |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
```

A fail needs one sentence and, where you can, a screenshot or a short screen recording. A
session then reproduces it, fixes it, and re-runs the checks in doc 15.
