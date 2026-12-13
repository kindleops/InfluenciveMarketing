/* Tutorial for the citation answer (D9: tutorials ship beside resources). */
export function Tutorial() {
  return (
    <>
      <p>
        When an answer makes claims, readers need to see where each one comes from without losing their place. Footnotes solved this in print; this component
        brings the whole apparatus to the web: marks in the text, a list of sources, and links in both directions.
      </p>
      <h3>1. Write the answer with marks</h3>
      <p>
        Pass paragraphs as strings with <code>[id]</code> wherever a claim rests on a source, and an array of sources with <code>title</code>,{" "}
        <code>publisher</code>, <code>date</code> and the <code>passage</code> that supports the claim. Sources are numbered in the order they are first cited,
        so the numbers always read 1, 2, 3 down the page.
      </p>
      <h3>2. It works as plain HTML</h3>
      <p>
        The server renders each mark as a link to its source, and each source with a back-link to every mention (↑ a, ↑ b), using fragment links and{" "}
        <code>:target</code> highlighting. Turn &quot;Previews&quot; off in the demo to see exactly this version: no script is needed to follow a citation.
      </p>
      <h3>3. Then previews, as disclosures</h3>
      <p>
        After hydration each mark becomes a button with <code>aria-expanded</code>. Clicking or tapping it opens the passage in place and keeps it open;
        keyboard focus and a mouse hover open it too, and it stays while you move into it. Escape closes it and returns focus to the mark. Nothing depends on
        hover, so it works on touch screens.
      </p>
      <h3>4. Back-links land somewhere useful</h3>
      <p>
        With script, a back-link scrolls to the mention and moves focus to it, so a keyboard or screen reader user continues from the right place. Each
        back-link has a full name, such as &quot;Back to mention b of source 2, paragraph 2&quot;.
      </p>
      <h3>Use it</h3>
      <ol>
        <li>Install it with the command above.</li>
        <li>
          Give real dates in <code>yyyy-mm-dd</code>; they are shown as &quot;14 Mar 2026&quot; without locale formatting, so the server and the browser agree.
        </li>
        <li>
          Set <code>--a-cite-text-font</code> to a text face for the answer and passages; the demo uses Newsreader.
        </li>
      </ol>
    </>
  );
}
