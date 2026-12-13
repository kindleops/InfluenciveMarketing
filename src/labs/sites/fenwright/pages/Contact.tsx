/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Contact: what to send, and an example enquiry form that checks what you
 * type in the browser and sends nothing. */

import { ContactForm } from "../components/ContactForm";
import { PRACTICE } from "../content";
import p from "../pages.module.css";
import site from "../site.module.css";

export default function Contact() {
  return (
    <div className={`${site.wrap} ${p.contact}`}>
      <header className={p.contactIntro}>
        <p className={site.label}>Contact</p>
        <h1 className={site.h1}>Start with the site</h1>
        <p className={site.lead}>Tell us where it is, what is there now and what you would like to change. A sketch on an envelope is a perfectly good brief.</p>
        <div className={p.contactNotes}>
          <h2 className={site.label}>Useful to include</h2>
          <ul>
            <li>Photographs of the site or building, from the street and from inside</li>
            <li>Any drawings you already have, however old</li>
            <li>When you would like to be on site, and anything that fixes that date</li>
          </ul>
          <h2 className={site.label}>Or write to the studio</h2>
          <p>
            <a href={`mailto:${PRACTICE.email}`}>{PRACTICE.email}</a>
            <br />
            <span className={site.muted}>A reserved example address. Fenwright is fictional, so it reaches no one.</span>
          </p>
        </div>
      </header>
      <section className={p.contactForm} aria-label="Enquiry form (example)">
        <ContactForm />
      </section>
    </div>
  );
}
