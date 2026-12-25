import type { Metadata } from "next";
import { pageMetadata } from "@/seo/site";
import { brand } from "@/config/brand";
import { LegalSheet as LegalPage } from "@/components/reading/LegalSheet";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description: "What information this website and the client workspaces collect, how it is used, who processes it for us and the choices you have.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" path="/privacy" updated="December 2026">
      <p>
        This policy explains what information {brand.legalName} collects through this website and the client and staff
        workspaces, how it is used, who processes it for us and the choices you have.
      </p>
      <h2>Information you give us</h2>
      <ul>
        <li>
          <b>Project inquiries.</b> Your name, work email, company, role, website and the description of your project, so we
          can reply and prepare for a conversation. Sending a brief is consent to be contacted about that brief only;
          marketing updates are a separate choice, off unless you tick it.
        </li>
        <li>
          <b>The solutions consultant and Project Architect.</b> What you type is used to answer you and, if you continue,
          is carried into your project brief. The conversation itself is kept in your browser, not in our records, unless
          you send the brief.
        </li>
        <li>
          <b>Client and staff accounts.</b> If you are invited to a workspace: your name, email, sign-in credentials
          (passwords are stored only as secure hashes; authenticator secrets are encrypted), and what you share there —
          messages, files, approvals, agreements and invoices.
        </li>
      </ul>
      <h2>AI processing</h2>
      <p>
        When AI-assisted features are switched on, the text needed for a reply (for example a consultant conversation or
        an architect brief) is sent to our AI provider to produce the response. We record that a request happened, its
        cost and the reply, but not the text you sent. AI providers are used under terms that do not let them train on this
        data. When AI is switched off, the same features answer from rules on our own servers.
      </p>
      <h2>Information collected automatically</h2>
      <ul>
        <li>
          <b>Cookies.</b> We set one essential cookie, only when you sign in, to keep your session. We do not use advertising
          or cross-site tracking cookies.
        </li>
        <li>
          <b>Security.</b> To prevent abuse we keep a one-way hash of your network address for rate limiting, deleted within
          two days, and standard server logs.
        </li>
        <li>
          <b>Your browser.</b> In-progress briefs and consultant conversations are stored in your own browser for that tab
          until you send or close them.
        </li>
      </ul>
      <h2>Who processes data for us</h2>
      <p>
        Hosting and security (Cloudflare); our database provider; and, only when each feature is in use: email delivery
        (Resend), card payments (Stripe), electronic signature (SignPro) and AI (Anthropic). Each receives only what its
        task needs.
      </p>
      <h2>How we use information</h2>
      <ul>
        <li>To respond to inquiries, prepare proposals and provide our services.</li>
        <li>To operate, secure and improve this website and the workspaces.</li>
        <li>To keep business records such as agreements and invoices, and to comply with legal obligations.</li>
      </ul>
      <h2>How long we keep it</h2>
      <p>
        Sessions are deleted a day after they expire, password-reset links after seven days and deleted files after thirty.
        Inquiries, agreements, invoices and related correspondence are kept as business records. We do not sell personal
        information.
      </p>
      <h2>Your choices</h2>
      <p>
        You can ask us to access, correct or delete your information at any time by contacting{" "}
        {brand.email ? <a href={`mailto:${brand.email}`}>{brand.email}</a> : <a href="/start">us through the project form</a>}.
        Where we must keep a business record, we will tell you what we keep and why.
      </p>
    </LegalPage>
  );
}
