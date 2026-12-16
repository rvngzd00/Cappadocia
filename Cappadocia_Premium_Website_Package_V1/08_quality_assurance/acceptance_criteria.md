# Acceptance gates — explicit evidence required
|Gate|Pass condition|Evidence|
|---|---|---|
|Authenticity|Authorized real room and grill images visible; source/rights traceable; no invented venue|manifest + screenshots + owner review pending|
|First impression|1440 and 390 show distinct room-led composition and menu CTA in initial journey; no text collision|manual screenshot inspection|
|Interaction|Menu search, room hotspot, table add/remove/export actually change state; keyboard/touch|Playwright tests and state screenshots|
|Coherence|Palette/tokens consistent, no stock, no cloned section template, no automatic carousel|manual review|
|Mobile|All 9 widths zero overflow; 44px key controls; no covered content|matrix screenshots/test|
|Business|Menu/visit reachable within one action; address correct; pending data labeled|route and content tests|
|Locale|100% shared key parity, no mixed-language UI, correct lang, route preserved|locale audit + screenshots|
|Engineering|build/lint/tests run and report actual outcome; no console errors or broken media|commands and logs|

P0 blockers cannot be hidden behind a PASS. Distinguish technical demo ready, owner-pitch visually ready and production ready. Aesthetic judgment manual; no fake numerical awards.
