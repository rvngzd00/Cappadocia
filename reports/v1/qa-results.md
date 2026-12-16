# Private demo QA · 16 December 2026

**Technical demo PASS in text-first mode. Owner presentation BLOCKED. Production BLOCKED.** The package contains seven research references and no local restaurant photographs or reproduction permissions. The footer discloses the independent concept and blocked photo pitch. No third-party photo, invented interior, dish rendering, false booking or public upload was used.

## Acceptance gates

| Gate | Decision | Evidence and scope |
| --- | --- | --- |
| Authenticity | BLOCKED | Source package 06_assets/asset_manifest.json and asset_usage_rights.csv. The approved local count is zero. Real imagery and owner review are required. |
| First impression | BLOCKED | [1440](screenshots/lv-home-1440.png) and [390](screenshots/lv-home-390.png) show the text-first composition, menu and route links with a functional party-size sketch. The specified room and grill composition cannot be assessed. |
| Interaction | BLOCKED for full photo requirement | Search, detail dialog, six text annotations, guest count, planner editing and exports **PASS** in [Playwright](e2e.log). Photo-point interaction awaits licensed images. |
| Coherence | PASS for fallback | Manually reviewed [home](screenshots/sheet-home.png), [menu](screenshots/sheet-menu.png) and [section](screenshots/sheet-sections.png) sheets. Noto typography, small woven motifs, rules and alternating paper and cocoa sections. No automatic carousel. |
| Mobile | PASS for fallback | All 352 Chromium layout samples met overflow and control dimensions checks. [LV](matrix-lv.json), [EN](matrix-en.json), [RU](matrix-ru.json), [TR](matrix-tr.json). Keyboard, touch emulation and [200% zoom](screenshots/chromium-720.png) exercised. |
| Business | PASS for private demo | Menu and visit links on the first screen. [Visit](screenshots/visit.png) has the package address, directions and social link. Hours and contact are pending. Historical status appears on listings and details. |
| Locale | PASS for implementation | All 28 routes, four localized 404s, root, switching, history, metadata, 131 shared keys and 27 sets of dish names. Original Turkish names deliberately accompany translations. Native editorial signoff pending. |
| Engineering | PASS | [Build](build.log), [lint](lint.log), [unit](unit.log), [browser suite](e2e.log), [engine checks](browsers.log). No application console errors or failed resources observed in the final checks. |

## Reproduction and observations

Executed from the workspace root with Node 22.23.2, npm 10.9.8 and Playwright 1.66.0. No Git worktree was present. The source package was preserved.

| Command | Final result |
| --- | --- |
| `npm run dev -- --strictPort` | PASS at http://127.0.0.1:5186/ with root landing on /lv/ in a clean browser |
| `npm run lint` | PASS, no lint errors or warnings |
| `npm run test` | PASS, 9 tests in one file. React Testing Library stepper, data, locale, Turkish normalization, reducer, storage corruption, price and date guards |
| `npm run build` | PASS, validation and Vite production output. 56 modules, 103.41 kB JS gzip and 4.91 kB CSS gzip. Initial JS meets the 170 kB budget |
| `npm run preview -- --strictPort` | PASS at http://127.0.0.1:4186/ |
| `npm run test:e2e` | PASS, 14 tests in 14.1s, one worker. Runner emitted a terminal color environment warning |
| `node scripts/browsers.js` | PASS. Chromium real 200% page zoom at 1440×900 gave 720×450 CSS pixels. WebKit and Firefox at 390×844 and 1440×900. All 28 routes per setting plus dialog and shortlist smoke checks |
| `node scripts/sheets.js` | PASS. Local review sheets assembled from the real browser captures |
| `node scripts/lab.js` | Three cold runs each for home and planner, desktop and mobile. Raw JSON in lab/ |

Each language was tested at its prefixed root, menu, table, room, story, visit, reservation and a missing page. The Chromium matrix includes 320×720, 375×812, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080, landscape 844×390 and 720×450. The test checks document width, internal overflow on targeted elements and visible control boxes against 44×44. The mobile category strip deliberately scrolls horizontally within its own area.

The menu tests combine a category with a Turkish query, reset an empty result, verify focus, dismissal and duplicate additions. The planner tests cover 1–12 guests, 12 portions, reload, language switching, occupied positions, ten distinct dishes, list overflow, removal, clear and cancel. The copied text matched the downloaded file. Clipboard denial, print CSS and the print command were exercised. Physical printing was not tested. The reservation test checked four field errors together, a local summary and reset, unchanged storage and zero requests during the form flow. Directions and Instagram URLs were checked without following them.

## Visual review and corrections

[Capture inventory with UTC timestamps and dimensions](screenshots.csv). Initial home captures at 11:00 UTC, final Chromium matrix and states at 11:08 UTC. Original screen files use the language, page and width in their names. The check-* and setting-* files are preliminary review captures.

| Observation | Impact and correction | Retest |
| --- | --- | --- |
| LV home [390](screenshots/before-390.png) and [1440](screenshots/before-1440.png), EN desktop | Tight letter spacing and softened textile detail, minor. Relaxed tracking and rendered each woven repeat as vector paths. Adjusted cutlery clearance for larger groups. | [390](screenshots/lv-home-390.png), [1440](screenshots/lv-home-1440.png), [party of three](screenshots/guests-three.png) |
| Mobile menu, LV at 390 | Partial category at the edge read as clipping. Added a scroll cue, end detection and return-to-selection control for the long picker. | [390](screenshots/lv-menu-390.png), [768](screenshots/en-menu-768.png), [phone shortlist](screenshots/phone-table.png) |
| Header and footer | Initial control audit found some short links and narrow language triggers below 44 px. Negative toggle margin extended outside its row. Applied minimum dimensions and removed the negative margin. | All four matrix logs clear. [1024](screenshots/ru-home-1024.png), [1920](screenshots/en-home-1920.png) |
| Room and home | High impact. The original opacity fade dropped contrast mid-transition. Darkened annotation text and limited the fade to 90–100%. Replaced misleading toggle symbols with selection indicators. | [Initial axe](axe-before.json), [final axe](axe.json), [active room](screenshots/room-active.png) |
| Planner and visit | A heading level was skipped on standalone pages. Single selected dish sat at the edge of an otherwise empty workspace. Corrected heading order and centered a single position. | [Multiple dishes](screenshots/table.png), [overflow](screenshots/table-many.png), [visit](screenshots/visit.png) |

Also inspected filtered and empty menu captures, [desktop dialog](screenshots/dialog.png), [mobile dialog](screenshots/dialog-mobile.png), [reservation summary](screenshots/reservation-summary.png), language sheets and cross-engine home captures. Desktop spacing stays bounded at 1920. At phone widths the action group precedes the diagram. The longer RU and TR titles wrap while retaining the main actions. Native language review remains separate.

## Failures and resolution

- Initial npm 10 dependency resolution hit an Arborist edgesOut error. Install retried with explicit Testing Library DOM and legacy peer resolution. A normal package-lock-only resolution and `npm ci --dry-run --no-audit --no-fund` then succeeded. ESLint 9 issued a version support warning at installation. The existing server on 5173 was left alone.
- The initial ID validator allowed only letters and hyphens. The verified platter2 and platter4 IDs required digits. Initial lint before tests found an empty target, later an unused binding and then a Playwright callback name interpreted as a hook. All resolved.
- [First E2E run](e2e-first.log) had 8 failures. Alongside the UI defects above, three tests queried shared controls before the next page committed. Added destination heading assertions. [Second run](e2e-second.log) isolated the remaining contrast issue. [Third run](e2e-third.log) passed 13 tests. Added a same-page planner dialog return regression for the final 14.
- Firefox initially could not create a profile. [Initial attempt](browsers-first.log). A disposable home and explicit test profile resolved the launch error. [Final check](browsers.log).

## Performance and accessibility

Lighthouse 12.8.2, local production preview, headless Chrome 160 on Apple M4, Darwin 27.2.0. Simulated mobile at 412×823, 4× CPU slowdown, 150 ms RTT, 1638.4 Kbps. Desktop at 1350×940, 1× CPU, 40 ms RTT, 10240 Kbps. Medians from three runs per row. See [final samples](lab/scores.json) and [baseline](lab-initial/scores.json). The first LV mobile median was 66 with 5.41 s LCP. Subsetting extended Latin fonts, preloading base Latin and preserving Cyrillic reduced the transferred font data. scripts/fonts.py checks alphabet coverage. These are local lab results for the current text-first build.

| Route and profile | Performance | Accessibility | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: |
| /lv/ mobile | 96 | 100 | 2.412 s | 0.00082 | 0 ms |
| /lv/ desktop | 100 | 100 | 0.483 s | 0.00056 | 0 ms |
| /en/table mobile | 97 | 100 | 2.254 s | 0.00183 | 0 ms |
| /en/table desktop | 100 | 100 | 0.443 s | 0.00030 | 0 ms |

The lab performance, LCP, CLS and automated accessibility targets were met for these routes. The LV mobile LCP margin is small, so repeat measurement with real media. Eight synthetic menu additions took about 33 ms median from click to second animation frame at 390 px without throttling. [Samples](interaction.json). This measures a local rendering proxy only.

Axe WCAG A and AA checks reported zero violations in eight English states covering the seven routes, populated planner, invalid form and menu dialog. Keyboard skip, focus restoration, tab navigation, Escape, reduced motion and touch selection were exercised. Automation cannot establish full WCAG conformance.

**NOT TESTED** — screen reader walkthrough, real handset behavior, field INP or other field metrics, public SEO, live competitor or official-site baseline, physical printing and native language approval. Public indexing is deliberately disabled.

**BLOCKED** — real image loads and failure handling, byte budgets, crops and inset scale, image-point alignment, pointer depth with photos, official logo, current verified menu and production workflow. See [ledger](implementation-ledger.md) for owner inputs and sequencing.
