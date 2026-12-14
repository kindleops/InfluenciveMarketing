/* Tutorial: command palette (D9). */
export function Tutorial() {
  return (
    <>
      <p>
        A command palette is a search box for everything an application can do. It is fastest for people who know what they want, and it should never be the only
        way to do something.
      </p>
      <h3>Let the platform do the hard parts</h3>
      <p>
        The palette is a native <code>&lt;dialog&gt;</code> opened with <code>showModal()</code>. The browser then keeps focus inside, makes the page behind
        inert, closes on Escape and draws the backdrop. That is less code than a hand-made modal, and it behaves more correctly.
      </p>
      <h3>Focus stays in the text field</h3>
      <p>
        The input is a <code>combobox</code> that owns a <code>listbox</code>. Arrow keys change <code>aria-activedescendant</code>, which tells screen readers
        which option is active while focus stays in the field, so typing keeps working.
      </p>
      <h3>Matching that feels right</h3>
      <p>
        <code>scoreMatch</code> needs every letter of the query, in order. It rewards letters at the start of a word and letters that follow each other, and
        gently penalises gaps and long labels. Try queries in the ranking table above. Add <code>keywords</code> for synonyms (“invoice” for Billing), and they
        match without being shown.
      </p>
      <h3>Wire it up</h3>
      <pre tabIndex={0}>
        <code>{`const [open, setOpen] = useState(false);
useCommandPaletteShortcut(setOpen); // Cmd/Ctrl+K (a "/" shortcut is opt-in)

<CommandPalette
  open={open}
  onOpenChange={setOpen}
  commands={[{ id: "new", label: "New project", group: "Actions", onSelect: create }]}
  navigate={(href) => router.push(href)}
/>`}</code>
      </pre>
      <p>Always keep a visible button that opens it, as in the demo, so it can be found without knowing the shortcut.</p>
    </>
  );
}
