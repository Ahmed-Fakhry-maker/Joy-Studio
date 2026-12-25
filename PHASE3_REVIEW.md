# Phase 3 review

## Three-section expansion on 25 December 2026

The owner approved separate public sections for Family (25), Unrated (102) and Adults (1). The compatibility build produced 48 directory pages and reached all 128 players. The 16 genre logos and four navigation marks share a VectorCraft SVG sheet. The new sections have independent favorites, recent games, search, Arabic hints and recommendations. The 18+ prompt uses self-declaration. Public static files remain directly readable.

The added 103 players passed local tests with a simulated provider. Those tests check consent prompts, on-demand frame URLs and the site controls. Live gameplay evidence covers only the 25 Family titles. Repeat the release checks on the pinned toolchain before deployment.

## Earlier Family review

Reviewed 24–25 December 2026 against the 25-game workspace snapshot. The previous release archive references `0598196` and catalog `c2b4038e5f005ebd`. The working tree contains earlier uncommitted phase changes on top of local HEAD `76cbcc6`. No approval or publication flag changed in this review.

## Results for catalog `9eb6193eb5c323df`

All eleven modules have local implementations. The [plan](PHASED_PLAN.md) marks 24 of 26 core tasks and 20 of 24 optional tasks complete. The six open checks cover screen-reader announcements, Lighthouse, physical controls, an independent collection walkthrough, translation review and an Arabic reader’s phone and desktop walkthrough. No deployment was made.

| Tasks | Observed result |
| --- | --- |
| 0.2.2, 2.5 | Node 26.13.1 and npm 12.2.3. All 36 workspace tests passed, including coverage of the control filters and all imports. All 128 imports matched the SQL seed. Exactly 25 titles had current family approval and 0 supported Joy Studio scores. |
| 3.1.1–3.1.2 | From home with JavaScript disabled, all 25 game links appeared exactly once across the three alphabetical pages. Eleven genre labels yielded another 12 pages. Checked empty, 1, 12, 23, 24 and 25 game fixtures. The sitemap matched 42 unique canonical pages, each with a distinct title and description. The custom 404 is excluded. Used the production origin from the README for shared links. |
| 3.2.1, 3.3.1 | Partial titles, mixed case, combined genre terms, empty and unmatched queries, Clear, failed requests and invalid revisions passed. Static links remained available. A failed favorite lookup preserved both stored choices. A successful retry exposed only the valid game and offered to remove the unavailable one. |
| 3.2.2–3.2.3 | See the comparisons below. A reimport simulation replaced the raw descriptions and reproduced the same public descriptions and revision. No withheld title was added. |
| 3.3.2–3.3.3 | The ten-group fixture, rollover, reload, blocked storage, cross-tab saves and keyboard removal passed. The mobile card size check now compares the same title after shuffling. |
| 3.4.1–3.4.3 | Direct pages showed guidance and instructions before any provider frame request. A title without age guidance had no page. With a test frame, help, favorites, fullscreen changes and cancel kept the original run. Confirming restart issued exactly one more frame request. Native exit, rotated touch viewport, denied or unsupported fullscreen, keyboard exit and return focus passed. |
| 3.5.1–3.5.2 | Checked keyboard search, save, play and return, joystick focus, reduced motion, 200-character titles, 200% text and page zoom, and 320, 390, 768 and 1440 CSS pixels. The browser accessibility tree exposed the empty-search announcement, named suggestion dialog, Play button and Arabic search label. Spoken announcements and Lighthouse remain unchecked. |
| 3.6.1–3.6.2 | Back restored search, focus and the position of the final card on page two. Removed selections fell back to a nearby card. Tested clipboard success and selectable fallback. A clean browser context opened the same genre without personal search text. Invalid page numbers led to the custom 404 with a directory link. |
| 3.7 | Live desktop gameplay checks covered Rock Rascal and Doubloon Dig on 24 December and the other 23 games on 25 December. The [evidence log](GAME_AVAILABILITY.md) lists 19 keyboard and 22 mouse checks, with 16 titles in both groups. Five games have a measured first round of up to two minutes. Testing a changed fingerprint removed its old labels. Chrome matched the filters and dated labels on all 25 pages and requested the correct simulated frame only after Play. Physical controls and the volunteer walkthrough remain open. |
| 3.8 | Empty, single and multiple result sets passed. Five successive redraws avoided immediate repeats. Escape returned focus, preserved the search and left the discovery session intact. The preview loaded no frame. Its Play link opened a game page where the player still had to start the game. |
| 3.9 | History started off. All 25 launches and a repeat produced the ten latest distinct links in order. Clear kept the opt-in. Off removed its key, prevented future writes and left favorites intact. Two clean browser profiles transferred a versioned JSON export. Invalid input, an oversized file, cancellation and a failed storage write left existing favorites intact. Import preview counted duplicates and unavailable entries. No file was uploaded. |
| 3.10 | Added Arabic navigation, filters, saved-game actions, player messages, a family guide and short Arabic gameplay hints for all 25 listings. Checked count forms, English fallback, Arabic genre search and mixed names. Automated right-to-left journeys covered 320, 390, 768 and 1440 CSS pixels, 200% zoom at 768, saving, starting a test game and going Back. Changing language twice issued no additional frame request. The embedded game keeps its own language. |
| 3.11 | A test URL with a private query and fragment produced only the public title, canonical address and chosen category. Verified the manual selection fallback and a simulated successful copy. No external handoff is configured. The [availability log](GAME_AVAILABILITY.md) documents independent checks for artwork, gameplay, removal and restoration. |

### Release and recovery checks

On 25 December, the browser test imported a favorites list containing all 128 slugs. Only the 25 approved games appeared in the saved grid. For every published game, it checked the report title and canonical address, switched to Arabic, compared the gameplay hint with the reviewed data, and returned to English before Play. The page-two keyboard test timed out once when starting a game. It passed after waiting for the Play button to become visible.

The local compatibility output contained 60 files and 717,388 bytes. The largest file was 40,652 bytes. The static check examined 743 links and asset references with zero broken links. The public index measured 7,576 bytes, or 2,174 bytes compressed with gzip. The previous 25-game index was 2,050 bytes compressed, so reviewed genres added 124 bytes. The historical 4,599-byte measurement covered 120 imports.

The additional controls and language content live outside the discovery feed. The compatibility build's first directory page compressed to 6,281 bytes, the home page to 7,699 bytes, the Rock Rascal page to 3,221 bytes and the shared language script to 6,059 bytes. These are individual gzip measurements, excluding other scripts, styles, images and provider traffic. They do not measure load time.

The outage test blocked thumbnails and provider play. Directory navigation, search, discovery, favorites, instructions and recovery controls remained available. The host requested only local resources and GameArter thumbnails. Only an explicit Play action requested the provider frame. No database, score, analytics or hosted search requests originated from the site.

After the simulated outage cleared, a fresh visit showed a loaded cover and an interactive test frame after Play. The isolated withdrawal drill removed `udti-gaadi` in 31.870 seconds. All 24 remaining games were reachable on revision `69b863204938312d`. All 701 references passed. The removed page, its control hints, recent link and previous feed were absent. The old discovery session was rejected and the valid favorite survived cleanup. The actual withdrawal list stayed empty.

### Verification limits and next steps

The project pins Astro 7.5.3 and Tailwind 4.3.5. The installed modules were Astro 5.18.2 and Tailwind 3.4.19. Registry access failed, an offline clean install missed required packages, and the normal workspace check stopped on the missing Tailwind Vite plugin. The npm audit returned 1 without a report. The earlier report for lockfile `c475fd0b4363` lists two high and five moderate findings. Keep 0.2.2.2 open.

The build, type checks, static checks and browser tests used a disposable copy with the available Astro 5 integration, Tailwind 3, the older Lucide import and matching generated script hashes. The repository retains its intended dependencies and production hashes. Node needed a temporary Windows username fallback. Playwright 1.66.1 used local Chrome 159. Loopback connections were blocked, so the browser tests fulfilled requests from generated files and simulated missing paths. These checks leave real HTTP responses and hosting headers unverified.

1. Run `npm ci`, `npm run check:release`, `npm run check:restore` and `npm run audit:release` on the pinned toolchain with registry and loopback access. Review the resulting production script hashes, verify the host allowance and archive the passing candidate before publication.
2. Complete 0.5.2.2 with the publisher and real devices. Verify controls, advertisements, storage and consent before release. Complete 3.5.1.2 with a screen reader and 3.5.2.2 with repeated Lighthouse runs before Play, keeping provider timing separate.
3. For 3.7, test a physical keyboard and touch device past the title screen. Record only observed support. Ask a volunteer to open a Quick rounds game without using search and verify the return path. For 3.10, have an Arabic reader review the labels and hints, then browse, save, play and return on a phone and desktop. Record any issues with focus, mixed names, numbers and zoom.
4. The development score handlers remain isolated. Modules 2.6–2.8 and Phases 4–5 remain deferred pending the provider and cost decisions in the plan.

### Repeatable checks still needed

| Check | Procedure and evidence |
| --- | --- |
| 3.5.1.2 | With a screen reader active, search by keyboard, try an empty result, clear, save, play and return. Trigger a failed lookup, retry and remove a saved game. Record what is spoken and where focus lands after each action. |
| 3.5.2.2 | On the pinned preview, run Lighthouse three times per device profile with a fresh browser, identical throttling and no extensions. Measure home, the directory and the Rock Rascal page before Play. Record median performance and accessibility scores, LCP, CLS and blocking time. Separately time Play to the first successful interaction with the live provider. Record the browser version, connection and whether an ad appeared. The local Lighthouse package was unavailable and the registry request failed with `EACCES`. |
| 3.7.1.2 and 3.7.2.2 | Test the embedded game with each physical input, then compare its listing with the corresponding control filter. Keep unknown inputs unlabeled. A volunteer should reach a timed game through Quick rounds without typing a query. |
| 3.10.1.1 and 3.10.2.2 | Review the Arabic strings and instructions against the English originals. On both phone and desktop, save from Arabic search results, play, switch language twice and return. Verify the same game retains focus and review number order, mixed names, zoom and any unexpected English fallback. |

## 3.2.2 Recommendations

The original ordering and replacement both rank shared genre, category and tag labels first. The new ordering varies equally relevant choices by source and destination slug. Each source gets up to three distinct alternatives.

| Catalog | Distinct destinations before → after | Most frequent before → after |
| --- | --- | --- |
| 25 approved games, 75 links | 19 → 21 | Bloomwire 16 → Sock Swap and Sheepdog Roundup 8 each |
| First 120 imports, 360 links, test only | 49 → 101 | Block Fit 56 → Dust Circuit 14 |

## 3.2.3 Editorial review

The first 20 generic summaries in import order are rows 13–32. They include all 11 templated descriptions still present in the original import for visible games. The remaining nine use repeated phrases like “Test your timing” or give little indication of the objective. I compared these entries with their bundled provider descriptions and control instructions. The checks below document provider information, without claiming device testing.

Eleven approved games already have distinct replacements in `src/data/family-reviews.json`. Retain those overrides. The following actions and objectives match the provider records.

| Approved slug | Action and objective |
| --- | --- |
| twintides | Choose a card and a tide pile one rank away to clear six columns. |
| delvebright | Tap a column to mine ore and upgrade tools. |
| bloomwire | Turn tiles to connect the seed with every bud. |
| glowmoth | Steer with the mouse or a drag to catch lights during the storm. |
| word-garden | Drag through the grid to trace words. |
| shape-shift | Pick a tile that matches the shape or color. |
| obby-rush | Hold jump to clear lava and reach the flag. |
| skyway-moto | Accelerate, steer and lean to land canyon jumps. |
| firefly-swing | Hold to grab a flower and release to fly past thorns. |
| mahjong-meadow | Click free tile pairs to clear the layout. |
| bubble-odyssey | Aim and shoot matching bubbles to free animals. |

### Drafts for withheld listings

Keep these edits outside the provider import and the public review file. A catalog refresh preserves this record. Recheck the evidence before transferring any draft to a newly approved family review. The missing age labels, live chat and other suitability questions remain subject to the original publication rules.

| Withheld slug | Proposed description | Controls checked |
| --- | --- | --- |
| endless-raid | Your hero fights each wave automatically. Pick upgrade cards and decide when to spend coins on armor or healing. | Click or tap upgrades. |
| trick-or-take | Sneak past pumpkin patrols with your crew and dash away with the neighborhood’s candy cauldrons. | Arrow keys to move, Space to dash. The provider lists voice chat. |
| internet-cafe-idle-tycoon | Turn six empty seats into a busy internet café. Position new equipment and hire staff as the shop grows. | Tap menus and drag equipment. |
| it-ate-my-dollar | A vending machine kept your last dollar. Knock snacks loose, sell them and spend the proceeds on upgrades. | Click or tap to punch, hold to charge. |
| wheel-to-wealth | Plan a hamster’s workday in Burrowville. Balance spending and savings until passive income covers the monthly bills. | Click buildings and choices, Space to pause. |
| defuse-point | Join a five-player squad in a tactical match against bots. Guard two sites or try to capture a round as the attacking team. | Movement keys and mouse. Combat content remains withheld. |
| hyperleaque | Choose a car and chase a faster lap on one of five tracks, or race three rival drivers to the finish. | Arrows to drive, Space for the handbrake. Age unknown. |
| idle-coffee-empire | Grow a single coffee cart into a chain of shops. Decide where to expand while the cafés keep serving customers. | Click or tap to manage shops. Age unknown. |
| parking-practice-simulator | Ease into narrow bays and reverse around pillars. Use the guide lines and parking sensors to judge each turn. | Space to brake, G for the guide. Touch controls and age unknown. |
