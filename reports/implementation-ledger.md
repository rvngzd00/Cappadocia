# Cappadocia rebuild · 16 December 2026

## Audit

Astra Web Studio applied with frontend, art direction, motion, assets, accessibility and QA guidance. Audited the React/Vite shell and previous 28 localized routes, translation adapter, six text-only landmarks, schematic planner and actual 1200 px rendering. The source package and V1 evidence remain separate. The hero had no food or atmosphere imagery, menu names mixed Turkish into every locale, the empty diagram dominated the first screen and the menu was separated from selection editing by a long scroll. The contact screen withheld all public references and the footer exposed internal approval language. See [prior build](screenshots/before.png).

## Reference review

- [Official homepage](https://www.cappadociarestaurant.info/) inspected with its five public photo references in the supplied S01 registry. Browser rendered 2500×1667 originals and 500, 750, 1000 and 1500 px CDN variants. The long grilled kebab on flatbread with tomatoes, warm bronze rim, rich red cabbage and orange grains informs the lead scene. The other photos show a quilted banquette, staircase, lamps, a painted ceiling, live-edge tables, seasonings and a pastry dessert. Do not equate any photo with a specific SKU.
- [Official Linktree](https://linktr.ee/cappadociariga) links the address, site and Instagram. Instagram access was unavailable. No gated account was scraped.
- [Claimed Tripadvisor listing](https://www.tripadvisor.com/Restaurant_Review-g274967-d34231449-Reviews-Cappadocia_Grill_restaurant-Riga_Riga_Region.html) and [Top Rated](https://www.top-rated.online/cities/Riga/place/p/9435021/Urfa%2BTurkish%2BCafe) show +371 20 757 665. [Restaurant Guru](https://restaurantguru.com/Urfa-Cafe-Urfa-Kafejnica-Riga) shows a different number. The official page lists a weekday interval plus an overlapping interval. Directories disagree about Wednesday and closing times. Use a labeled listing reference with no telephone action and qualify hours. Do not calculate open status.
- New brief calls for real public visual references in the private review. Use direct responsive references to the official CDN, without copying originals into the bundle, running the permission-gated fetch script or claiming reproduction rights. Only owner-cleared files may replace these for publication. Keep private, noindex and loopback. All 27 menu names are S08 historical candidates. No prices or recipe claims.

## Direction

Lead with the grill, then let guests choose between the grill, dining room and dessert. Keep the same action area as a guest moves through the restaurant. Build a feast through a visual, editable shared composition. Use generated top-down illustration only to support meal planning. See the [QA report](qa-results.md) for measured results.

## Implementation decisions

The later rebuild brief requested a stronger food-led first impression and allowed supporting generated imagery. I chose an asymmetric grill close-up with text on a dark gradient and two alternative views, departing from the earlier room-first split layout. Both the room and the grill appear in the opening view. The close-up on a phone sits below the copy and actions. A pointer moves the image by at most 10 CSS pixels on fine devices. There is no automatic rotation. Each chapter changes the primary link to the relevant experience. The brand is set in type.

| Area | State | Files and evidence |
| --- | --- | --- |
| App and styling | Implemented | Root Vite build, React, JS, CSS. No GSAP, WebGL or component kit. `src/main.jsx`, `ui.jsx`, `style.css`, `fonts.css`, `index.html`, `vite.config.js`, package files and local fonts. Header, mobile navigation, route-aware metadata and footer rebuilt. |
| Hero, story, room and visit | Implemented for private review | `src/Editorial.jsx` and `Photos.jsx`. The two room pictures use three normalized points each, alternate list controls, an enlarged view and a text fallback. The address link opens directions. The visit screen links to Instagram and the reservation demo. See [chapters and interactions](screenshots/sheet-states.png). |
| Locale coverage | Implemented, native review pending | `src/content.js` merges the source dictionary and two local JSON overlays. The build checks 169 keys per language. `src/model.js` handles route prefixes, missing routes and Turkish spelling. The language switch preserves menu query parameters and shared selection. |
| Menu and table | Implemented | `src/Dining.jsx`, `model.js`, `plates.js`. 27 historical dishes with category search, localized accessible details, editorial pairing ideas and guest counts from 1 to 12. The first eight distinct selections appear on the board. Every entry remains editable in the list. Copy, print and text download work locally. Pricing guards and a 12-portion limit prevent speculative totals and unbounded additions. |
| Illustration provenance | Implemented | Imagegen skill used for supporting menu and planner artwork. [Exact prompts](../design/feast/prompts.json) and three PNG source sheets in design/feast. [Visual index](screenshots/atlas.png). `scripts/plates.js` produces three WebP widths for each dish in public/feast. UI and footer identify illustrations. These cannot establish a serving size, recipe or presentation. |
| Reservation | Implemented for local use | `src/Reservation.jsx` and `model.js`. Date uses Riga as the reference day. Time, guests and notes are validated. Name and contact are optional. A summary can be cleared. No submission, availability checks or storage of form fields. |
| Verification | Recorded | `tests/unit.test.js`, `tests/site.spec.js`, `scripts/validate.js`, browser, contrast, screenshot and Lighthouse scripts. Logs and captures are local in reports. Previous evidence and superseded sketch assets are under reports/v1. |
| Owner presentation and release | BLOCKED | No licensed originals, owner signoff or native-language review. Confirm rights for both private presentation and public hosting. Replace remote references with licensed versions, review all annotations and generated illustrations, confirm phone, schedule, menu, allergens, prices, accepted booking channel and privacy handling. Any public release needs explicit approval. |

## Run

From the repository root use `npm run dev` and [open the local app](http://127.0.0.1:5186/en/). The default root opens Latvian or a previous language choice. Production preview uses `npm run build` then `npm run preview` on port 4186. The original source package was preserved. No public deployment was made.
