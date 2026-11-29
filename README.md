# Sanskar Ananta Tiwari — Portfolio

Personal portfolio built with React, TypeScript, Vite, and Tailwind CSS.

## Run locally

`npm ci`

`npm run dev`

## Validate

`npm run build`

`npm test`

`npm run lint`

Project content lives in `src/data/projects.ts`; the same entries power the selected-work links and project pages. Route and contact navigation are covered by `src/test/App.test.tsx`.

Personal stats and sports favorites live in `src/data/interests.ts`. Fill in the `null` values and empty lists when ready; stat labels can also be changed for funny stats. The same sections appear on the profile page and casual landing view.

Two selected Hamro Bhasha App Store previews show the dashboard and voice practice for the upcoming app update. The gallery links to both app stores to explore more. WebP copies in `public/projects/` preserve their full 1206 × 2622 dimensions. They show the wider team's product; the project page identifies personal contributions separately.

Profile, experience, education, and project content draw on the supplied CV and prior profile details. Meltdown's website project is included based on the user's confirmation, with company context from https://meltdownnepal.com/. AURA is marked ongoing.

## Independent research

The homepage highlights the independent Nepali-English speech-recognition working report. The research overview is https://sanskart.com.np/speech-research, with both a browser-readable PDF and a download button. The public download uses the descriptive filename `nepali-english-speech-recognition.pdf`, served from `public/research/`. It is an unchanged copy of the author's 27 November 2026 v0.6 report. The earlier `nepali-english-asr-v0.6.pdf` asset is preserved so existing links continue to work. `src/data/research.ts` contains the version, download metadata, preview image, and publication-status wording.

This is an independently shared working report, not a journal or peer-reviewed publication. Its sample and training-exposure limitations remain explicit. The research repository is linked separately; publication of this PDF does not claim that the repository already contains every v0.6 artifact.

Vite also builds `speech-research.html` so LinkedIn and other crawlers receive research-specific Open Graph metadata without running JavaScript. Cloudflare's default HTML handling serves that file at `/speech-research`. When replacing the paper, update its metadata in `src/data/research.ts` and `speech-research.html`, and regenerate the cover preview.

## Contact form

The homepage contact section and `/connect` share `src/components/ContactForm.tsx`. Visitors can select a research, project, work, or general topic and enter their name, reply email, and message. Native required-field, email-format, and length constraints are in place. This is currently a frontend preview: the page explicitly says messages cannot be sent, the send button is disabled, and submit events are prevented. No message is transmitted, stored, or marked as delivered. The direct email link remains available.

To enable delivery, connect a server-side email endpoint, validate the submitted fields on the server, and enable the button only with real success/error handling. The form field names are `category`, `name`, `email`, and `message`. Email-provider credentials belong in server-side Cloudflare secrets, never in React code or `VITE_*` environment variables. Provider setup, spam protection, and actual email delivery are deferred until email integration is requested.

## Cloudflare Workers

Cloudflare Workers Builds builds and deploys each push to `main` at https://sanskart.com.np. The deployment is also available at https://personal-website.tiwarisanskar123.workers.dev. The connected project is `personal-website`, with build command `npm run build` and deploy command `npx wrangler deploy`.

`wrangler.jsonc` publishes only `dist` and enables single-page application routing so direct links to profile, contact, and project pages render the React app.

The custom domain is declared in `wrangler.jsonc`. Cloudflare manages its DNS record and HTTPS certificate through Workers Custom Domains.
