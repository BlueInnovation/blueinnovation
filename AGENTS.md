# Architecture

- Keep the gender equality policy content in a dedicated bilingual data module and render it at `/parita-di-genere`; this isolates long legal content from the shared language context.
- Keep the original policy PDF in the repository at `public/documenti/politica-parita-di-genere-blue-innovation.pdf` and link it from the page with the same-origin path `/documenti/politica-parita-di-genere-blue-innovation.pdf` (both the download and the open link); do not depend on Lovable Assets or other external hosts.
- Deploy the public site on Cloudflare Workers (`wrangler.jsonc`, Worker `blue-innovation-website`): `worker/index.js` only redirects http:// and the apex domain to https://www.blueinnovation.it; everything else is served from `dist/`, with index.html for client routes (`not_found_handling`). There is no Vercel configuration.
