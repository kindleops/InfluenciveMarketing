/* Tutorial for the trace waterfall (D9: tutorials ship beside resources). */
export function Tutorial() {
  return (
    <>
      <p>
        A trace records one request as it travels through services: each unit of work is a span with a start, a duration and a parent. A waterfall puts every
        span on one time axis, so you can see what waited on what, where the time went, and which call failed.
      </p>
      <h3>1. Give it spans</h3>
      <p>
        Each span needs an <code>id</code>, a <code>parentId</code> (none for the root), a <code>name</code>, a <code>service</code>, and <code>start</code>{" "}
        and <code>duration</code> in milliseconds from the start of the trace. Add <code>status: &quot;error&quot;</code>, <code>attributes</code>,{" "}
        <code>events</code> and, for a retry, <code>retryOf</code> with the id of the failed span. If you export OpenTelemetry data, convert start times to
        offsets from the earliest span.
      </p>
      <h3>2. Read it</h3>
      <p>
        Rows nest under their parents. Every row names its service and its duration in text, errors are labelled and hatched, and retries are marked. Select a
        span to open the drawer: start offset, duration, self time (the span&apos;s own work, without its children), parent, retry links, attributes and events.
      </p>
      <h3>3. Move with the keyboard</h3>
      <p>
        The waterfall is a tree grid. Tab moves focus into it once; then Up and Down move between rows, Right opens a span&apos;s children or moves to the first
        child, Left closes them or moves to the parent, Home and End jump, Enter or Space opens the details, and Escape closes them.
      </p>
      <h3>4. On a phone</h3>
      <p>
        Below 640 px of its own width the component recomposes into a list: one row per span with its duration, a full-width time track, and the details
        opening in place. It responds to its container, not the window, so it also works in a narrow sidebar.
      </p>
      <h3>5. Motion</h3>
      <p>
        Spans are complete at load. Change <code>replayKey</code> to draw them in, in time order; with reduced motion they stay complete.
      </p>
    </>
  );
}
