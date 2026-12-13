/* Tutorial for the agent run log (D9: tutorials ship beside resources). */
export function Tutorial() {
  return (
    <>
      <p>
        Agent products often show their work as chat bubbles, which are hard to scan and harder to audit. A run log treats the run as a record: numbered steps,
        each with a type, a status and a duration, the exact arguments and results, and sources you can follow.
      </p>
      <h3>1. Steps are data</h3>
      <p>
        Pass <code>steps</code>, an array of typed objects: <code>plan</code>, <code>tool</code>, <code>message</code>, <code>approval</code> and{" "}
        <code>answer</code>. Re-render with a longer array as the run grows; update a step in place (same <code>id</code>) when a call finishes or a message gets
        longer. A tool step that retries another sets <code>retryOf</code>, and the log links the two.
      </p>
      <h3>2. Two marks in text</h3>
      <p>
        <code>[S1]</code> cites the source with id S1 and links to it in the sources list. <code>{"{{email address}}"}</code> shows a redaction: a hatched block
        that names what was removed, read aloud as &quot;email address, redacted&quot;. Redactions work inside tool results too, as string values.
      </p>
      <h3>3. Announce sentences, not tokens</h3>
      <p>
        A live region that receives every token is unusable. The log keeps one polite region and, as text streams, announces only sentences that have finished,
        plus one line when a tool call ends or fails. Steps present when the log first renders are not announced, and &quot;Pause updates&quot; freezes both the
        view and the announcements until you resume, with a count of what is waiting.
      </p>
      <h3>4. Navigate by heading</h3>
      <p>
        Every step has a heading such as &quot;05 Tool call policy.search Failed 3.0 s&quot;, so screen reader users move through the run with the heading key,
        and the filters narrow it to the step types you care about. Durations and statuses are always words, never colour alone.
      </p>
      <h3>5. Approvals are yours</h3>
      <p>
        <code>renderApproval</code> receives each approval step, so you decide what a person sees. The demo passes the Ascervon approval gate and resumes the run
        from the gate&apos;s <code>onExpire</code>, after the undo window, which is when an irreversible step should really run.
      </p>
      <h3>6. Replay a run</h3>
      <p>
        <code>useRunReplay(script)</code> from <code>run-replay.ts</code> replays a scripted run without a model: steps, tool calls that finish after a set time,
        messages that stream word by word, and approvals that wait for <code>respond(id, decision)</code>. It is deterministic, so it suits demos, tests and
        design reviews. With reduced motion the log shows a message only once it is complete.
      </p>
    </>
  );
}
