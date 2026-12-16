# Cappadocia · A Table in Old Riga

Private, independent restaurant concept. Keep the application and source package together. The supplied package is unchanged. The project root contains the runnable app.

## Run locally

Tested on Node 22.23.2 and npm 10.9.8. For a fresh checkout run `npm ci`, then `npm run dev`. Open [the local demo](http://127.0.0.1:5186/) or [English](http://127.0.0.1:5186/en/). The server binds to loopback. Keep it local. Any shared environment would require separate access controls and authorization.

The first visit opens Latvian. The language switch remembers the choice and keeps the current page. Try searching for **Tavuk sis** under Grill, adding the dish twice, switching languages and exporting the list. Guest counts, portions and language stay in browser storage. The reservation form only renders a local draft.

## Verification

Run the following from the root. The browser suite uses the production build. It starts a preview automatically when necessary.

```sh
npm run lint
npm run test
npm run build
npx playwright install chromium webkit firefox
npm run test:e2e
node scripts/sheets.js
```

For cross-engine smoke tests, actual browser zoom and Lighthouse, keep `npm run preview` running in another terminal on port 4186, then run `node scripts/browsers.js`, `node scripts/contrast.js` and `node scripts/lab.js`. These scripts use fresh profiles. The zoom test uses a disposable extension in the isolated Chromium instance. Screenshots, logs and measurement reports are local.

## Content and photography

[Implementation ledger](reports/implementation-ledger.md) · [QA and screenshot guide](reports/qa-results.md) · [Prior build](reports/v1/qa-results.md)

The Vite app reads the package's original content and asset registry. `src/content.js` overlays `src/extra.json` and `src/experience.json` in LV, EN, RU, TR order. Every menu entry has four display names and a historical source. Pairings are editorial suggestions. Availability, current pricing, allergens and recipes need confirmation. Phone and opening hours are attributed to public listings with a warning. Form input stays in component memory. No analytics, API or booking service is configured.

The browser needs internet for five photos from the restaurant's [website](https://www.cappadociarestaurant.info/). The original files are absent from this project. The references come from S01 in the package. Local approved assets take priority in `src/Photos.jsx`. If the CDN is unavailable, the application retains navigation, dish illustrations, planning and a text-based tour. An external image request exposes the client's IP address to the CDN. A no-referrer policy suppresses the referring URL.

Keep the demo, photos and captures private. Publication requires media permissions, confirmation of the business data and an approved reservation workflow. For licensed replacements, update the package manifest and local variants according to its asset instructions, restart Vite and verify crops, coordinates and performance. Check the content security policy, CDN references, credits and publication settings before any future release. Noindex alone does not provide access control.

## Supporting assets

The 27 top-down illustrations were generated for the planner and menu. Three original sheets and [generation prompts](design/feast/prompts.json) are under `design/feast`. Run `node scripts/plates.js` to recreate WebP derivatives. The script uses the historical catalog order. Keep a matching atlas if that order changes. No generated restaurant interiors or logos are used.

Cormorant Garamond and Noto Sans WOFF2 subsets and SIL licenses are included under `public/fonts`. To regenerate the subsets, run `python3 scripts/fonts.py` in an environment with fonttools and brotli installed.
