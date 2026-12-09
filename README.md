# Shabarish Data Portfolio

A personal portfolio presenting Shabarish’s software, data analysis and optimisation projects through an animated TypeScript website.

![Portfolio preview](docs/github/preview.png)

## Features

- Responsive charcoal/light themes, accessible navigation and reduced-motion support.
- Fragmented hero entrance and reversible shared portrait scroll transition.
- Technology groups and translucent project folders with inline case studies.
- PATH, FooDeeS, SignalOpt and Lumen project descriptions with research limitations.
- Original illustrated crowd with continuous opposite-direction travel and offscreen pausing.
- Local first-person assistant with project follow-up context; no paid API or remote AI service.
- Ask Me handles multi-part questions, cautious typo/alias matching, project comparisons and topic changes. Ambiguous references request clarification; unpublished facts remain unavailable. See [assistant foundation](docs/github/ASK_ME.md).
- A locally trained 18-intent classifier handles additional phrasing without sending chats to an API. Training, evaluation results and limitations: [local ML report](docs/github/ASK_ME_ML.md).
- Email copying and validated email-draft creation; the site does not send email itself.

## Run locally

Use Node.js 24 or newer and npm. Installation requires internet access to the package registry. Fonts and images are self-hosted; browsing the site requires no remote API. GitHub/mail links open external services only when used.

```sh
npm ci
npm run dev
```

Development opens at http://127.0.0.1:5175/. For a production preview:

```sh
npm run build
npm run preview
```

The preview is loopback-only, defaults to port 5175, and supports a PORT environment variable. Stop the development server before using the same port for preview. No credentials are needed; see .env.example.

## Checks

```sh
npm run check
npm test
npm run test:e2e
```

Run build before tests. Browser tests use installed Edge on Windows or Playwright Chromium elsewhere; install the browser with `npx playwright install chromium` if needed. The suite checks keyboard/touch flows, contact behavior, assistant context, portrait motion, crowd lifecycle and accessibility. Browser-generated artifacts remain ignored. The contact fixture records hashes of the protected contact implementation.

## Structure

- `src/config.ts`: owner details, genuine project descriptions and portrait source.
- `src/render.ts`, `src/main.ts`: rendering and interactions.
- `src/motion.ts`, `src/spotlight.ts`, `src/crowd*.ts`: animation and crowd simulation.
- `src/knowledge.ts`, `src/contact.ts`: local assistant and email drafts.
- `public/assets/`: self-hosted portrait, project image, original crowd artwork and font.
- `styles.css`, `index.html`: responsive presentation and semantic structure.
- `server.mjs`: restricted local production preview with security headers.
- `tests/`: unit, HTTP and browser tests.

## Content, assets and limitations

This site uses independently written code inspired by a supplied visual reference. Reference recordings, source-owner identity, proprietary artwork and private inspection captures are excluded from this repository. The preview shows the real local application.

The portrait was supplied by the owner. Its SVG wraps a 765×956 PNG and is preserved without recompression; it is not resolution-independent vector artwork. The 17 original AI-generated crowd illustrations are reused across 30 desktop placements and 18 narrow placements; they are not portraits of the owner. Space Grotesk is distributed under the SIL Open Font License in `public/assets/fonts/OFL.txt`.

PATH includes a genuine project screenshot. FooDeeS, SignalOpt and Lumen screenshots remain pending and are disclosed in the interface. The timeline describes project/education practice, not invented employment. The assistant is deterministic local retrieval and does not claim a person is responding. Research and synthetic-data caveats are retained in project details.

No general reuse licence has been selected for this project's code, portrait or illustrations; public visibility alone does not grant reuse rights. Bundled font licensing remains separately applicable.

## Hosting

This repository hosts source only; no deployment is configured or authorized. A future static deployment should publish only `dist/` over HTTPS with appropriate security headers. Root-relative asset paths currently expect domain-root hosting; deployment under a repository subpath requires a separate path compatibility update and verification.
