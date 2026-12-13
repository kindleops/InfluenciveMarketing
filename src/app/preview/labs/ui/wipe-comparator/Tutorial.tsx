/* Tutorial for the wipe comparator (D9: tutorials ship beside resources). */
export function Tutorial() {
  return (
    <>
      <p>
        A wipe stacks two versions of the same thing and cuts the top one at a divider. It works for anything you can render: two images, two videos, or two
        live components such as an old and a new form.
      </p>
      <h3>1. One frame, two layers</h3>
      <p>
        Both sides fill one frame with a fixed aspect ratio. The frame is a CSS size container, so the cut is written in container units:
        <code>{" clip-path: inset(0 calc(100cqw - var(--pos) * 1cqw) 0 0)"}</code>. React only updates one custom property, <code>--pos</code>, and the
        browser does the rest. Nothing is measured on resize.
      </p>
      <h3>2. The divider is a slider</h3>
      <p>
        The grip has <code>role=&quot;slider&quot;</code>, a value from 0 to 100 and a spoken value such as &quot;Browser defaults 38, Typographic system 62, of
        100&quot;. Arrow keys move it by one step, Page Up and Page Down by ten, Home and End to either edge. Each layer is a labelled group, so a screen reader
        can read either side in full, whatever the divider shows.
      </p>
      <h3>3. Drag with pointer capture</h3>
      <p>
        On press, the frame captures the pointer, so the drag keeps tracking when your finger leaves the frame. In horizontal mode the frame allows vertical
        panning (<code>touch-action: pan-y</code>), so a phone still scrolls past it. If a side holds buttons or inputs, set <code>{`dragFrom="grip"`}</code> so
        presses reach your content.
      </p>
      <h3>4. Reduced motion</h3>
      <p>
        A click on the frame or a long key jump normally glides for 240 ms. With reduced motion the divider goes straight to its new place; only a drag, which
        you are making yourself, moves it continuously.
      </p>
      <h3>Use it</h3>
      <ol>
        <li>Install it with the command above.</li>
        <li>
          Render <code>{`<WipeComparator before={<img … />} after={<img … />} beforeLabel="Draft" afterLabel="Final" />`}</code>. Images and videos fill the
          frame with <code>object-fit: cover</code>.
        </li>
        <li>
          Set the frame&apos;s ratio with <code>aspectRatio</code> or <code>--a-wipe-ratio</code>; change it in a media query to give phones a taller frame.
        </li>
        <li>Control it with <code>value</code> and <code>onValueChange</code> when the position should live in your own state or the URL.</li>
      </ol>
    </>
  );
}
