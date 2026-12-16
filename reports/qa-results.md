# Cappadocia rebuild verification · 16 December 2026

**Private demo implemented. Owner presentation and publication remain blocked.** Photography depends on a working network and the official CDN. No owner-approved local originals were supplied. The project is local, independent, and marked noindex. See the [implementation ledger](implementation-ledger.md) for the visual brief, source links, permissions and file inventory.

## Acceptance gates

| Gate | Decision | Scope |
| --- | --- | --- |
| Brand authenticity | BLOCKED for rights | The real grill, two-level dining room, long table and painted ceiling are visible. [Source registry](../Cappadocia_Premium_Website_Package_V1/06_assets/asset_manifest.json) and [room view](screenshots/hero-room.png). No owner authorization or review is recorded. |
| First impression | PASS for revised brief | [Desktop](screenshots/en-home-1440.png) and [phone](screenshots/en-home-390.png) lead with the grill, Old Riga address, two actions and a choice of views. This deliberately departs from the earlier room-first split composition. |
| Interaction | PASS | [Tests](e2e.log) exercise chapter actions, room hotspots, zoom, search, a localized dialog, the editable table, exports, persistence, limits and draft reservation. |
| Coherence | PASS in visual review | [Full home](screenshots/home-full.png), [menu](screenshots/sheet-menu.png), [interactions](screenshots/sheet-states.png). Consistent typesetting, dark room section, pale menu, fine dividers, photographic chapters and labeled supporting artwork. |
| Mobile | PASS for tested layouts | [Phone states](screenshots/sheet-phone.png), [navigation](screenshots/mobile-nav.png), [home by locale and size](screenshots/sheet-home.png). Layout checks cover all requested widths plus landscape and zoom. Lab speed is assessed separately. |
| Business usefulness | PASS as a private demo | [Visit](screenshots/visit.png), [mobile draft](screenshots/phone-reservation.png) and [local summary](screenshots/reservation-summary.png). Directions and social links available. Conflicting contact data carries a warning. There is no live booking or ordering. |
| Language completeness | PASS for implementation | All 169 merged keys per locale and four localized names for every dish. Route, lang, metadata, persistence and [filtered language switch](screenshots/locale-switch.png) tested. Native-speaker signoff remains pending. |
| Engineering | PASS for automated functional checks | Production build, lint, units, Chromium interactions, Firefox and WebKit smoke checks. [Build](build.log) includes 108.62 kB gzipped JS and 7.29 kB gzipped CSS. Media requests are limited to local files and the five restaurant references in the tested journeys. |
| Mobile speed target | FAIL | See measured medians below. Mobile LCP exceeded the 2.5 s target on both routes. |
| Release readiness | BLOCKED | Owner approvals, hosting rights, native copy review, current menu and contact data, privacy review and booking workflow remain open. No deployment. |

## Commands and coverage

Run at repository root on Apple M4, Darwin 27.2.0, Node 22.23.2. Logs retain exact test names, durations and failures. Production tests use the loopback preview on port 4186.

- `npm run dev` serves the editable project on 5186. `npm run preview` serves the build on 4186.
- `npm run lint` exited successfully with [no lint errors](lint.log). `npm run test` ran [9 unit tests](test.log) for data and translation parity, routing, search, state, total guard, guest control and validation.
- `npm run build` validated 27 historical dishes, the locale dictionaries, responsive plate assets and media status before Vite built the SPA.
- `npm run test:e2e` exercises root handling, 28 localized routes and four localized missing pages. The fixture checks browser errors, failed HTTP responses and unexpected external requests. The form test watches network activity and compares local and session storage through validation, preview and reset. Clipboard success and denial, actual text download contents, print styles and print invocation are checked. No physical printing.
- Each [LV](matrix-lv.json), [EN](matrix-en.json), [RU](matrix-ru.json) and [TR](matrix-tr.json) matrix covers 320×720, 375×812, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080, 844×390 and 720×450. The 352 samples check document scroll width, selected controls and text overflow, and 44 px control boxes.
- `node scripts/browsers.js` covers the 28 primary routes and Turkish keyboard search, dialog and shortlist in [WebKit and Firefox](browsers.log) at 390 and 1440. Chromium uses an isolated extension to set [200% browser zoom](screenshots/chromium-720.png).
- `node scripts/sheets.js` assembles local contact sheets from actual Playwright screenshots. [390](screenshots/lv-home-390.png) · [768](screenshots/lv-home-768.png) · [1024](screenshots/lv-home-1024.png) · [1440](screenshots/lv-home-1440.png) · [1920](screenshots/lv-home-1920.png). [Populated table](screenshots/table.png) · [Overflow list](screenshots/table-many.png) · [Active landmark](screenshots/room-active.png) · [Filter](screenshots/filter.png) · [Phone details](screenshots/dialog-mobile.png) · [Unavailable photos](screenshots/no-photos.png).

## Visual and functional revision log

1. The [previous homepage](screenshots/before.png) used place settings in place of photography. Rebuilt the opening and room tour around the actual venue, moved the menu picker alongside the shared table and removed redundant secondary Turkish labels.
2. In development captures the zoom selector also affected its SVG, the search hint truncated and the tablet gradient had a hard edge. Scoped the button, shortened the hint, adjusted the overlay and checked the four languages again.
3. The second hero view inherited room link colors, reducing CTA contrast. Isolated that style. The compact navigation left fragments of underlying text visible. It now fills the viewport, makes background content inert and restores focus on Escape.
4. The phone room explanation sat below the initial view. Reduced gaps, separated the seating and table controls, kept the ceiling point inside the frame and rechecked the photo. The large table list was cut by a nested viewport. Long selections now use document flow. Centered the final plate in an odd mobile row.
5. The [first run](e2e-first.log) exposed [accessible-name mismatches](axe-before.json). Added visible point numbers to names. The [second run](e2e-second.log) found a remaining quantity mismatch and an image decode race during resizing. Used the button text plus an accessible action, waited for responsive source selection and required a successful decode. The [next run](e2e-third.log) passed 15 tests.
6. Added coverage for missing images, chapter navigation on phones and plate taps. The [expanded run](e2e-fourth.log) flagged intentional overflow of a visually hidden search label. Moved its localized name to the input. [WebKit](browsers-before.log) saw all 27 dishes immediately after search. Rapid keyboard reproduction revealed that deferred router updates could lose letters in both Chromium and WebKit. Disabled router transitions for synchronous search. Added a fast typing, deletion and locale test and checked category positioning on mobile.
7. Reduced font and plate file sizes, used responsive photograph variants and lower priority for secondary images, and requested the initial grill or first fresh-table illustration early. Compared [initial](lab-first.log), [intermediate](lab-second.log), [pre-final](lab-third.log) and [final](lab.log) runs.

## Final results

All 18 Playwright tests passed in 27.4 s. The four matrices each have 88 rows with zero flagged rows. The final cross-browser run returned zero console or page errors. I reviewed the desktop and phone hero, room detail, mobile navigation, planner, contact and menu states directly and compared all five requested screenshot sizes in the composite sheets after the corrections.

### Accessibility

[Axe results](axe.json) report zero violations on seven English screens and the dish dialog. The scan had incomplete color-contrast checks on home, room, table, story and visit. `node scripts/contrast.js` compared renders with and without text fill on actual photo backgrounds. Across the three English hero chapters at widths 320, 390, 768, 1024, 1440 and 1920, [291 text region samples](contrast.json) had minimum ratios of 4.60 to 1 for large text and 5.36 to 1 for smaller text. This spot check excludes other pages, hover states, alternate language wraps and motion. Keyboard focus, Escape, reduced motion, dialog restoration, touch emulation and zoom were exercised. Screen reader testing and physical phone testing were **NOT TESTED**. No full WCAG certification is claimed.

### Lighthouse lab measurements

`node scripts/lab.js` ran Lighthouse 12.8.2 on the local production preview using fresh headless Chrome 160 profiles. Mobile simulation used 412×823, 4× CPU slowdown, 150 ms RTT and 1638.4 Kbps. Desktop used 1350×940, 1× CPU, 40 ms RTT and 10240 Kbps. Three runs per row, independent metric medians. [Scores](lab/scores.json) and full Lighthouse JSON for each run are under reports/lab.

| Route and profile | Performance | Accessibility | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: |
| /lv/ mobile | 89 | 100 | 3.629 s | 0 | 0 ms |
| /lv/ desktop | 98 | 100 | 1.058 s | 0.00015 | 0 ms |
| /en/table mobile | 95 | 100 | 2.933 s | 0 | 10 ms |
| /en/table desktop | 100 | 100 | 0.716 s | 0 | 0 ms |

The first mobile homepage median was 80 with 4.77 s LCP. The final score of 89 remains below the goal of 90. Both mobile LCP medians miss 2.5 s. The desktop runs meet the LCP and performance targets. CLS and automated accessibility meet their targets in all four profiles. Prioritize a licensed, locally optimized hero crop, then measure the critical image and font requests again on the intended host. [Eight unthrottled simulated menu additions](interaction.json) at 390 px took a median of about 33 ms from click to second animation frame. Field INP, real-user metrics and public SEO were **NOT TESTED**.
