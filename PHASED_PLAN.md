# Joy Studio phased improvement plan

**Updated 25 December 2026** · Based on the 14 December project review and the 20 December release plan

### Implementation status on 25 December 2026

The owner expanded the earlier Family-only scope to three separate public sections. The local build now lists 128 games across 16 genres. Family retains 25 reviewed titles, Unrated adds 102 and Adults adds one behind an 18+ acknowledgement. The new sections have their own feeds, search, favorites and recommendations. The 103 added titles have local launch checks with a simulated provider. Live play observations still cover the 25 Family games only.

The [Phase 3 review](PHASE3_REVIEW.md) records the local changes, comparison data and test limits for catalog `9eb6193eb5c323df`. The current target uses the Vercel production hostname for canonical links. The earlier Cloudflare Pages proposal remains a hosting option. This candidate has not been deployed.

| Scope | Implemented and checked | Still open |
| --- | --- | --- |
| Phase 0 | 24 of 26 tasks. Publication rules, fixture isolation, static build and score exclusions are in place. | 0.2.2.2 dependency findings and 0.5.2.2 publisher, ads, privacy and physical controls. |
| Phase 1 | 18 tasks completed and 2 waived by the owner in the previous review. | Repeat the pinned build, headers and preview checks before release. |
| Phase 2 | 20 static tasks recorded in the previous review. Local link, outage and withdrawal checks repeated with Phase 3. | Recheck host capacity and the combined candidate on the pinned toolchain. Modules 2.6–2.8 remain deferred. |
| Phase 3 core | 24 of 26 tasks. Directory, search, recommendations, reviewed copy, favorites, recovery, fullscreen and responsive controls. | 3.5.1.2 screen-reader confirmation and 3.5.2.2 Lighthouse. See the verification limits in the review. |
| Phase 3 options | 20 of 24 tasks checked. All six modules have local implementations, including tested controls, quick rounds, Surprise me, recent games, favorites transfer, Arabic and local reports. | 3.7.1.2 physical controls, 3.7.2.2 volunteer test, 3.10.1.1 human translation review and 3.10.2.2 Arabic phone and desktop review. |
| Phases 4 and 5 | All 128 games keep scores inside the provider's games. | 4.1 needs a documented provider agreement, player mapping and cost decision. Require the backend checks before the pilot and a successful pilot before competition. |

### Previous milestones

**Discovery update on 23 December 2026.** The public selection now includes 25 of 128 games. Eight new GameArter imports and five previously withheld listings received individual reviews. The 12-card grid can offer a second full group even after one withdrawal. The original Phase 0 counts below are historical.

**Phase 2 static checks completed on 23 December 2026.** The [release record](PHASE2_REVIEW.md) covers 20 tasks in 2.1-2.5. Repeat these checks with the Phase 3 features. Backend modules 2.6-2.8 stay deferred.

**Phase 1 closed · 18 tasks completed, 2 waived.** [Phase 1 results](PHASE1_REVIEW.md) cover the dependency upgrade, static preview and rollback rehearsal.

**Phase 0 baseline · 24 of 26 tasks complete.** The initial preview included 12 individually reviewed listings from 120 imports. The original 120-game data remains intact. All 12 preview games were reachable from home. The [All games directory](#31-make-every-approved-game-reachable) was added in Phase 3.

### Implementation record for 23 December 2026

Phase 0 shipped on [Vercel](https://joy-studio-three.vercel.app/) at `91e34a7` with family catalog `7652318e8f05d36e`. No database migration was applied.

| Work | Evidence and remaining checks |
| --- | --- |
| 0.1–0.2 · Local checks | Node 26.13.1 and npm 12.2.3. A clean offline install, type checks, all 21 tests, static build, artifact check and scoreboard report returned 0. The tests include the original 13. The Windows test runner needed a temporary username fallback for `tsx`. The original audit endpoint was unreachable locally. Phase 1 recovered the reports in a clean environment. Keep 0.2.2.2 open while the new high findings are unresolved. |
| 0.3–0.4 · Publication | Family reviews are separate from the raw import. The release contains 27 files and both feeds agree with all 12 game routes. Dummy database settings produced the same revision. A mixed build including the old lab row, a draft, a withdrawal, a changed record and unreviewed games published only the eligible game. |
| 0.5 · Audience | The owner selected a family audience requiring a suitability review. Exclude 91 games without guidance, the 18+ casino title and 16 other titles pending review. The initial 12 include editorial reviews of descriptions, age guidance and controls. Verify actual play, ads, publisher permissions and lower-left controls on physical devices before public release. |
| 0.6 · Operations | Updated setup, withdrawal, rollback and optional score documentation. The development lab loaded the local game and demo leaderboard. The debugger logged one 100-point message from the game frame and the leaderboard stayed empty. |
| 1.2 and 1.4 · Static build | The default output has a root 404 page, no Worker, no score API or lab assets and zero Joy Studio score connections. The optional backend builds separately in `dist-backend/`. Hosting configuration and production response codes remain unverified. |
| 3.3–3.4 · Browser checks | At 320, 390, 768 and 1440 pixel viewport settings the supervision notice preceded Play with no horizontal overflow. Sheepdog Roundup opened its provider frame only after Play. Keyboard instructions worked. Saving a related card updated the home tab. Removing it restored focus and synchronized both tabs. |

The Phase 2 release includes the Phase 1 upgrade. The new audit succeeded in collecting results but still flags two high and five moderate packages. The separate Phase 0 provider and physical-device review remains open. See [setup and review steps](README.md) and [publication responsibilities](ARCHITECTURE.md#publication-and-rollback).

**Release target** — Make every approved game reachable, searchable and playable with $0 in additional hosting, tool and API fees for Joy Studio. Generate the arcade from the reviewed catalog in Git, serve static files on the existing Cloudflare Pages address and keep search and favorites in the browser. Provider-hosted games still require an internet connection.

## Recommended sequence

| Phase | Modules in scope | Suggested lead | Engineering days | Ready to start when |
| --- | --- | --- | ---: | --- |
| [0 · Release baseline](#phase-0--repair-the-release-baseline) | 0.1–0.6 · Fix checks, isolate fixtures and approve the catalog | Application engineer and product owner | 2–3 | Current working tree is available |
| [1 · Static preview](#phase-1--patch-the-build-and-preview-a-static-site) | 1.1–1.5 · Patch tools, separate server routes and test the output | Application engineer | 3–5 | Phase 0 passes |
| [2 · Release controls](#phase-2--verify-the-cost-and-recovery-controls) | 2.1–2.5 · Check capacity, outages, restoration and withdrawals | Release owner | 1–2 | Phase 1 preview is ready |
| [3 · Player experience](#phase-3--make-the-arcade-easier-to-find-and-use) | 3.1–3.5 · Directory, search, favorites, recovery and accessibility | Frontend engineer and editor | 4–7 | 0.4 and the audience decision in 0.5 are stable |
| [4 · Score pilot](#phase-4--deferred-score-connection-pilot) | 4.1–4.5 · One game in a test environment | Backend engineer and provider | 5–9 | Check feasibility first. Defer the pilot until 2.6–2.8 pass and costs are approved. |
| [5 · Competition](#phase-5--deferred-ranking-recovery-and-moderation) | 5.1–5.4 · Reliable rankings, moderation and limited rollout | Backend engineer and operations | 5–9 | Deferred pending a successful Phase 4 pilot |

**Original estimate** — 10–17 engineering days for one engineer familiar with the project, covering the required work in Phases 0–3. The first checkpoint is a passing Phase 0 build in 2–3 engineering days. Estimates exclude provider waiting time, unexpected migration work, a full rewrite of 120 descriptions, optional modules 3.6–3.11 and backend work. Estimate optional work separately before scheduling it. The pilot estimates also exclude 2.6–2.8.

**How to track work** — Each number adds one level. Phase 3 contains module 3.2, submodule 3.2.1 and task 3.2.1.1. Check the first task after completing the change and the second after recording the result. A module is complete when its submodules pass. A phase is complete when every required module and its exit checks pass. For each result, record the task ID, revision, observed result and any blocker in the release notes.

[Optional features](#optional-enhancements-after-the-essentials) · [Release gates](#release-gates) · [Test matrix](#regression-and-release-checklist) · [Cost and provider checks](#service-costs-and-limits)

## Optional enhancements after the essentials

These modules can ship independently after the core arcade. Start with 3.6 so players can open a game and return to the same place. Each proposal uses static content or local browser features and needs no Joy Studio login.

| Module | What players gain | First proof of value |
| --- | --- | --- |
| [3.6 · Return and share](#36-return-to-results-and-share-a-filtered-view) | Back restores the exact card. A copied link opens a genre and page. | Reopen page two without losing focus or sharing personal searches. |
| [3.7 · Control filters and collections](#37-find-games-by-controls-and-session-length) | Find touch or keyboard games and short rounds. | A player can finish a round with the advertised controls. |
| [3.8 · Surprise me](#38-pick-a-game-with-surprise-me) | Preview one eligible game within the current filters. | Pick again without repeating the last choice when alternatives exist. |
| [3.9 · Recent games and portable favorites](#39-reopen-recent-games-and-move-favorites) | Reopen a recent title or transfer saved picks locally. | Move a list between browsers without an account or upload. |
| [3.10 · Arabic interface](#310-pilot-an-arabic-interface) | Browse and use player help in a right-to-left layout. | An Arabic reader can find, save and open a game on a phone. |
| [3.11 · Availability reports](#311-track-and-report-unavailable-games) | Describe a problem without sharing private data. | An editor can reproduce the issue from a player-reviewed summary. |

## Release gates

- **Static arcade** — Complete 0.1–0.6, 1.1–1.5, 2.1–2.5 and 3.1–3.5. Repeat the [static release tests](#regression-and-release-checklist) against the final combined build. The default build is now static. Check host routing separately before publication.
- **Optional enhancements** — Test each selected module and rerun affected static tests. Leave it out of the release if its checks fail. The directory, discovery and favorites must remain usable.
- **Database and competition** — Check the provider contract before investing in the [deferred backend modules](#26-restrict-database-access). Require a documented player benefit, a verified operating limit, an independent shutdown option and passing backend tests. Keep scoring off if paid consumption cannot be prevented.

### Starting measurements from 14 December 2026

| Measure | Observed baseline | Target or decision |
| --- | --- | --- |
| HTML navigation | 37 of 120 games reachable from home, 83 unreachable | Every approved game reachable, no broken internal links |
| Search and discovery | 16 distinct genre labels in the source, none in the public index | Filter locally by title and genre without exposing raw provider data |
| Related games | 49 distinct destinations across 360 links | Increase coverage on the same fixture while keeping recommendations relevant |
| Device labels | All 120 records claim mobile and desktop support | Verify actual controls before offering input filters |
| Age guidance | 29 numeric values, 91 unknown | Preserve unknowns and review restricted games before publication |
| Score connections | 0 of 120 configured for Joy Studio | Keep the static arcade independent of score services |

The 14 December review measured a 27,587-byte discovery response, 4,599 bytes compressed locally. Use [ordinary links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) and [generate the sitemap at build time](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap). Reconsider [Pagefind](https://pagefind.app/) only if local filtering proves too slow. Use the approved set for release counts and retain the original 120-game fixture for comparisons.

## Phase 0 — Repair the release baseline

Review findings R1–R3, R5–R6 and R13. Start 0.1 and 0.5 together. Agree on the audience before finalizing the publication rules in 0.4.

[0.1 Type checks](#01-restore-type-checking) · [0.2 Local checks](#02-make-local-checks-reproducible) · [0.3 Fixtures](#03-isolate-development-games) · [0.4 Catalog](#04-publish-one-approved-catalog) · [0.5 Audience](#05-review-audience-and-player-controls) · [0.6 Instructions](#06-update-the-release-instructions)

### 0.1 Restore type checking

*Start here*

#### 0.1.1 Scope the scoreboard change

- [x] `0.1.1.1` Review the local route, page, leaderboard, score library and package changes together. Include `src/lib/score-support.ts`, `tests/score-support.test.ts`, `scripts/scoreboard-report.ts` and `SCOREBOARDS.md` in the review.
- [x] `0.1.1.2` Check the proposed file list against all imports and npm scripts in a clean copy. Keep unrelated local edits separate.

#### 0.1.2 Fix the test context

- [x] `0.1.2.1` In `tests/score-support.test.ts` replace the partial `APIContext` cast with a typed handler that takes only the needed fields, or construct a complete test context. Keep the route checked against Astro’s handler type.
- [x] `0.1.2.2` Run the unsupported-game test and `npm run check`. Require HTTP 409 before storage access and zero TS2352 errors, with no type suppression.

### 0.2 Make local checks reproducible

*After 0.1*

#### 0.2.1 Clean installation

- [x] `0.2.1.1` Select and pin a supported Node version compatible with the lockfile. Record the npm version and repeat these steps after the Phase 1 upgrade.
- [x] `0.2.1.2` Run `npm ci` in a clean copy without Supabase, Redis or webhook settings. Record the commit and any local changes included.

#### 0.2.2 Release checks

- [x] `0.2.2.1` Run `npm run check`, `npm test`, `npm run build` and `npm run scoreboard:report`. Keep these commands usable in optional CI.
- [ ] `0.2.2.2` Record exit codes, test counts and how many games support scores. Preserve all 13 baseline tests and block new high or critical audit findings while tracking existing ones in 1.1.

### 0.3 Isolate development games

*After 0.2*

#### 0.3.1 Development routes and assets

- [x] `0.3.1.1` Limit `test-game`, `public/demo-game.html`, the lab seed and `IframeDebugger.svelte` to development. Keep the lab playable locally.
- [x] `0.3.1.2` Inspect the production build for the lab route, demo HTML, debugger code and local frame URLs. Require zero matches.

#### 0.3.2 Previously seeded games

- [x] `0.3.2.1` Default imported titles to `provider_widget`. Prepare a narrow migration that unpublishes the known fixture by ID and fixture marker, preserves its history and flags browser-scored rows for review.
- [x] `0.3.2.2` Mock the old database response with the fixture still published. Verify the catalog excludes it without hiding a legitimate game. Defer database execution to 2.6.

### 0.4 Publish one approved catalog

*After 0.3*

#### 0.4.1 Select the source

- [x] `0.4.1.1` Make the static build read `src/data/gamearter-games.json` explicitly in `src/lib/catalog.ts`. Keep demo and database modes separate.
- [x] `0.4.1.2` Build with backend settings absent and again with dummy settings. The static slug set must match. A separately selected database mode must reject partial settings.

#### 0.4.2 Validate game records

- [x] `0.4.2.1` Enforce unique IDs and slugs, required text, approved HTTPS embed and thumbnail paths, and a consistent slug limit across SQL, discovery and favorites. Reconcile the current 80 and 150 character limits.
- [x] `0.4.2.2` Test duplicate slugs, missing art, invalid origins and the 500-entry boundary. Report the offending record without leaking private metadata.

#### 0.4.3 Generate one revision

- [x] `0.4.3.1` Filter drafts, fixtures, withdrawals and titles awaiting audience approval. Generate pages, home cards, related games, feeds and future indexes from the same versioned snapshot.
- [x] `0.4.3.2` Build a fixture containing one eligible game and one of each excluded kind. Compare generated slugs, frame URLs and discovery records to the approved list. Only the eligible game may appear.

### 0.5 Review audience and player controls

*Begin alongside 0.1 • Supply decisions to 0.4*

#### 0.5.1 Audience and age guidance

- [x] `0.5.1.1` Have the product owner document the intended audience. Review Royal 3-Card Casino first because its provider guidance is 18+. Treat the 91 missing age values as unknown.
- [x] `0.5.1.2` Check a direct URL, a home card, a recommendation and a saved selection. Keep pending or blocked titles out of all four and show applicable guidance before loading a restricted frame.

#### 0.5.2 Provider access and privacy

- [x] `0.5.2.1` Remove the pointer-blocking `game-brand-shield` from the game page and its CSS pending explicit provider approval. Retain narrow iframe permissions.
- [ ] `0.5.2.2` Test the lower-left controls on touch and desktop. Document provider requests, ads, local storage and privacy choices, including when to defer loading. Record the publisher decision in 0.6.

### 0.6 Update the release instructions

*After 0.4 and 0.5*

#### 0.6.1 Developer setup

- [x] `0.6.1.1` Align `README.md` and `ARCHITECTURE.md` with the chosen catalog mode, Node version, hydrated components, key scopes and current deployment assumptions. Remove the duplicate README heading.
- [x] `0.6.1.2` Follow the steps from a clean checkout. Confirm the bundled build needs no account credentials and the lab requires development mode.

#### 0.6.2 Support and publication

- [x] `0.6.2.1` Document import, approval, withdrawal and rollback responsibilities, provider contact and the evidence required before enabling a title. Keep credentials out of the record.
- [x] `0.6.2.2` Check `SCOREBOARDS.md` against the optional API tests. Explain why a signed-out POST can return 401 before an unsupported-game 409.

### Phase 0 completion

**Exit checks** — A clean checkout passes all four validation commands without storage credentials. Only approved records appear in generated output. The owner has recorded the audience and provider decisions, controls work on desktop and mobile, and unsupported games remain excluded from scoring.

**Rollback** — Restore the last approved catalog revision and rebuild after excluding withdrawals. Keep the lab unpublished. A failed refresh must leave the last working catalog available.

[Back to the plan](#recommended-sequence) · [Release tests](#regression-and-release-checklist)

## Phase 1 — Patch the build and preview a static site

**23 December 2026** · Astro 7.5.3, Tailwind 4.3.5 and 23 passing tests. The [release record](PHASE1_REVIEW.md) includes the audit comparison, owners, expiry, 10 HTTP checks and a browser comparison at three widths. The project owner waived 1.4.1.2 and 1.5.2.1 for Phase 1.

Review findings R4, R6 and R9. The 20 December lockfile audit recorded 15 affected package entries (1 critical, 8 high, 3 moderate and 3 low), including tooling and transitive packages. This is a historical comparison point. Recheck the resolved versions and application exposure.

[1.1 Audit](#11-review-dependencies) · [1.2 Static routes](#12-separate-the-static-site-from-the-backend) · [1.3 Upgrade](#13-upgrade-the-build-tools) · [1.4 Output](#14-verify-the-deployable-folder) · [1.5 Browser policies](#15-test-browser-policies)

### 1.1 Review dependencies

*After Phase 0*

#### 1.1.1 Establish exposure

- [x] `1.1.1.1` Save `npm audit --package-lock-only --ignore-scripts --json` with the local release record. Compare it with the dated baseline below.
- [x] `1.1.1.2` Trace every flagged package to development, build or request handling and document which input reaches it. Keep untrusted media out of the image optimizer.

#### 1.1.2 Plan compatible fixes

- [x] `1.1.2.1` Group Astro, Svelte, image tooling, Tailwind and any retained backend adapter by compatibility. Avoid forced major upgrades.
- [x] `1.1.2.2` Assign an owner, exposure assessment and expiry to each remaining exception. Reject the candidate if any reachable critical finding remains.

### 1.2 Separate the static site from the backend

*After 1.1*

#### 1.2.1 Static route discovery

- [x] `1.2.1.1` Create an [adapter-free static build](https://docs.astro.build/en/guides/integrations-guide/cloudflare/) in `astro.config.mjs`. Isolate `src/pages/api/` and the Cloudflare adapter in an opt-in backend target.
- [x] `1.2.1.2` Verify that score and webhook routes are absent from the static route list. Keep the optional backend handlers covered by their own tests.

#### 1.2.2 Game pages without APIs

- [x] `1.2.2.1` Render provider-managed score guidance in the static build. Exclude score fetches and server-only imports even when a fixture advertises score support.
- [x] `1.2.2.2` Open a supported test fixture in the static preview. Confirm zero calls to the disabled API and no empty competition panel. Keep the [static Pages deployment path](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/).

### 1.3 Upgrade the build tools

*After 1.2*

#### 1.3.1 Framework migration

- [x] `1.3.1.1` Use the [Astro 6](https://docs.astro.build/en/guides/upgrade-to/v6/) and [Astro 7](https://docs.astro.build/en/guides/upgrade-to/v7/) upgrade notes in sequence. Select compatible patched framework, Svelte, image and optional adapter versions. Review the [AVIF advisory](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) against the resolved lockfile.
- [x] `1.3.1.2` Repeat the clean install, type checks, tests, build and audit at each major step. Record the last passing revision before proceeding.

#### 1.3.2 Styles and interactions

- [x] `1.3.2.1` Migrate the legacy Tailwind integration to the [Vite integration](https://docs.astro.build/en/guides/styling/) or document a supported equivalent. Keep existing design tokens.
- [x] `1.3.2.2` Compare before-and-after home, game, favorite and joystick views at phone and desktop widths. Verify focus, card sizes and toolbar operation.

### 1.4 Verify the deployable folder

*After 1.3*

#### 1.4.1 Artifact inspection

- [x] `1.4.1.1` Scan a clean `dist/` for `_worker.js`, `_routes.json`, Functions, API handlers, demo files, server credentials and database client calls. Fail the static release on unexpected matches.
- **Waived** `1.4.1.2` Independent verification of Workers or Functions attached to static routes.

#### 1.4.2 Usable error pages

- [x] `1.4.2.1` Generate a [top-level 404 page](https://developers.cloudflare.com/pages/configuration/serving-pages/) with a working home link and a directory link once 3.1 ships.
- [x] `1.4.2.2` Request home, discovery JSON and a valid game on a static preview. Require 200 for each and true 404 responses for a removed game, random path and both disabled API routes.

### 1.5 Test browser policies

*After 1.4*

#### 1.5.1 Review resource origins

- [x] `1.5.1.1` List required scripts, styles, thumbnail hosts, frame sources, connections and allowed parent sites. Document each permission and its purpose.
- [x] `1.5.1.2` Add [Pages static headers](https://developers.cloudflare.com/pages/configuration/headers/) and a [report-only content security policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP#testing_your_policy). Review local diagnostics, referrer settings and content-type protection.

#### 1.5.2 Check real controls

- **Waived** `1.5.2.1` Live provider and device checks under the proposed headers. The browser results cover a simulated game frame.
- [x] `1.5.2.2` Resolve unexpected violations before enforcement. Retain the previous tested header set and verify that restoring it recovers the preview.

### Phase 1 completion

**Exit checks** — Repeat install, checks, tests and build on the patched stack. No known reachable critical issue ships. Record and time-limit any remaining high or critical exception. In a local static preview confirm that the homepage, discovery JSON and game paths resolve and missing API routes return 404. Rehearse a fallback to the previous approved artifact.

**Rollback** — Stop the rollout if previews break. Retain the last working static artifact and documented host settings. If a prior build needs a backend, keep the candidate offline until a safe static fallback is available.

[Back to the plan](#recommended-sequence) · [Release tests](#regression-and-release-checklist)

## Phase 2 — Verify the cost and recovery controls

Review findings R3 and R7–R9. The earlier output contained 163 files including `_worker.js` and `_routes.json`. Verify the deployable folder and the host configuration separately. **Only 2.1–2.5 are required for the static site.** Repeat them on the combined release candidate after Phase 3.

[2.1 Capacity](#21-check-cost-and-capacity) · [2.2 Network](#22-confirm-browsing-works-without-backend-services) · [2.3 Outages](#23-handle-unavailable-games-and-artwork) · [2.4 Restore](#24-rehearse-a-restore) · [2.5 Imports](#25-review-every-catalog-update)

**Deferred** · [2.6 Database](#26-restrict-database-access) · [2.7 API limits](#27-bound-optional-api-usage) · [2.8 Shutdown](#28-isolate-backend-failures)

### 2.1 Check cost and capacity

*After Phase 1*

#### 2.1.1 Build size

- [x] `2.1.1.1` Measure deployable file count, largest file and total bytes. Include generated directory and genre pages in the final run.
- [x] `2.1.1.2` Compare with rechecked host limits. Using the December baseline, stop above 20,000 files or 25 MiB per file. Record the failing path or count.

#### 2.1.2 Account usage

- [x] `2.1.2.1` Confirm the actual project, free plan, shared build usage, billing settings and absence of paid integrations against the [cost checklist](#service-costs-and-limits).
- [x] `2.1.2.2` Record remaining builds and reserve capacity for urgent withdrawals. Keep the candidate local when the allowance or cost cannot be verified.

### 2.2 Confirm browsing works without backend services

*After 2.1*

#### 2.2.1 Credential-free operation

- [x] `2.2.1.1` Build with Supabase, Redis and webhook settings absent. Block backend and hosted search traffic in a local browser test.
- [x] `2.2.1.2` Exercise home, discovery and favorites, then repeat with directory and search after 3.2. Require all applicable actions to work.

#### 2.2.2 Network evidence

- [x] `2.2.2.1` Record requests separately for the Joy Studio page and the provider frame. Annotate each external origin with its purpose.
- [x] `2.2.2.2` Require zero Joy Studio requests to scoring, database, hosted search, analytics or AI services. Investigate unapproved destinations before release.

### 2.3 Handle unavailable games and artwork

*After 2.2*

#### 2.3.1 Thumbnail failure

- [x] `2.3.1.1` Add a local placeholder that preserves card dimensions, title, accessible link and favorite button. Prevent repeated requests for a failed fallback.
- [x] `2.3.1.2` Block one thumbnail and then all thumbnails. Check both generated cards and cards created by discovery.

#### 2.3.2 Provider outage

- [x] `2.3.2.1` Block the frame provider locally. Keep instructions, back navigation and other games visible. Repeat with the recovery controls from 3.4.
- [x] `2.3.2.2` Restore access and manually play a known-good title. Record an observed game interaction separately from an iframe load event.

### 2.4 Rehearse a restore

*After 2.3*

#### 2.4.1 Keep a reproducible release

- [x] `2.4.1.1` Store the release identifier, lockfile, approved snapshot, removal list, host settings and matching static output locally.
- [x] `2.4.1.2` Record the review date, last successful build, bundle size and broken-link count. Verify that the record identifies a single build.

#### 2.4.2 Restore with a withdrawal

- [x] `2.4.2.1` Restore the last approved revision in a clean folder. Apply the latest removals before rebuilding, even when rolling back an older snapshot.
- [x] `2.4.2.2` Confirm that no withdrawn page or cached selection returns, all approved links resolve and no database is needed. Record elapsed restore time.

### 2.5 Review every catalog update

*After 0.4 • Repeat before publication*

#### 2.5.1 Compare imports

- [x] `2.5.1.1` Compare bundled JSON with `supabase/seed-gamearter.sql` locally. Separate provider changes from intentional editorial overrides and preserve decisions to unpublish.
- [x] `2.5.1.2` Review additions, removals, origin changes, redirects, controls and age changes. On an inconclusive timeout retain the prior approved record pending investigation.

#### 2.5.2 Rebuild and publish

- [x] `2.5.2.1` Generate all affected paths, JSON and recommendations under one revision. Repeat 2.1–2.4 on the final Phase 3 artifact and record the owner’s release decision.
- [x] `2.5.2.2` Search for a removed slug across output, sitemap, search results and restored lists. Require zero live references before publishing.

### Phase 2 completion

**Exit checks** — Publishable content can be produced without backend credentials. The asset inventory is within the checked limits. No metered route is needed for browsing or gameplay. Simulated provider failure leaves navigation usable. The restored snapshot respects all known removals.

**Rollback** — Stop new deployments at the budget limit. Keep the last approved static release and use a reviewed local rebuild for urgent withdrawals. If a later scoring pilot exceeds its allowance, turn off scoring independently.

[Back to the plan](#recommended-sequence) · [Release tests](#regression-and-release-checklist)

### Deferred prerequisites for database access or scoring

### 2.6 Restrict database access

*Deferred • Before any database rollout*

#### 2.6.1 Schema and seed

- [ ] `2.6.1.1` Apply the schema once in a disposable local database. Seed twice with an editorial change and an unpublished flag between runs. Exercise the fixture migration from 0.3.
- [ ] `2.6.1.2` Verify both changes survive and prior score history remains intact. Confirm the lab is unpublished and new games default to provider-managed scoring.

#### 2.6.2 Access boundaries

- [ ] `2.6.2.1` Limit public access to approved fields on published games. Give the build a scoped reader and reserve privileged credentials for authorized server operations.
- [ ] `2.6.2.2` Test anonymous, signed-in and service roles. Verify that public users cannot read raw provider metadata, operational fields or score history.

### 2.7 Bound optional API usage

*Deferred • After 2.6*

#### 2.7.1 Request limits

- [ ] `2.7.1.1` Replace full-table score lookups with one narrow published row by slug. Add separate quotas for reads, player submissions and provider traffic, with deadlines and payload limits.
- [ ] `2.7.1.2` Test missing authentication, oversized bodies, timeouts, duplicate requests and rate limits. Check 429 retry guidance and the optional API status matrix.

#### 2.7.2 Operating costs

- [ ] `2.7.2.1` Measure transfer, database growth, Redis commands, retries and recovery work under representative load. Count shared account usage separately.
- [ ] `2.7.2.2` Demonstrate a cutoff before paid consumption. Keep the pilot disabled if the limit cannot be enforced.

### 2.8 Isolate backend failures

*Deferred • After 2.7*

#### 2.8.1 Diagnostics

- [ ] `2.8.1.1` Replace raw exception logs with redacted request IDs, latency and failure categories. Define owners for availability, queue delays and rejected submissions.
- [ ] `2.8.1.2` Trigger a simulated outage with synthetic data. Check the diagnostic record for identifying fields, tokens and raw provider messages.

#### 2.8.2 Independent shutdown

- [ ] `2.8.2.1` Document key rotation, restore and a switch that disables the backend without rebuilding the catalog.
- [ ] `2.8.2.2` Rehearse the switch during a simulated quota or storage failure. Confirm that the static catalog, favorites and provider play remain available.

[Back to the plan](#recommended-sequence)

## Phase 3 — Make the arcade easier to find and use

Review findings R5 and R10–R12. **Modules 3.1–3.5 deliver the core experience.** Build the directory and search first, then verify favorites, playback and accessibility. Keep 3.6–3.11 independently selectable.

[3.1 Directory](#31-make-every-approved-game-reachable) · [3.2 Search](#32-improve-search-and-recommendations) · [3.3 Favorites](#33-keep-discovery-and-favorites-consistent) · [3.4 Player](#34-make-game-starts-and-restarts-predictable) · [3.5 Accessibility](#35-validate-the-player-experience)

**Optional** · [3.6 Return](#36-return-to-results-and-share-a-filtered-view) · [3.7 Controls](#37-find-games-by-controls-and-session-length) · [3.8 Surprise me](#38-pick-a-game-with-surprise-me) · [3.9 Saved lists](#39-reopen-recent-games-and-move-favorites) · [3.10 Arabic](#310-pilot-an-arabic-interface) · [3.11 Reports](#311-track-and-report-unavailable-games)

### 3.1 Make every approved game reachable

*After 0.4 and the audience decision in 0.5*

#### 3.1.1 Directory and pagination

- [x] `3.1.1.1` Add an “All games” link on home and game pages. Generate stable, paginated HTML lists and genre pages from the approved snapshot. Keep the separate “Discover 12 more” experience.
- [x] `3.1.1.2` Crawl from home with JavaScript off. Compare the visited slugs to the approved set. Test empty, 1, 12, 23, 24 and 25 game catalogs for missing or repeated cards.

#### 3.1.2 Search engine navigation

- [x] `3.1.2.1` Add unique titles, descriptions, canonical links and a generated sitemap. Use ordinary links for genres, page numbers, next and previous.
- [x] `3.1.2.2` Check every canonical URL and sitemap entry against a working approved page. Exclude empty pagination, duplicate filter views and withdrawn games.

### 3.2 Improve search and recommendations

*After 3.1*

#### 3.2.1 Local search

- [x] `3.2.1.1` Add reviewed genre labels to a versioned public index. Match title and genre locally with case and whitespace normalization. Include a clear action, a result count and a no-results message.
- [x] `3.2.1.2` Try a partial title, a combined genre and title, an empty query, no matches and an unavailable index. Ensure clearing restores the list and failed loading preserves HTML links.

#### 3.2.2 Relevant recommendations

- [x] `3.2.2.1` Update `src/lib/related-games.ts` to prioritize shared labels and vary tied results deterministically by source game. Exclude the current game, duplicates and unavailable titles.
- [x] `3.2.2.2` Compare distinct destinations and the most frequently suggested title on the same approved set. Improve on the current 49 destinations on the 120-game fixture while preserving relevance and zero broken links.

#### 3.2.3 Game descriptions

- [x] `3.2.3.1` Select the first 20 of the 105 templated descriptions by ambiguity, repetition and visibility. Verify the game objective and controls against approved information.
- [x] `3.2.3.2` Review each rewrite for accuracy and distinct wording. Record unresolved controls as unknown and check that the next import preserves the edits.

### 3.3 Keep discovery and favorites consistent

*After 0.4 • Integrate with 3.1 and 3.2*

#### 3.3.1 Shared catalog and saved state

- [x] `3.3.1.1` Use one validated catalog loader per page for search, discovery and favorites. Store a revision and slug lists instead of a complete catalog in session storage. Read existing favorites safely.
- [x] `3.3.1.2` Change the snapshot while an old session exists. Reject stale or blocked games, update counts, offer to clear unavailable favorites and preserve valid choices on a failed fetch.

#### 3.3.2 Discovery without repeats

- [x] `3.3.2.1` Keep the documented reload and focus behavior by default. Evaluate in-place replacement separately. When storage is denied, update in memory and explain how long choices last.
- [x] `3.3.2.2` For 120 eligible games, verify ten disjoint groups of 12 and no overlap across adjacent groups at rollover. With fewer than 24, hide the batch action and keep the directory usable.

#### 3.3.3 Favorite buttons on every card

- [x] `3.3.3.1` Share button behavior and styling across `GameCard.astro` and `src/scripts/game-card.ts`. Enable saving on game-page recommendations without requiring the home favorites section.
- [x] `3.3.3.2` Save a related game, confirm the change in another tab, then remove it using only the keyboard. Verify the count, focus, pressed state and visible icon after each step.

### 3.4 Make game starts and restarts predictable

*After 0.5 • Coordinate with 2.3*

#### 3.4.1 Before play

- [x] `3.4.1.1` Show reviewed controls, provider information and available age guidance before loading restricted content. Preserve these details when a scoreboard is shown.
- [x] `3.4.1.2` Open a direct game URL with and without guidance. Verify applicable restrictions before a frame request and provide readable instructions if the provider is unavailable.

#### 3.4.2 Recovery without losing progress

- [x] `3.4.2.1` Use neutral loading feedback until a supported readiness signal exists. Add “Game not starting?” with troubleshooting, retry and alternative titles.
- [x] `3.4.2.2` Warn before a restart. Confirm cancel preserves the original frame, retry reloads once, and help, favorite or score interactions never reset play.

#### 3.4.3 Fullscreen controls

- [x] `3.4.3.1` Keep a reachable exit action inside the fullscreen region and provide a fallback when fullscreen is denied.
- [x] `3.4.3.2` Try touch exit, keyboard exit, rotation and an unsupported browser. Restore focus and the correct button state without replacing the game.

### 3.5 Validate the player experience

*After 3.1–3.4*

#### 3.5.1 Keyboard, motion and screen readers

- [x] `3.5.1.1` Add visible focus to each joystick control, respect reduced motion on the logo and joystick, and label icon-only actions consistently.
- [ ] `3.5.1.2` Complete a search, favorite, play and return journey using keyboard only. Verify announcements with a screen reader and check focus after empty results, retry and removal.

#### 3.5.2 Responsive layout and performance

- [x] `3.5.2.1` Test 320, 390, 768 and 1440 CSS pixels, high zoom, long titles, touch and reduced motion. Check storage denial, multiple tabs and failed requests.
- [ ] `3.5.2.2` Run [Lighthouse locally](https://developer.chrome.com/docs/lighthouse/overview) under repeatable conditions. Compare host-page loading separately from provider time and explain changes from the 4,599-byte compressed discovery baseline.

### Phase 3 completion

**Exit checks** — Starting from home, every approved game is reachable through HTML links. Search and favorites survive recoverable failures, stale selections never restore a blocked title and discovery passes the no-repeat test. Record desktop and mobile play checks, accessibility results, link coverage and transfer size.

**Rollback** — Retain the original discovery entry point, make the new directory and ranking algorithm separately reversible, and keep existing favorites readable through a versioned migration.

[Back to the plan](#recommended-sequence) · [Release tests](#regression-and-release-checklist)

### Optional player features

### 3.6 Return to results and share a filtered view

*Optional • After 3.1–3.3*

#### 3.6.1 Return to the right card

- [x] `3.6.1.1` Keep genre, page and focused game in browser history. Restore the active search locally when a player comes back from a game.
- [x] `3.6.1.2` Open the last result on page two, play, then go Back. Restore the correct card and scroll position. If it disappeared, focus the nearest valid result or the directory heading.

#### 3.6.2 Share a collection

- [x] `3.6.2.1` Offer “Copy link” for a reviewed genre and page. Exclude free-text searches, favorites and personal history from the shared URL. Provide a selectable link if clipboard access fails.
- [x] `3.6.2.2` Open the link in a fresh browser. Verify the same approved collection, a sensible fallback for invalid page numbers and one canonical genre URL.

### 3.7 Find games by controls and session length

The [play and availability log](GAME_AVAILABILITY.md) records desktop gameplay for all 25 published titles. The keyboard filter covers 19 games and the mouse filter covers 22, with 16 in both. Five first rounds took two minutes or less. Sheepdog Roundup qualifies in Nonstop mode. Touch and gamepad support remain unverified.

*Optional • After 3.2*

#### 3.7.1 Verified control filters

- [x] `3.7.1.1` Start with a hand-tested sample. Label touch, keyboard, mouse or gamepad support only after verifying play. Distinguish unknown input support from an unsupported control.
- [ ] `3.7.1.2` Filter by touch and keyboard separately on real devices. Verify the chosen controls work beyond the title screen and that unlabeled games remain in All games.

#### 3.7.2 Editorial collections

- [x] `3.7.2.1` Build small collections such as “One hand on the keyboard” or “Quick rounds” from reviewed controls and observed round lengths. Record the test date for each selection.
- [ ] `3.7.2.2` Check each entry against its collection criteria. Have a volunteer reach a game from a collection without using search. Remove stale labels on a provider change.

### 3.8 Pick a game with Surprise me

*Optional • After 3.2 and 3.3*

#### 3.8.1 Selection rules

- [x] `3.8.1.1` Pick from the current eligible results only. Respect active filters, exclude the previous pick when possible and keep the discovery queue unchanged.
- [x] `3.8.1.2` Test zero, one and many matches. Explain when no other choice exists and verify pending, restricted or withdrawn games never enter the pool.

#### 3.8.2 Preview and choice

- [x] `3.8.2.1` Show a preview with controls, guidance, Play and Pick again. Wait for an explicit Play action before opening a game.
- [x] `3.8.2.2` Use the feature by keyboard and dismiss it. Restore focus to the trigger, preserve filters and confirm that previewing a suggestion never loads an iframe.

### 3.9 Reopen recent games and move favorites

*Optional • After 3.3*

#### 3.9.1 Recent games on this browser

- [x] `3.9.1.1` Offer an off-by-default list of up to ten distinct, eligible game links. Record only slugs after a deliberate play action. Explain that reopening a title does not restore provider progress.
- [x] `3.9.1.2` Test Clear, Off, blocked storage and withdrawal. Turning history off must stop writes and remove stored history without touching favorites.

#### 3.9.2 Portable favorites

- [x] `3.9.2.1` Export a versioned slug list locally. On import, validate size, format, duplicates and eligibility. Preview additions and skipped entries before merging.
- [x] `3.9.2.2` Round-trip favorites between two clean browser profiles. Confirm cancel, invalid input or a failed write preserves the original list and that no file is uploaded.

### 3.10 Pilot an Arabic interface

The interface, 25 Arabic gameplay hints and family guide are implemented. Human language review and device sign-off remain open.

*Optional • After 3.5*

#### 3.10.1 Translation scope

- [ ] `3.10.1.1` Prepare a hand-reviewed Arabic translation file for navigation, directory filters, favorite actions, loading states and player help. Label the language of provider content separately.
- [x] `3.10.1.2` Review plural counts, missing translations and mixed Arabic and English names. Switch languages on a game page without claiming the embedded game is translated.

#### 3.10.2 Right-to-left layout

- [x] `3.10.2.1` Set page language and direction per locale. Use logical spacing, mirror directional navigation and preserve the meaning of keyboard and game controls.
- [ ] `3.10.2.2` Have an Arabic reader complete browse, save, play and return on a phone and desktop. Check focus order, numbers, zoom and English fallback.

### 3.11 Track and report unavailable games

The [manual log](GAME_AVAILABILITY.md) distinguishes live checks from simulated outages and withdrawals. The report is copy-only. No support inbox was configured.

*Optional • After 2.5 and 3.4*

#### 3.11.1 Player feedback

- [x] `3.11.1.1` Add a “Report a problem” action with a selectable summary containing game title, public URL and issue category. Use an existing support channel only when configured.
- [x] `3.11.1.2` Preview the summary before any user-initiated handoff. Exclude tokens, stored history and account details. If no channel exists, leave the local copy action available.

#### 3.11.2 Editorial follow-up

- [x] `3.11.2.1` Keep a manual log of the slug, device, date, observed behavior and next check. Separate a failed thumbnail from a failed game or a confirmed withdrawal.
- [x] `3.11.2.2` Recheck a transient failure before changing availability. Feed confirmed removals into 2.5 and verify a restored title before listing it again.

[Back to the plan](#recommended-sequence)

## Phase 4 — Deferred score connection pilot

Review findings R13–R15. **Deferred.** Check the contract in 4.1 before committing backend effort. Only start pilot implementation after 2.6–2.8 and an explicit cost decision. Define player data rules in 4.4 before connecting sessions in 4.3.

[4.1 Contract](#41-confirm-one-provider-connection) · [4.2 Board rules](#42-define-comparable-rankings) · [4.3 Identity](#43-connect-sessions-and-provider-results) · [4.4 Privacy](#44-minimize-player-information) · [4.5 Pilot tests](#45-validate-the-pilot)

### 4.1 Confirm one provider connection

*Deferred • Check feasibility before spending on 2.6–2.8*

#### 4.1.1 Document the contract

- [ ] `4.1.1.1` Request documented scoring units, direction, modes, player binding, permitted display, result timing and delivery guarantees for one game.
- [ ] `4.1.1.2` Review sample completed runs against a provider test environment. If the contract or mapping is missing, leave the game on `provider_widget` and stop the pilot.

#### 4.1.2 Decide whether to proceed

- [ ] `4.1.2.1` Record the player benefit, responsible owner, operating limit, shutdown method and test environment. Budget database prerequisites separately.
- [ ] `4.1.2.2` Require a documented provider decision and passing 2.6–2.8 before accepting test events. Keep the public static site independent of the pilot.

### 4.2 Define comparable rankings

*After 4.1*

#### 4.2.1 Board identity

- [ ] `4.2.1.1` Define a board by game, mode, score source, units, precision, ranking direction and rules version. Include a season only when the game requires one.
- [ ] `4.2.1.2` Test timing and high-score examples with different units and modes. Require distinct boards for casual and verified runs.

#### 4.2.2 Rule changes

- [ ] `4.2.2.1` Save the board definition ID on each run and use it in Redis keys, reads and rebuild filters. Archive previous versions when eligibility changes.
- [ ] `4.2.2.2` Switch a test game from casual to verified. Rebuild both versions and confirm that historical scores retain their original classification.

### 4.3 Connect sessions and provider results

*After 4.2 and the data decisions in 4.4*

#### 4.3.1 Player identity

- [ ] `4.3.1.1` Provide accessible sign-in, expiry and reauthentication in the test environment. Derive the player from the authenticated session and approved provider mapping.
- [ ] `4.3.1.2` Test missing, mismatched and expired mappings. Deny the score safely and preserve the existing iframe when a session expires.

#### 4.3.2 Delivery and validation

- [ ] `4.3.2.1` Implement only the documented provider authentication and event format. Scope allowed games, freshness, retry rules and key rotation to that connection.
- [ ] `4.3.2.2` Reject invalid units and cross-game messages. If a separate browser-only adapter exists, check exact origin, frame source and message schema. Keep those scores casual and never infer a score from frame contents.

### 4.4 Minimize player information

*After 4.2 • Before collecting data*

#### 4.4.1 Public display

- [ ] `4.4.1.1` Specify required public fields. Replace raw account UUIDs with board-scoped identifiers or rank keys. Separate mutable display names from immutable score facts.
- [ ] `4.4.1.2` Inspect the rendered board and API response for private identifiers, raw provider payloads or profile fields outside the approved set.

#### 4.4.2 Retention and support

- [ ] `4.4.2.1` Define retention, correction, deletion or anonymization, naming rules, reporting and moderator responsibilities. Resolve conflicts with immutable audit data before inviting players.
- [ ] `4.4.2.2` Exercise a name change and account removal using synthetic data. Verify the public result, preserved ranking rules and authorized operator record.

### 4.5 Validate the pilot

*After 4.3 and 4.4*

#### 4.5.1 End-to-end results

- [ ] `4.5.1.1` Complete better, worse and equal runs for two test players. Compare provider samples, saved facts and displayed personal bests.
- [ ] `4.5.1.2` Replay the same run and send a conflicting duplicate. Check that no extra score is created, a conflicting result is rejected and unrelated titles remain unsupported.

#### 4.5.2 Failure and interruption

- [ ] `4.5.2.1` Exercise expired sessions, out-of-range values, delayed responses and a disabled connection. Ensure an older request cannot clear a newer loading state.
- [ ] `4.5.2.2` Disable the adapter and restore provider-managed guidance. Confirm ordinary play continues and no test scores reach public boards.

### Phase 4 completion

**Exit checks** — At least one documented end-to-end pilot produces expected results for two players across better, worse and equal scores. No unrelated title accepts the pilot's results. No casual score appears in a verified board. Public responses omit account identifiers. Both a rejected connection and a disabled connection leave gameplay available.

**Rollback** — Disable the adapter and score source, rebuild the affected page and retain audit history. Return the UI to its provider-managed explanation. No pilot data is promoted automatically.

[Back to the plan](#recommended-sequence) · [Release tests](#regression-and-release-checklist)

## Phase 5 — Deferred ranking recovery and moderation

Review findings R14–R16. **Deferred.** Complete these modules before public competition. Reassess storage growth, retries and moderation costs before enabling a board.

[5.1 Retries](#51-make-retries-safe) · [5.2 Repair](#52-recover-rankings-after-an-outage) · [5.3 Rebuilds](#53-rebuild-rankings-consistently) · [5.4 Moderation](#54-moderate-scores-and-control-rollout)

### 5.1 Make retries safe

*Deferred • After the Phase 4 pilot and a fresh cost review*

#### 5.1.1 Identify each submission

- [ ] `5.1.1.1` Scope browser submission IDs to the player and board. Deduplicate provider runs under the contract’s uniqueness rules.
- [ ] `5.1.1.2` Send an identical request twice, then change the payload under the same ID. Require the original result for a retry and a conflict for a changed request.

#### 5.1.2 Persist pending work

- [ ] `5.1.2.1` Write the accepted score or moderation action and its pending ranking job in one database transaction. Track attempts and outcome by event ID.
- [ ] `5.1.2.2` Interrupt processing after persistence. Verify a pending job survives and the client sees a pending result. Roll back a failed transaction without leaving an orphan job.

### 5.2 Recover rankings after an outage

*After 5.1*

#### 5.2.1 Automatic repair

- [ ] `5.2.1.1` Retry pending jobs with bounded backoff. Recompute the player’s eligible best after a score, flag or reversal. Quarantine repeated failures for operator review.
- [ ] `5.2.1.2` Stop Redis during a test run, accept events, then restore it. Compare recovered rankings with database history and confirm retries do not duplicate facts.

#### 5.2.2 Stale boards

- [ ] `5.2.2.1` Set a recovery target from staging measurements. Track the oldest pending job, failed jobs and divergence by board.
- [ ] `5.2.2.2` Delay processing past the agreed target. Display a temporary status, notify the responsible operator through the configured test channel and verify that the warning clears on recovery.

### 5.3 Rebuild rankings consistently

*After 5.2*

#### 5.3.1 One ranking rule

- [ ] `5.3.1.1` Define a deterministic tie rule for equal personal bests and equal scores across players. Use identical eligibility, precision and ordering for live updates, demos and rebuilds.
- [ ] `5.3.1.2` Shuffle the same history and compare rankings and retained display data. Cover ascending and descending boards, empty boards, flagged runs and more than 100 players.

#### 5.3.2 Safe replacement

- [ ] `5.3.2.1` Aggregate eligible history in bounded batches. Populate temporary ranking and metadata keys, then compare them with database truth under a write lock or with replay of later events.
- [ ] `5.3.2.2` Interrupt the rebuild and submit a concurrent update. Replace the active generation only after validation. Verify that the last good board survives failure and no accepted update disappears.

### 5.4 Moderate scores and control rollout

*After 5.3*

#### 5.4.1 Reports and moderation

- [ ] `5.4.1.1` Restrict review, flag and reversal actions to authorized operators. Record the actor, reason, time and outcome. Provide a player reporting path.
- [ ] `5.4.1.2` Flag a leading run and restore the next eligible best. Reverse the action and check the original rank returns. Reject unauthorized actions without changing standings.

#### 5.4.2 One-game rollout

- [ ] `5.4.2.1` Limit the first rollout to one approved game. Compare its top 100 entries, display data and pending job count against database truth before considering another.
- [ ] `5.4.2.2` Rehearse turning off submissions and hiding a stale board. Preserve accepted runs and jobs, verify uninterrupted gameplay and require a successful reconciliation before reopening.

### Phase 5 completion

**Exit checks** — Simulate a ranking outage, recover without duplicate facts and compare the board with database history. Flag a leading score and restore the next best, then undo the flag. Include empty boards, equal scores, over 100 players, multiple history pages and writes during rebuild. Verify that an interrupted rebuild leaves the last valid board available and that no accepted scores disappear after recovery.

**Rollback** — Disable new submissions, mark rankings temporarily unavailable if stale, keep audit rows and pending jobs, and recover to a validated board generation before reopening. Gameplay remains independent.

[Back to the plan](#recommended-sequence) · [Release tests](#regression-and-release-checklist)

## Regression and release checklist

Repeat all applicable tests on the same candidate. For the static release, skip the optional API, deferred backend, pilot and competition rows. For each included optional module, also run its task checks.

| Scenario | Expected outcome | First required |
| --- | --- | --- |
| Clean install and validation | Local type checks, tests, build and catalog comparison pass. Audit findings are documented. | Phase 0 |
| Old lab fixture, draft or withdrawn title in a sample catalog | Discovery succeeds. No lab page, draft, withdrawn record or demo HTML is published. | Phase 0 |
| Approved publication list | Directory, JSON and paths match the approved set. Homepage selections and recommendations include only approved titles. | Phases 0 and 3 |
| Static preview without storage keys | Pages resolve with expected headers. Missing routes and disabled API endpoints return 404. No Worker, server binding or credential is needed. | Phase 1 |
| Build count, output size and external requests | Verify account allowance, file limits and no calls to metered services. Retain a local artifact if the account cannot be checked. | Phase 2 |
| Provider or artwork offline | Directory, search, fallback art, instructions and links remain usable. No claim that a hosted game runs offline. | Phases 2–3 |
| JavaScript off or search index unavailable | Every eligible title is reachable by HTML link. Discovery does not replace working cards with an empty list. | Phase 3 |
| Trial of a selected optional feature | Both the normal journey and the failure case pass. Existing discovery, favorite lists and playback still work. | Selected modules 3.6–3.11 |
| Optional API tests with dynamic routes explicitly enabled | Unsupported GET returns 409, unknown slug 404, signed-out score POST 401 and unconfigured JSON webhook 503. | Deferred backend |
| Database permissions and service failure | Public access restricted, one-row lookup, redacted logs, bounded retries and verified cutoff before paid use. | Deferred backend |
| Storage denied, old revision, long names and keyboard navigation | Browsing continues, focus is visible and removed content is excluded. | Phase 3 |
| Verified and casual runs, duplicate delivery, expired session | Separate populations, one fact per accepted submission and no iframe replacement. | Phase 4 |

## Service costs and limits

**Reference snapshot from 20 December 2026.** The amounts below were recorded for the original plan. Recheck vendor terms, account settings, shared usage, billing and publisher agreements before a release. The $0 target assumes existing hardware, internet access and developer time. Account-specific fees, live response headers and long-term service availability remain unverified.

| Service | Published terms and risk | Decision for the $0 release |
| --- | --- | --- |
| [Cloudflare Pages](https://developers.cloudflare.com/pages/functions/pricing/) | Requests served solely as static assets are free and unlimited. [Free limits](https://developers.cloudflare.com/pages/platform/limits/) include 500 builds per month, 20,000 files per site and 25 MiB per file. Preview builds also need headroom. | Use the existing Pages address and a static output directory. Check actual shared build usage. Keep an approved build available locally if publishing pauses. |
| [Workers and Pages Functions](https://developers.cloudflare.com/workers/platform/pricing/) | The Workers Free allowance is 100,000 requests per day shared with Pages Functions and 10 ms CPU per invocation. [Routing](https://developers.cloudflare.com/pages/functions/routing/) can make a request invoke a function. | Exclude all server routes from the public static build. Revisit Workers only for a justified server feature. Never depend on a paid fallback. |
| [Supabase](https://supabase.com/pricing) | Free includes two active projects, 500 MB database size per project, 5 GB egress and 50,000 monthly active users. Inactive free projects can pause after a week. | Use the reviewed JSON snapshot. Require no database or Auth credential for publishing, browsing or playing. Keep database testing local or deferred. |
| [Upstash Redis](https://upstash.com/pricing/redis) | The Free offer lists 250 MB, 10 GB monthly bandwidth and 500,000 commands per month. Its FAQ says adding a card upgrades the database to pay-as-you-go and paid tiers do not inherit the free allowance. | Omit Redis entirely. Do not create a database or add payment details for this release. Count commands, retries and rebuilds separately from visits if scoring is reconsidered. |
| [GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | Standard hosted runners are free in public repositories. Private usage depends on included compute and storage. Larger runners and overages can cost money. | Run validation locally by default. Keep the repository's intended visibility. Only use hosted automation after checking plan, shared usage, runner size, retention and enforced spending controls. |
| [GameArter](https://www.gamearter.com/partners) | The publisher guide describes a free catalog API without a key. Games run in its iframe. Ads, withdrawals, age rules and changes to terms remain dependencies. | Import only approved metadata. Build from an approved local catalog. Do not mirror game files or forecast revenue. See the provider checks below. |
| [Browser storage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) | Local storage is per origin and can be blocked or cleared. Private sessions can discard data. A hostname change can strand favorites. | Keep the current origin where possible. Provide optional local export and import of validated slugs instead of requiring account sync. |

### Conditions for a free release

1. **Check the actual account.** Confirm the intended project, plan and usage in its dashboard. Verify no paid feature, usage-based resource, storage service or billing upgrade is necessary. If verification fails, keep the candidate local. Leave unrelated subscriptions unchanged.
2. **Set a release budget.** As an internal warning, pause nonessential hosted previews at 400 of 500 monthly builds on Pages Free. Reserve headroom for fixes and withdrawals. This threshold is a proposed operating choice. It does not cap vendor billing. Use local checks when the remaining allowance is unknown.
3. **Confirm the provider conditions.** The [website integration guide](https://www.gamearter.com/partners) describes root `ads.txt` records for ad-supported embeds. No `ads.txt` appeared in the inspected local output. Confirm the current requirements and authorized seller relationships for the actual hostname before publishing records. Verify eligibility and consent against the [terms](https://www.gamearter.com/terms-of-use) and [privacy policy](https://www.gamearter.com/privacy-policy). The [previous revenue-sharing program ended](https://www.gamearter.com/blog/conclusion-of-the-gamearter-for-partners-service). Assume zero revenue in the budget.
4. **Plan for withdrawal and outages.** Review provider changes before refreshing the local snapshot. A confirmed withdrawn game must disappear from direct routes, the directory, JSON, recommendations and restored selections. A timeout is inconclusive. Keep the last approved catalog during a transient outage, make failed play clear and remove withdrawn titles even during rollback. If the provider discontinues service, retain the site and replace the affected content only with separately permitted games.

Repeat the vendor and account checks before any provider, plan or deployment change. Keep a dated record of measured use, outstanding risks and tested fallbacks. If a free feature later requires payment, disable it and retain the last working alternative.

[Back to the plan](#recommended-sequence)
