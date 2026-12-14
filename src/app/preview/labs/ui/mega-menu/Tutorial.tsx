/* Tutorial: mega-menu (D9). */
export function Tutorial() {
  return (
    <>
      <p>
        A mega-menu earns its size when it helps people choose: a sentence that says what the section is for, links grouped the way visitors think, and a
        preview that answers “is this the one?” before they click. This component gives you those three parts and handles the behaviour that is easy to get
        wrong.
      </p>
      <h3>Disclosure, not a menu</h3>
      <p>
        Site navigation is a set of links, so it uses buttons that show and hide panels (the disclosure pattern). ARIA <code>menu</code> roles are for application
        menus like a text editor&apos;s, and change how screen readers and keyboards behave. Using them on a website makes navigation harder, not easier.
      </p>
      <h3>Shape your data</h3>
      <p>
        Pass <code>sections</code>: each has a <code>label</code>, an optional <code>statement</code> and <code>href</code> for an overview page, and{" "}
        <code>groups</code> of links. A link can carry a <code>note</code> (one line, shown under it) and a <code>badge</code>. Keep notes factual: what the page
        holds, not a slogan.
      </p>
      <h3>The preview pane</h3>
      <p>
        <code>renderPreview(link, section)</code> draws whatever helps: a thumbnail, a key fact, a small drawing. It is marked <code>aria-hidden</code>, so never
        put information there that is not also in the link text.
      </p>
      <h3>It adapts to its slot</h3>
      <p>
        The switch to the phone sheet happens when the navigation itself is narrower than 900px, using a container query. Press Phone width on the stage to
        see it, or close the stage&apos;s Controls panel to give it the full width. Give the menu the full width of your header.
      </p>
      <h3>With Next.js</h3>
      <pre tabIndex={0}>
        <code>{`<MegaMenu
  label="Main"
  brand={<Link href="/">Ferrowick</Link>}
  sections={sections}
  linkAs={({ href, ...p }) => <Link href={href} {...p} />}
  utilities={<SearchButton />}
/>`}</code>
      </pre>
    </>
  );
}
