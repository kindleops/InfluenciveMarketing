/*
 * Run before every build. The site's address is compiled into the pages, so a
 * deployment build without it would publish canonicals and a sitemap full of
 * example.com without any error. A build that names its deployment
 * (DEPLOY_ENV) must have it, and a Cloudflare build (--deploy) must name one.
 * A plain local build is left alone.
 */
const env = process.env.DEPLOY_ENV?.trim();
const stop = (why) => {
  console.error(`${why}\nSet it in the shell that runs the build (docs/phase-x/DEPLOYMENT-RUNBOOK.md, section 5).`);
  process.exit(1);
};
if (process.argv.includes("--deploy") && !["production", "preview"].includes(env ?? "")) stop("DEPLOY_ENV must be production or preview: only a production build may be indexed.");
if (env) {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
  if (!/^https:\/\/[^/\s]+$/.test(url) || /example\.(com|org|net)$/.test(url)) stop(`NEXT_PUBLIC_SITE_URL must be the ${env} site's own https address, with no trailing slash.`);
  if (env === "production" && !process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim()) console.warn("NEXT_PUBLIC_CONTACT_EMAIL is not set: the site will show no email address.");
}
