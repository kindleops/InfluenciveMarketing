/* Tutorial for the width-axis headline (D9: tutorials ship beside resources). */
export function Tutorial() {
  return (
    <>
      <p>
        Most text effects animate opacity and position. This one animates the typeface itself. A variable font such as Archivo carries a <code>wdth</code> axis
        (how wide each letter is drawn) and a <code>wght</code> axis (how heavy). CSS can set both with <code>font-variation-settings</code>, and browsers can
        transition between two settings smoothly.
      </p>
      <h3>1. Hold the space first</h3>
      <p>
        Changing width changes how much room each letter takes, which would make the line jump. The component renders every letter twice: an invisible copy
        at the final setting holds the space, and the visible glyph animates inside it. The layout is final from the first frame, so nothing shifts.
      </p>
      <h3>2. Stagger by index</h3>
      <p>
        Each letter gets its index as a CSS variable, <code>--i</code>, and the transition delay is <code>calc(var(--i) * var(--stagger))</code>. No animation
        library, and no JavaScript per frame for the entry.
      </p>
      <h3>3. Never hide the words</h3>
      <p>
        The server renders the final setting, so the headline reads correctly before any script runs. The entry only plays when the headline starts off
        screen, or when you ask for a replay. Screen readers get the whole line once from a visually hidden span.
      </p>
      <h3>4. Respect reduced motion</h3>
      <p>
        With reduced motion on, the headline shows its final setting and nothing moves, including pointer mode. Try it in the second specimen above, or
        switch your system setting.
      </p>
      <h3>Wave and pointer</h3>
      <p>
        <code>trigger=&quot;wave&quot;</code> sends a slow swell through the line: each letter eases from its final setting towards the start setting and back,
        a stagger behind its neighbour. It runs <code>waveRepeat</code> swells (one by default) and comes to rest, so motion that starts by itself ends well
        inside five seconds; <code>waveRepeat=&quot;infinite&quot;</code> keeps it going, and then the page needs a pause control (WCAG 2.2.2). It stays
        inside the box reserved for the final setting, so nothing reflows. <code>trigger=&quot;pointer&quot;</code> widens letters near the pointer, and with <code>peakWeight</code> makes them heavier
        too. Distances are measured from where each letter rests, read once and again only after a resize, scroll or font load, so moving the pointer never
        forces the browser to lay the page out. The pointer is followed within <code>pointerReach</code> letter-heights of the line, so stacked lines respond
        together.
      </p>
      <h3>Use it</h3>
      <ol>
        <li>Install it with the command above.</li>
        <li>Load a variable font with a width axis and set <code>--a-display-font</code> on the headline or a parent.</li>
        <li>
          Render <code>{`<WidthAxisHeadline text="Your line" as="h1" />`}</code>. Tune <code>from</code>, <code>to</code> and <code>stagger</code> in the demo,
          then copy the settings.
        </li>
      </ol>
    </>
  );
}
