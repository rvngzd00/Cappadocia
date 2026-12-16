# Cappadocia implementation ledger

## Intake · 2026-12-16
- No Git worktree or app at workspace root. Source package retained, including all 65 files. Pasted contract matches MASTER_CODEX_PROMPT.md. Read package including AGENTS, manifest, creative schematic, data, rights, spec and QA. Astra Web Studio available and applied with art direction, frontend, browser QA, accessibility, performance and delivery references.
- BLOCKED for visual pitch. 06_assets/asset_manifest.json and asset_usage_rights.csv show seven references, zero local photos, no reproduction permission. No fetch, substitutes or official logo. Use text-first evidence mode with a functional illustrative table diagram. S01 room observations, S02/S04/S05 address, S02 Instagram link and S08 historical names only. No live prices, phone, schedule, reservation or public delivery.
- Initial scope — root Vite app, LV/EN/RU/TR routes and metadata, shared menu and shortlist, room details, visit, local form. Acceptance requires interaction tests, real screenshots, inspection and gate accounting in qa-results.md.

## Working application
- Added root React/Vite SPA, JSON locale adapter, shared reducer, local visit preview, optional manifest-gated photo layout and six-point room fallback. Diagram uses original inline vector geometry for an empty table with an ornamental runner. This is an illustrative guest counter, independent of actual room geometry. Menu names come directly from the package.
- Dev server bound to 127.0.0.1 on 5186 after the default port was occupied. Initial captures in reports/screenshots/before-*.png. Refined headline spacing, runner detail and filter edge, added a return link for long picker lists. Final results follow below.

## Delivered scope and evidence

| Area | State | Implementation and evidence |
| --- | --- | --- |
| Root project | PASS | React 19, React Router 7, Vite 7 and plain CSS. Root package.json, package-lock.json, HTML, Vite, ESLint, Playwright and formatting config. Node 22.23.2. No TypeScript, utility framework, animation library or third-party UI. |
| Shell, languages and navigation | PASS | src/main.jsx, ui.jsx, model.js and content.js. Browser history, language-specific paths and metadata, default LV, localized 404, keyboard skip, compact navigation and persistent language. 131 keys per language with additions in extra.json. Check matrix-*.json. |
| Identity and composition | PASS for fallback | src/Editorial.jsx, Sketch.jsx, style.css, fonts.css, public/fonts. Cream and cocoa editorial sections, responsive title sizes and original linework. The sketch illustrates the party size and has no restaurant or portion accuracy claim. The name is typeset. First and final screenshots in screenshots/. |
| Media | BLOCKED | No licensed room-wide, room-table, grill-plate, dessert or spices. Zero originals and no manifest changes. scripts/media.js checks manifest rights, original hash, local path and WebP signature. vite.config.js includes only the approved list. No image fetch executed. |
| Room | PASS for text, BLOCKED for photos | Six selectable details in Editorial.jsx use the supplied descriptive evidence. Photo-stage percentages correspond to the package's provisional normalized positions. The two-stage photo reveal, alignment, crops and pointer depth remain untested pending assets. No seat selection or simulated 360. |
| Menu | PASS | Dining.jsx and model.js. Localized and Turkish search, categories, result count, zero state, reset, modal, duplicate add, limit handling and keyboard focus. Historical notice and allergen prompt. No current prices. |
| Planner | PASS | One reducer shared across hero, menu, table and home preview. Guests and portions each bounded at 12. First eight dish IDs occupy numbered positions and the rest appear in a list. Local storage validation, removal, clear confirmation, copy, download, print and unknown-total guard. See unit.log and e2e.log. |
| Visit and form | PASS | Editorial.jsx and Reservation.jsx. Verified address, external route and Instagram links. Phone and schedule pending. Riga date, time, 1–20 guests and 300-character notes checked. Optional personal fields stay in memory. Preview and reset produced no requests or storage changes in the tested flow. |
| Private demo | PASS locally | Loopback only, noindex in HTML and HTTP, restrictive content policy, no analytics or network service. No deployment, communication, paid action or external booking. No hosted authentication implemented. |
| QA | PASS for tested scope | scripts/validate.js, tests/, scripts/browsers.js, scripts/lab.js and scripts/sheets.js. See qa-results.md for gate exceptions. |
| Owner pitch and launch | BLOCKED | No signed media rights, owner review, approved current offer, finalized legal and operating details or native review. |

## Source decisions

The supplied 01_research/source_registry.csv, verified_business_data.json, 05_content/restaurant.json and menu.json govern facts. S01 supports room descriptions and Turkish grill positioning. S02, S04 and S05 support location. The S02 link to S10 supports the Instagram destination only. S08 is the source of the names and categories. Research references are neither licenses nor proof of current availability. No live owner claim, origin story, ratings, hours, phone, ingredients or service capacity were inferred. The standard Google Maps directions URL encodes the supplied address.

Runtime dependency licenses in the lockfile are MIT and OFL-1.1. Noto Serif and Sans are served locally. scripts/fonts.py preserves the base Latin and Cyrillic files, subsets the extended Latin characters and checks the requested alphabets. Per-family licenses ship with the fonts. No restaurant pixels were generated or reproduced.

## Remaining work in order

1. Obtain permission for the specific wide room, close room and grill images, plus supporting imagery and the original mark. Request originals and required credits. Keep written public-use licenses distinct from private review permission.
2. Validate local files, provenance and responsive variants. Review the real image positions at every width, including 390 and 1440, with touch, keyboard, reduced motion and failed image loads. Rerun QA with photo-specific expectations. Real overhead food imagery requires a consistent approved top-down shoot.
3. Obtain the current menu, prices, ingredient and allergen information, contact details, schedule, accessibility details, legal identity, translations and owner approval. Before launch agree on booking provider, privacy and security terms, public domain and access policy. Review the live comparison separately before making any sales claims.
