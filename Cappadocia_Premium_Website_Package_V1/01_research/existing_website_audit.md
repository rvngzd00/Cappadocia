# Forensic audit — extracted public page, not live browser measurement
|Priority|Observed evidence|Business risk|Redesign response|
|---|---|---|---|
|P0|HTML/search title is “Your Site Title” (S01)|Weak branded search presentation|Unique localized title and description|
|P0|No itemized menu, menu search or prices in extracted homepage|Visitors cannot confidently compare meals|Structured menu preview; approved menu data before launch|
|P0|Hours text overlaps weekdays/weekend and includes 12 AM|Ambiguous visit planning|Owner-approved weekly schedule, holiday overrides|
|P0|No address/phone/reservation CTA visible in extraction|Lost visit intent|Visible address, directions, verified contact and honest demo form|
|P1|English generic cuisine paragraphs, repeated kitchen labels|Weak venue-specific narrative|Short localized copy tied to actual room and grill imagery|
|P1|Five real-looking official photos, no extracted interactive exploration|Underused visual story|Photo-led hero, room hotspot explorer and table planner|
|P1|No language navigation evident in extraction|Visitors may struggle|LV/EN/RU/TR routing and persistent preference|

Squarespace CDN suggests Squarespace platform; do not assert backend internals. Existing photos are a valuable starting point, not a deficiency. Navigation, typography rendering, layout, mobile screenshots, exact metadata beyond title, alt text, keyboard, WCAG, network timings, Lighthouse, index coverage and conversion analytics: NOT TESTED. Text extraction can miss client-rendered elements; recheck in Codex browser before presenting any absence as definitive. No screenshots of live website captured. Audit recovery: Playwright full-page at 390/1440, inspect head/meta and link inventory, record Lighthouse mobile and desktop runs, save dated screenshots and compare only observed facts.
