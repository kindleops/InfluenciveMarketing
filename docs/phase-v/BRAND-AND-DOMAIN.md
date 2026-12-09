# Final brand and domain: exact changeover

"ascndix" is a working name. It is **not** trademark-cleared and no domain has
been bought. This is everything that changes once the founder chooses the final
name and domain, audited on 2026-12-09.

## 1. One configuration file
`src/config/brand.ts` — `name`, `legalName`, `positioning`, `tagline`,
`description`, `social`. Every public page, the workspace shell, the client
portal, proposals, agreements, email templates, metadata, structured data and
Open Graph images read the name from here.

## 2. Environment (Vercel → Settings → Environment Variables, Production)
| Variable | New value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<final-domain>` (canonical URLs, sitemap, proposal/invite/reset links) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | the monitored public mailbox on the domain |
| `OUTBOUND_FROM_EMAIL` | `<Name> <studio@<final-domain>>` after the domain is verified in Resend |
| `INQUIRY_FROM_EMAIL`, `INQUIRY_TO_EMAIL` | sender on the verified domain; the inbox that receives new-inquiry alerts |

Then: add the domain to the Vercel project, verify DNS, redeploy.

## 3. Asset files (swap, same file names)
`public/brand/ascndix-logo.svg`, `-logo-dark.svg`, `-mark.svg`, `-mark-dark.svg`,
`src/app/icon.svg`, `src/components/brand/BrandMark.tsx` (and `Ascent.tsx` if the
mark changes). Optionally rename the files and update their imports.

## 4. Internal identifiers that need no change
These contain the working name but are invisible to visitors and clients;
renaming them would only reset browser drafts:
- browser storage keys `ascndix:architect`, `ascndix:architect-ai`, `ascndix:attribution`, `ascndix:blueprint`
- local development database file `.data/ascndix.sqlite`
- development-only seed accounts `@ascndix-dev.invalid` (never present in production)
- the development-only MFA key label in `src/server/auth/mfa.ts`

## 5. Already fixed in this audit
Four visible strings that hardcoded the name now read `brand.name`
(home hero, home FAQ, product caption, intelligence demo chrome).

## 6. After the switch
- Search Console and analytics on the final domain (post-launch).
- 301 redirects from the Vercel `*.vercel.app` production URL are automatic once the custom domain is primary.
- Re-run `npm run test:e2e`; the SEO suite checks canonicals and the sitemap.
