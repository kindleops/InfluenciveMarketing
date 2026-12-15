/* Example data for the library page design (/preview/labs/library).

   Nothing here is a real account, purchase, person or organisation: the
   products are in development and none has been released or sold. The
   library page labels everything from this file "Example data". When the
   shared commerce core exists (orders, entitlements, licence certificates on
   the Phase II platform), the page reads the signed-in account's library from
   it instead, in this same shape. No amounts: the library shows what was
   received and under which licence, never what it cost. */

import type { EditionId, LicenceScopeId } from "./products";

export type LibraryFile = { name: string; format: string; size: string };

export type LibraryVersion = { version: string; date: string; notes: string; files: LibraryFile[] };

export type LicenceCertificate = {
  /** Certificate reference, as the platform would issue it. */
  id: string;
  licensee: string;
  scope: LicenceScopeId;
  seats: string;
  issued: string;
  /** Licence text version accepted at purchase. */
  terms: string;
};

export type LibraryItem = {
  product: string;
  edition: EditionId;
  acquired: string;
  /** End of an EXAMPLE update period, or null for membership while it lasts.
      The real period is founder decision G6 and is not set; the two items
      use different spans on purpose so neither reads as the term. */
  updatesUntil: string | null;
  how: "purchase" | "membership";
  versions: LibraryVersion[];
  certificate: LicenceCertificate;
};

export type LibraryFixture = { account: { name: string; organisation: string; email: string }; items: LibraryItem[] };

export const LIBRARY_EXAMPLE: LibraryFixture = {
  account: { name: "Example buyer", organisation: "Example studio (fictional)", email: "buyer@example.com" },
  items: [
    {
      product: "founding-collection-pro",
      edition: "agency",
      acquired: "2027-03-02",
      updatesUntil: "2027-11-02",
      how: "purchase",
      versions: [
        {
          version: "0.2.0",
          date: "2027-04-14",
          notes: "Example data: adds the trace explorer and two navigation sets.",
          files: [
            { name: "founding-collection-pro-0.2.0.zip", format: "ZIP", size: "Example size" },
            { name: "release-notes-0.2.0.md", format: "Markdown", size: "Example size" },
          ],
        },
        {
          version: "0.1.0",
          date: "2027-03-02",
          notes: "Example data: first release, marketing sections and the agent console.",
          files: [{ name: "founding-collection-pro-0.1.0.zip", format: "ZIP", size: "Example size" }],
        },
      ],
      certificate: { id: "EXAMPLE-LC-0001", licensee: "Example studio (fictional)", scope: "agency", seats: "Example: four seats", issued: "2027-03-02", terms: "Example terms version (no licence text is drafted yet)" },
    },
    {
      product: "brand-identity-production-kits",
      edition: "personal",
      acquired: "2027-05-20",
      updatesUntil: "2028-08-20",
      how: "purchase",
      versions: [
        {
          version: "Edition 1",
          date: "2027-05-20",
          notes: "Example data: Fenholm and Halvarre production editions.",
          files: [
            { name: "fenholm-production-edition-1.zip", format: "ZIP", size: "Example size" },
            { name: "halvarre-production-edition-1.zip", format: "ZIP", size: "Example size" },
          ],
        },
      ],
      certificate: { id: "EXAMPLE-LC-0002", licensee: "Example buyer", scope: "personal", seats: "One named person", issued: "2027-05-20", terms: "Example terms version (no licence text is drafted yet)" },
    },
  ],
};
