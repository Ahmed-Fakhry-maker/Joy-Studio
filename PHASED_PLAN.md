# Joy Studio phased improvement plan

Updated 20 December 2026 · Based on the 14 December project review · [Service costs and limits](#service-costs-and-limits) · [Release tests](#regression-and-release-checklist)

## Recommended sequence

**Target $0 in additional hosting, tool and API fees for the arcade.** Keep the catalog in the repository, generate a static site with Astro, serve it on the existing Cloudflare Pages address and run search in the browser. Keep account creation, synced profiles, Joy Studio leaderboards and hosted automation outside the required path. No new paid service, trial, AI subscription or custom domain is needed for these improvements.

This is a research plan. The current build still emits a Worker. The static release described below has not been built or deployed. The budget assumes existing hardware, internet access and developer time. Published allowances were checked on 20 December 2026. Account plans, payment methods, existing charges, shared usage, live response headers and publisher-specific agreements have not been verified. No service can guarantee permanent free access or uninterrupted play.

| Phase | Deliverable | Suggested lead | Engineering days | Dependency |
| --- | --- | --- | --- | --- |
| 0 | Passing local checks, safe publication and provider review | Application engineer and product owner | 2–3 | Current working tree |
| 1 | Patched build tools and static Pages preview | Application engineer | 3–5 | Phase 0 |
| 2 | Cost checks, recovery and publication controls | Release owner | 1–2 | Phase 1 output |
| 3 | Directory, search, saved games and accessible play | Frontend engineer and editor | 4–7 | Phase 0 catalog contract |
| 4, deferred | One score connection in a test environment | Backend engineer and provider | 5–9 | Documented score contract and separate cost review |
| 5, deferred | Recovery, moderation and controlled scoring launch | Backend engineer and operations | 5–9 | Phase 4 pilot |

**Estimate for the static release** — 10–17 engineering days for one engineer familiar with the project. Phase 3 can start after the catalog contract is stable. This narrows the earlier estimate by deferring database and API work. It excludes a full rewrite of 120 descriptions, provider waiting time and unexpected migration work. The optional scoring estimates exclude the deferred backend prerequisites in Phase 2. They carry no $0 operating guarantee.

### Highest-value enhancements

| Priority | Enhancement | Free implementation | What must still work if it fails |
| --- | --- | --- | --- |
| 1 | Let players reach every game | Link a static directory from home. Generate paginated lists, genre pages, canonical links and a sitemap from one approved snapshot. | With JavaScript disabled, HTML links reach every approved game. |
| 2 | Search by title and genre | Filter a minimal local index in the browser. All 120 games have genres across 16 distinct labels. No external search requests. | If the index fails, the directory and existing cards remain usable. |
| 3 | Improve discovery and favorites | Share one catalog loader, retain slugs and a revision, and support keyboard use on all cards. Offer voluntary local history with Clear and Off controls. | With storage blocked or cleared, in-memory choices work for the page and the UI states the limitation. |
| 4 | Help users recover from a failed game | Show approved controls, age guidance, a retry action and other titles. Provide a local fallback for unavailable artwork. | An unavailable provider leaves the catalog and instructions usable. Its games still require its network and player. |
| 5 | Improve recommendations, copy and accessibility | Balance recommendations across eligible titles. Start with 20 hand-edited descriptions. Test keyboard, reduced motion, zoom and touch locally. | Keep deterministic related links and plain instructions available without analytics or a translation API. |

Only **37 of 120** pages were reachable through the original static links. The current discovery JSON is 27,587 bytes, or 4,599 bytes with local gzip. It omits genres, so add reviewed labels to a versioned public projection or a separate small index. Keep raw provider metadata private. Use [ordinary links that crawlers can follow](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) and [generate the sitemap at build time](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap). Reconsider [Pagefind](https://pagefind.app/) only if measurements show browser filtering is too slow.

## Service costs and limits

The following are vendor terms and engineering choices. Each owner should recheck the linked pages before enabling a service or changing a plan.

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

## Release gates

- **Static arcade** — complete Phases 0–3 and the static test rows below. Browsing, search, recommendations and local favorites must work with no backend credentials, metered routes or third-party search. Provider gameplay still needs internet access.
- **Database or scoring features** — deferred. Require evidence of user benefit, a documented provider contract where applicable, measured usage, a hard stop before paid consumption, a way to disable the feature independently, and the backend tests below. If free usage cannot be enforced, keep the feature off.

## Phase 0 — Repair the release baseline

Addresses R1–R3, R5–R6 and the initial decision in R13.

### Work in order

- [ ] **0.1 Preserve the complete change set.** Review the existing local edits together with `src/lib/score-support.ts`, `scripts/scoreboard-report.ts`, `tests/score-support.test.ts` and `SCOREBOARDS.md`. Make the test call a typed handler that consumes just the required context, or construct a full test context. Keep the route itself checked against Astro's handler type. Avoid suppressing TS2352.
- [ ] **0.2 Establish local validation.** Choose a supported Node version and verify a fresh `npm ci`. Run type checks, tests, the production build, the scoreboard report and a lockfile audit. Record the results against the release commit. Keep the same commands usable by optional CI. Block new high and critical findings while triaging the existing ones.
- [ ] **0.3 Separate fixtures.** Keep the demo game, debugger and lab seed in development only. Default new titles to `provider_widget`. Before enabling any database, unpublish the known lab fixture by ID and fixture marker, preserve its history and review existing browser-scored rows.
- [ ] **0.4 Centralize publication.** Make the static release explicitly choose the bundled snapshot, regardless of ambient database settings. Validate origins and fields, exclude unpublished entries and fixtures, and generate every page, recommendation, feed and index from one revision. A future database mode must fail on partial configuration. Never silently fall back to a different catalog.
- [ ] **0.5 Close immediate player risks.** Remove the pointer-blocking overlay pending provider approval. Document the publisher program, player controls, privacy choices and intended audience. Review the 18+ title first. Keep it out of general recommendations until that review is complete. Apply the same decision on direct links, static pages, related cards and restored lists. Treat missing guidance as unknown.
- [ ] **0.6 Update the runbook.** Document the selected catalog mode, key scopes, publication process, scoreboard status codes and actual runtime assumptions. Remove the duplicate README heading. Record the provider contact and required integration evidence without storing credentials in documentation.

### Exit checks

1. A fresh checkout passes `npm run check`, `npm test`, `npm run build` and `npm run scoreboard:report` without storage credentials. Preserve all 13 existing tests. Add a bundled publication test and mock the old database fixture regression.
2. Confirm a mixed catalog containing a draft, a development fixture and an approved game publishes only the approved record. Check the current 500-entry discovery constraint before any catalog expansion. Leave live database setup out of the static release.
3. Compare every generated slug, iframe URL and discovery entry to the approved list. The initial baseline is 120. Make expected counts follow the curated list if products are removed. Invalid origins fail with a clear build diagnostic.
4. An owner records the audience and provider decision. A user can access provider controls on desktop and mobile. All unsupported games remain excluded from Joy Studio scoring.

**Rollback** — restore the last approved catalog revision and rebuild after excluding withdrawals. Keep the lab unpublished. A failed refresh must leave the last working catalog available.

## Phase 1 — Patch the build and preview a static site

Addresses R4, R6 and R9. The 20 December read-only npm lockfile audit still reports 15 affected packages, comprising 1 critical, 8 high, 3 moderate and 3 low. This count includes tooling and transitive packages. The critical advisory depends on unsafe image processing. No exploitation was established.

- [ ] **1.1 Classify the audit findings.** Save `npm audit --package-lock-only --ignore-scripts --json` with the local release record. Trace the affected packages separately for development, build and runtime. Record each remaining exception with an owner, exposure assessment and expiry. Keep untrusted media away from the optimizer while patching. Avoid forced major updates.
- [ ] **1.2 Produce genuinely static output.** The existing `astro.config.mjs` selects static output but also loads the Cloudflare adapter. The score and webhook endpoints under `src/pages/api/` require a server. Separate them from static route discovery, keeping backend code available for a future pilot. Exclude the adapter from the static build and ensure no score-enabled page references a disabled endpoint. [Astro does not require an adapter for static output](https://docs.astro.build/en/guides/integrations-guide/cloudflare/). The current adapter targets Workers. Plain HTML can still use [Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/).
- [ ] **1.3 Upgrade in reviewable steps.** Follow the [Astro 6](https://docs.astro.build/en/guides/upgrade-to/v6/) and [Astro 7](https://docs.astro.build/en/guides/upgrade-to/v7/) guidance. Choose a patched release and compatible Svelte, Cloudflare and image tooling. The [AVIF fix begins at Astro 7.2.8](https://github.com/advisories/GHSA-26w7-cxv4-gfx2). Check every advisory again after resolving the lockfile. Replace the legacy Tailwind integration with the [supported Vite integration](https://docs.astro.build/en/guides/styling/), or retain equivalent CSS with documented build support. Compare before-and-after styling.
- [ ] **1.4 Check what would ship.** Inspect a fresh output directory for `_worker.js`, Functions, API handlers, development assets, secrets and external database calls. Fail the release if any are present. Include a [top-level 404 page](https://developers.cloudflare.com/pages/configuration/serving-pages/) so unknown paths cannot silently return the homepage. Check that the host does not separately attach Functions or a Worker to the static routes.
- [ ] **1.5 Test browser policies.** Inventory inline scripts, approved frames, thumbnails and connections. Use [Pages static headers](https://developers.cloudflare.com/pages/configuration/headers/) and start with a [report-only CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP#testing_your_policy). Inspect local browser diagnostics without a paid reporting endpoint. Test fullscreen, gamepad, storage and provider controls before enforcement. If dynamic functions return later, configure their response headers separately.

**Exit checks** — repeat install, checks, tests and build on the patched stack. No known reachable critical issue ships. Record and time-limit any remaining high or critical exception. In a local static preview confirm that the homepage, discovery JSON and game paths resolve and missing API routes return 404. Rehearse a fallback to the previous approved artifact.

**Rollback** — stop the rollout if previews break. Retain the last working static artifact and documented host settings. If a prior build needs a backend, keep the candidate offline until a safe static fallback is available.

## Phase 2 — Verify the cost and recovery controls

Addresses R3 and R7–R9. The current `dist` contains 163 files, including `_worker.js` and `_routes.json`. Its catch-all invocation rule excludes common static paths but still sends other paths to the Worker. A small output alone does not prove that serving it is free.

### Required for the static release

- [ ] **2.1 Check limits locally.** Measure the actual deployable folder after the migration. Reject files above 25 MiB or more than 20,000 files on the reviewed Pages Free plan. Check build headroom separately. Keep the output portable across ordinary static hosts.
- [ ] **2.2 Verify zero backend usage.** Run with Supabase, Redis and webhook variables absent. Test the built site with backend requests blocked. Using browser network logs, confirm that search, discovery and favorites do not call scoring, database, hosted search, analytics or AI services. Verify that visitors only contact approved external hosts for documented purposes.
- [ ] **2.3 Exercise failure paths.** Block the provider in a local test and check that cards have readable names, missing artwork has a fallback and player help is visible. Then check a known-good title with provider access. Distinguish a successful iframe load from verified gameplay.
- [ ] **2.4 Rehearse a restore.** Store the lockfile, approved snapshot, release identifier, static output and removal list locally. Verify a restore with no remote database. Record the last successful build, failed link count, bundle size and review date.
- [ ] **2.5 Validate every catalog update.** Compare SQL seed tuples with the bundled JSON locally. Review removals, changed origins, age guidance and redirects. Rebuild all affected routes and expire saved selections by revision. Confirm that no removed slug remains in search or navigation.

### Deferred prerequisites for database access or scoring

Only complete the following before enabling their associated services. These steps are outside the static estimate.

- **Schema and permissions.** In a local disposable database, apply the schema once and seed twice with an editorial change and unpublished flag between runs. Verify both survive. Restrict publicly readable columns and rows, isolate elevated credentials and test anonymous, signed-in and server access.
- **API cost controls.** Use one published row per lookup. Retain payload limits, add authentication, separate quotas, timeouts and idempotency. Measure data transfer, database size, Redis commands per read and write, retries, rebuilds and peak traffic. Check account-wide capacity before the pilot. Leave it disabled if paid usage cannot be prevented.
- **Failure handling.** Redact identities and credentials from logs. Test restore, rotation and an independent scoring disable switch. Require static gameplay to stay available if the optional backend pauses or exhausts its quota.

**Exit checks** — publishable content can be produced without backend credentials. The asset inventory is within the checked limits. No metered route is needed for browsing or gameplay. Simulated provider failure leaves navigation usable. The restored snapshot respects all known removals.

**Rollback** — stop new deployments at the budget limit. Keep the last approved static release and use a reviewed local rebuild for urgent withdrawals. If a later scoring pilot exceeds its allowance, turn off scoring independently.

## Phase 3 — Make the arcade easier to find and use

Addresses R5, R10–R12. Separate the directory, storage and player changes so each can be tested independently.

- [ ] **3.1 Publish a linked directory.** Add a visible “All games” link and static pagination, plus category links based on reviewed metadata. Keep 12-card random discovery as a separate path. Generate canonical URLs, a sitemap and unique metadata from the same snapshot. Provide a usable empty state and anticipate fewer than 24 eligible games.
- [ ] **3.2 Improve search and recommendations.** Wire a native search input and genre filter to a curated local index. Provide a clear button, accessible result count and no-results state. Rebalance related games using shared labels and deterministic tie-breaking. Compare unique recommendation destinations before and after. Rewrite 20 of the 105 templated descriptions first, focusing on verified objectives and controls.
- [ ] **3.3 Repair cross-page behavior.** Share a single catalog request, validation and revision. Store only valid slug lists when practical. Ignore removed slugs and offer to clear unavailable favorites. Make favorite toggles work on game-page recommendations. Consolidate card styles and share the accessible content contract. Evaluate in-place discovery with the same focus, history and storage behavior before changing the current documented reload.
- [ ] **3.4 Improve playback recovery.** Explain provider and age guidance before loading restricted content. Add a visible “Game not starting?” action with retry and alternatives. Keep progress warnings ahead of reload. Provide an exit control in fullscreen where needed. Preserve the same iframe during score, favorite and help interactions.
- [ ] **3.5 Measure the experience.** Test at 320, 390, 768 and 1440 CSS pixels, with keyboard-only use, reduced motion, high zoom and touch. Make each joystick button's focus visible and stop optional logo motion when requested. Test storage denial, stale sessions, failed requests and multi-tab favorites. Measure the host page separately from game-provider loading. Run [Lighthouse locally](https://developer.chrome.com/docs/lighthouse/overview) for a repeatable baseline. Inspect focus and actual play manually. Automated scores alone cannot verify accessibility or provider compatibility.

**Exit checks** — every eligible game is reachable through HTML links from home, all related links resolve, and no blocked game reappears from stored state. The initial baseline is 37 of 120 reachable and 49 distinct related destinations. For the current 120-game test set, ten groups of 12 cover all games without repeats before the first cycle completes. Check desktop and mobile playback on representative titles. Measure discovery transfer against the current 4,599 gzip bytes and explain any major increase.

**Rollback** — retain the original discovery entry point, make the new directory and ranking algorithm separately reversible, and keep existing favorites readable through a versioned migration.

## Phase 4 — Deferred score connection pilot

Addresses R13–R15. Start only after the deferred Phase 2 prerequisites and an explicit operating-cost decision. No imported game is configured for Joy Studio scores. An iframe or free catalog API alone does not provide a verified score feed. Leave all other titles unchanged.

- [ ] **4.1 Confirm the contract first.** Obtain documented scoring units, direction, modes, player binding, delivery guarantees and permitted display. Require sample completed runs and a provider test environment. If none is available, stop the competitive track and invest the capacity in the catalog.
- [ ] **4.2 Separate board definitions.** Persist game ID, mode, source, rules version, units, precision and direction. Add season only if needed. Scope Redis keys and database queries to the same immutable definition. Keep historical data under its original classification. Never infer verification from a later configuration change.
- [ ] **4.3 Bind players and providers.** Provide an accessible sign-in and session-expiry flow without replacing the iframe. Validate provider identity, approved games and mapped player identity on the server. Follow the actual provider's signing or authentication scheme. Define freshness, rotation, retry and duplicate handling. A browser-only source must remain visibly casual and isolated.
- [ ] **4.4 Reduce personal data.** Define the public response fields and remove raw account UUIDs. Separate display profiles from audit facts. Select and document retention rules, name moderation and account deletion or anonymization procedures. Add an operator trail for changes.
- [ ] **4.5 Test the user journey.** Confirm successful and expired sessions, same-run redelivery, mismatched IDs, out-of-range values, direction and precision, disabled games and denied provider mappings. Refreshes must leave the frame intact. Prevent old requests from clearing a newer loading indicator.

**Exit checks** — at least one documented end-to-end pilot produces expected results for two players across better, worse and equal scores. No unrelated title accepts the pilot's results. No casual score appears in a verified board. Public responses omit account identifiers. Both a rejected connection and a disabled connection leave gameplay available.

**Rollback** — disable the adapter and score source, rebuild the affected page and retain audit history. Return the UI to its provider-managed explanation. No pilot data is promoted automatically.

## Phase 5 — Deferred ranking recovery and moderation

Addresses R14–R16. Complete before public competition. Include retries, storage growth and moderation work in a fresh cost review. Keep this feature disabled if it cannot operate within a verified limit.

- [ ] **5.1 Make retries safe.** Scope a browser submission ID to player and board. Retain provider run deduplication under the provider's stated uniqueness rules. Store the accepted run and a pending ranking job in one database transaction. Repeated delivery must return the original outcome or a conflict for different input.
- [ ] **5.2 Repair ranking failures automatically.** Process jobs with bounded retries and backoff. Recompute the affected player's eligible best after a score, flag or unflag. Keep persistent failures visible to operators. Track oldest pending job, failures and divergence. Use an explicit recovery target agreed from staging measurements.
- [ ] **5.3 Make rebuilds deterministic.** Define how equal scores rank and which run supplies metadata. Match database, local and Redis ordering. Aggregate eligible bests in SQL and batch Redis operations. Validate row and metadata counts before swapping. Use an enforced maintenance lock for a small pilot or replay changes since the snapshot before switching generations.
- [ ] **5.4 Add moderation and rollout controls.** Limit moderation to authorized roles and record actor, reason and time. Provide a report path and reversible flagging. Stage one game first. Compare its top 100 against database truth and track pending work before enabling another game.

**Exit checks** — simulate a ranking outage, recover without duplicate facts and compare the board with database history. Flag a leading score and restore the next best, then undo the flag. Include empty boards, equal scores, over 100 players, multiple history pages and writes during rebuild. Verify that an interrupted rebuild leaves the last valid board available and that no accepted scores disappear after recovery.

**Rollback** — disable new submissions, mark rankings temporarily unavailable if stale, keep audit rows and pending jobs, and recover to a validated board generation before reopening. Gameplay remains independent.

## Regression and release checklist

| Scenario | Expected outcome | First required |
| --- | --- | --- |
| Clean install and validation | Local type checks, tests, build and catalog comparison pass. Audit findings are documented. | Phase 0 |
| Old lab fixture, draft or withdrawn title in a sample catalog | Discovery succeeds. No lab page, draft, withdrawn record or demo HTML is published. | Phase 0 |
| Approved publication list | Directory, JSON and paths match the approved set. Homepage selections and recommendations include only approved titles. | Phases 0 and 3 |
| Static preview without storage keys | Pages resolve with expected headers. Missing routes and disabled API endpoints return 404. No Worker, server binding or credential is needed. | Phase 1 |
| Build count, output size and external requests | Verify account allowance, file limits and no calls to metered services. Retain a local artifact if the account cannot be checked. | Phase 2 |
| Provider or artwork offline | Directory, search, fallback art, instructions and links remain usable. No claim that a hosted game runs offline. | Phases 2–3 |
| JavaScript off or search index unavailable | Every eligible title is reachable by HTML link. Discovery does not replace working cards with an empty list. | Phase 3 |
| Optional API tests with dynamic routes explicitly enabled | Unsupported GET returns 409, unknown slug 404, signed-out score POST 401 and unconfigured JSON webhook 503. | Deferred backend |
| Database permissions and service failure | Public access restricted, one-row lookup, redacted logs, bounded retries and verified cutoff before paid use. | Deferred backend |
| Storage denied, old revision, long names and keyboard navigation | Browsing continues, focus is visible and removed content is excluded. | Phase 3 |
| Verified and casual runs, duplicate delivery, expired session | Separate populations, one fact per accepted submission and no iframe replacement. | Phase 4 |
| Redis interruption, concurrent rebuild and moderation | Durable repair, audited actions and top-100 parity after recovery. | Phase 5 |

## Optional enhancements after the essentials

| Opportunity | Value | Evidence to collect before expanding |
| --- | --- | --- |
| Recently played links | Return to a title on the same browser | Store a short list of slugs only with user control. Test clearing history and explain that provider progress is separate. |
| Curated short sessions and genre collections | Easier discovery without a recommendation service | Verify labels with editorial review and test browse paths with volunteers. |
| Arabic and right-to-left interface pilot | Test localized navigation and instructions | Start with a small hand-reviewed static translation file. Check layout, keyboard order and language labels without sending player text to translation APIs. |
| Game availability and feedback | Catch broken play or missing permissions | Use a manual test log and an existing support channel. Avoid paid uptime monitors and automated play against provider frames. |
| Portable favorites | Move saved titles between browsers without a login | Export a versioned slug list. Validate format, size and current publication on import. Automatic synchronization remains deferred. |

Repeat the vendor and account checks before any provider, plan or deployment change. Keep a dated record of measured use, outstanding risks and tested fallbacks. If a free feature later requires payment, disable it and retain the last working alternative.
