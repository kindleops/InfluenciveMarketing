/* Tutorial for the approval gate (D9: tutorials ship beside resources). */
export function Tutorial() {
  return (
    <>
      <p>
        A plain &quot;Are you sure?&quot; dialog trains people to click through it. The approval gate makes the decision a short sequence instead: arm, read
        what will happen, confirm, and then keep a window in which the action can still be taken back.
      </p>
      <h3>1. Arm, then read</h3>
      <p>
        The first press only arms the gate. Focus moves to the consequence, so a screen reader reads it before anything else, and presses that land within
        400 ms of arming are ignored, so a double-click cannot skip the reading step. Escape steps back.
      </p>
      <h3>2. Hold, or press twice</h3>
      <p>
        In hold mode the confirm button fills while you hold it with a pointer, Space or Enter. Holding is hard for some people, so it is never the only way: a
        short press changes the button to &quot;Press again to confirm&quot;, and a second, separate press confirms. Assistive technology clicks count as
        presses.
      </p>
      <h3>3. Undo, then final</h3>
      <p>
        After confirming, a countdown runs with an Undo button. The gate calls <code>onConfirm</code> straight away, <code>onUndo</code> if the person takes it
        back, and <code>onExpire</code> when the window closes. Do the irreversible work, such as promoting the build to production, in <code>onExpire</code>. With{" "}
        <code>undoMs={"{0}"}</code> the action is final at once and both callbacks fire together.
      </p>
      <h3>4. Say what changed</h3>
      <p>
        Each change of state is announced once through a polite live region, with a single reminder three seconds before a long window closes. Focus follows the
        flow only while it is inside the gate, so a window that closes while you are elsewhere on the page never pulls you back.
      </p>
      <h3>5. Reduced motion</h3>
      <p>
        The hold fill and the draining bar are motion that carries meaning, so with reduced motion they are replaced by text: &quot;Keep holding · 0.8 s&quot;
        and &quot;Final in 6 s&quot;, which change in whole steps.
      </p>
      <h3>Use it</h3>
      <ol>
        <li>Install it with the command above.</li>
        <li>
          Pass the <code>action</code>, a plain <code>consequence</code>, and the facts in <code>details</code> (a <code>dl</code> is laid out for you).
        </li>
        <li>
          Choose <code>mode</code>, <code>undoMs</code> and <code>tone</code>. Change <code>resetKey</code> to return the gate to its first state.
        </li>
      </ol>
    </>
  );
}
