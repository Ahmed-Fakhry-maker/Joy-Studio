# Game availability and play checks

Keep this log in the repository. Record the slug, date, device class, observed behavior and next check. Leave out names, account details, request logs, session identifiers and private URLs. Player reports stay on the device until the player copies and shares them. There is no configured intake address.

## Desktop coverage on 25 December 2026

All 25 Family games have a dated gameplay observation for their current family review fingerprint. Keyboard input changed gameplay in 19 titles and mouse input in 22, with 16 in both groups. Each entry records actions beyond the start menu. A missing label means the input is unverified. Some menus may still require a mouse.

The 102 Unrated and one Adults listing have provider control guidance and local player checks using a simulated frame. Live gameplay, ads and controls still need separate checks. Keep these titles out of tested-control filters until there is a dated observation for the current fingerprint.

The 23 checks below used the live GameArter player in a desktop in-app browser on 25 December. Rock Rascal and Doubloon Dig were checked on 24 December and appear in the earlier log. The next check for each game is to repeat the action inside Joy Studio on a physical device, including separate touch and keyboard checks. Recheck page scrolling in Obby Rush and the intermittent blank board in Hampermoon.

| Game slug | Observed input | Action and result |
| --- | --- | --- |
| bloomwire | Keyboard, mouse | Clicking rotated the lower-left tile, increasing turns from zero to one. Space rotated it again. Arrows and Space solved the garden in six moves. A timed replay of level 1 took about 14 seconds. |
| bubble-odyssey | Keyboard, mouse | A and Space aimed and fired the first bubble (50 to 49 shots). Clicking fired the next bubble (48 shots left) and scored 50. |
| delvebright | Keyboard, mouse | Right and Space selected and dug a column. Clicking the rightmost column moved the miner and cracked that block. |
| firefly-swing | Keyboard, mouse | Held and released Space to swing in a run scoring 27. Holding and releasing the mouse in a second run scored 19. |
| fizz-fortress | Mouse | Holding the mouse left of the cannon moved it and fired bubbles. The score reached 12 and Wave 1 advanced to 5/20. |
| fossil-fever | Keyboard, mouse | Right moved the museum selection to Exhibits. Clicking Creek opened the dig prompt. At Calcified Creek, a click positioned the pick, then Right and Space moved the target and worked the clay. |
| glowmoth | Keyboard, mouse | Up collected a first light (1/6), then moving the pointer to the next light brought the count to 2/6. |
| gulu-jelly-match | Mouse | Clicked matching candies into the tray in groups of three. The Level Clear screen showed 18 tiles, three stars and 0:21. |
| hampermoon | Keyboard, mouse | Dragging two level-one cookies together left one level-two item. The board went blank on the first keyboard attempt. On a fresh visit, arrows and Space moved that item one square left. |
| lanternwick | Keyboard, mouse | Clicking a grassy cell placed a Wick and changed coins from 40 to 28. Left then Space placed the adjacent Wick and left 16. |
| mahjong-meadow | Mouse | Clicked the two exposed daisies on opposite ends of the bottom row in Blossom Garden. Both disappeared and +10 appeared. |
| obby-rush | Keyboard | Right and Space moved the runner and collected the first coin. D moved toward the first step. Home restored the view when the provider page scrolled. |
| plop-blocks | Keyboard, mouse | Left and Space dropped the pink piece one column left. Clicking the right arrow and Drop stacked the green piece above it. |
| shape-shift | Keyboard, mouse | Clicking the matching square scored one point. D and Space selected the matching color and raised the score to two. |
| sheepdog-roundup | Mouse | Dragging changed the dog’s direction on the pitch and its position on the minimap. Nonstop reached 60.0/60 and offered Another Minute. |
| skyway-moto | Keyboard | Held W and then Up on level 1. The bike crossed the start gate and climbed the ramp toward the coin. |
| slick-slugslick-slug | Keyboard, mouse | Right painted the horizontal path. A downward drag painted the right edge. Left and Up completed level 1 with confetti in about 31 seconds. |
| sock-swap | Mouse | Clicked the red sock on top of the middle stack and then the empty lower-right drawer. It moved across, exposing an orange sock. |
| twintides | Keyboard, mouse | Left drew an eight onto Ebb and reduced the stock from 20 to 19. Clicking Flow drew another eight and left 18. |
| udti-gaadi | Keyboard | After focusing the race, holding Space moved the car toward the ramp. The result recorded 102 km/h and a rollback. |
| vac-rascal | Keyboard, mouse | Up moved the hole toward the red ball. On a fresh run, dragging to the green ball scored +6 and raised Gulped to 1/14. |
| word-garden | Mouse | Dragged DAHLIA, ERICA, LUPINE and TULIP. Level 1 finished with three stars in about 23 seconds. |
| wordtide | Keyboard, mouse | Clicking the glowing square extended TIDE with S. The S key selected the crossing move. Enter produced the word confirmation. |

### Quick rounds

| Game | Round | Time | How it was measured |
| --- | --- | ---: | --- |
| Gulu Jelly Match | Level 1 | 21 s | Level Clear result |
| Word Garden | Level 1 | 23 s | Approximate elapsed time through the three-star finish |
| Rock Rascal | Level 1 | 30 s | Countdown to Time Up |
| Slick Slug | Level 1 | 31 s | Approximate elapsed time through the completion animation |
| Sheepdog Roundup | Nonstop | 60 s | Timer on the results screen |

Elapsed times include interactions during the test. Players can finish faster or slower. A replay of Bloomwire and runs with no reliable first-round measurement remain outside Quick rounds.

## Earlier observations

| Date | Slug | Device and context | Observation | Next check |
| --- | --- | --- | --- | --- |
| 2026-12-24 | rock-rascal | Desktop in-app browser, live Joy Studio then direct GameArter player | The deployed page requested the frame after Play. Input through that embedded view was inconclusive. On the provider page, level 1 started with 20 HP and a 30-second timer. Space reduced 19 HP to 18 and then 17. Clicking the rock reduced 17 HP to 16. The timer reached Time Up and offered Retry. | Verify the embedded controls on a physical keyboard and touch screen. Repeat after any provider revision. |
| 2026-12-24 | doubloon-dig | Desktop in-app browser, live GameArter player | On island 1, Space changed gold from 0 to 1 and digging progress to 1%. Clicking the island changed gold to 2 and progress to 2%. No round length recorded. | Check embedded play and touch separately. Keep out of Quick rounds until a complete timed round is observed. |
| 2026-12-24 | udti-gaadi | Desktop Chrome, simulated thumbnail outage | Blocking the first image preserved the card size, name, link and favorite action. The image rendered again on a fresh page after the block was removed. | If reported on the live site, retry the artwork separately and check the provider image URL. |
| 2026-12-24 | udti-gaadi | Desktop Chrome, simulated provider outage | A blocked frame request left instructions and recovery controls available. On a fresh visit with the block removed, Play displayed a test button in the frame. | Check actual gameplay before making a live availability decision. |
| 2026-12-24 | udti-gaadi | Desktop Chrome, disposable withdrawal rehearsal | Withheld only in an isolated rebuild. The route, old feed, search result, control hints, recent link and saved card disappeared. The main candidate retained all 25 approvals. | Keep the production withdrawal list unchanged. Repeat the drill before release. |

## Review procedure

1. Open the canonical page in a clean session. Check the thumbnail separately, start the game and try an action beyond the title screen. A frame load event alone cannot confirm that play works.
2. Retry a transient issue on a fresh visit and, where possible, another device or network. Record the outcome. A failed image alone does not establish that a game is unavailable. Escalate any suitability concern for family review.
3. For a confirmed removal, follow [Phase 2.5](PHASED_PLAN.md) and the [withdrawal procedure](README.md). Add the slug to `src/data/withdrawn-games.json`, retain it during rollback, rebuild and verify all public surfaces and stale browser lists.
4. Before restoring a title, verify the provider version, age, family suitability, artwork, controls and actual play. Record new evidence. Rehearse a candidate without the withdrawal in an isolated build and test the direct route, directory, favorites and Play. Only lift the live withdrawal after that review passes.
5. Store a verified input as true in `src/data/play-tests.json` with the exact family review fingerprint and date. Use false only for a confirmed unsupported input and omit unknown inputs. A first round of at most 120 seconds with at least one confirmed gameplay input qualifies for Quick rounds. Record `firstRoundSeconds` only for a measured first round. Include `firstRoundMode` when the time applies to a particular mode. A changed fingerprint suppresses all old test labels until retested.
6. Run `npm test` to check current coverage and publication status, then build and run `npm run check:features`. The browser check exercises every published page using a simulated provider response. Repeat a live gameplay check for changed titles before recording new evidence.
