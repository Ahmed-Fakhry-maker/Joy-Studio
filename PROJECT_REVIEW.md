# Joy Studio project review

14 December 2026 · Working tree on `main` at `decb3fc`, including local scoreboard changes · [Phased delivery plan](PHASED_PLAN.md)

## Release decision

**Keep the static arcade and fix its release process first. Hold the database-backed catalog rollout and competitive leaderboards.** The bundled build produced every game page. The documented database setup introduces a published development game that breaks discovery generation. The current toolchain has unresolved security advisories, the type check fails, and none of the 120 bundled games has a Joy Studio score connection.

| Decision | Reason | Review item | Next milestone |
| --- | --- | --- | --- |
| Repair the release baseline now | Current tests pass while type checking fails. The database instructions lead to a different result from the bundled build. | R1–R3 | Phase 0 |
| Prioritize dependency remediation and provider review | The Astro upgrade affects the hosting adapter. An overlay blocks part of the provider player and the first game has an 18+ recommendation. | R4–R6 | Phases 0–1 |
| Apply least privilege and bound API work | The database permission model is broader than the public JSON. Each configured score lookup reads the whole catalog. | R7–R9 | Phase 2 |
| Give every game a stable route from home | 83 pages have no path through the initial HTML links. Most descriptions reuse a small set of sentences. | R10–R12 | Phase 3 |
| Require one working score integration before scaling | Identity, eligibility, privacy, recovery and moderation need end-to-end proof. | R13–R16 | Phases 4–5 |

Priorities reflect urgency in this project. **P0** blocks the indicated rollout. **P1** matters before wider use of the affected feature. **P2** improves quality, accessibility or growth. Package severities come from npm and have a separate meaning. A conditional risk depends on configuration, future data or an unverified deployment control.

## What works well and what it costs

| Design choice | Advantage worth keeping | Disadvantage to manage |
| --- | --- | --- |
| Astro static pages with small interactive components | Browsing works without storage credentials. No leaderboard request is made by the current 120 game pages. Refreshing a board is independent of the iframe. | Publication changes need a build. The runtime database and generated pages can disagree. |
| Provider-hosted games | A large catalog with no game hosting infrastructure. Iframes have titles, limited permissions and sandbox restrictions. | Availability, consent, performance and score support depend on the provider. The parent cannot verify actual gameplay from a frame load event. |
| Discovery and favorites in browser storage | No account required. Validated storage, text-only rendering, focus handling, retry and cross-tab updates are useful safeguards. | Favorites stay in one browser. Cached discovery may outlive a publication change. |
| Separate editorial and provider fields | The SQL seed preserves titles, descriptions, publication and score settings on conflict. All 120 current seed tuples match the JSON. | Two representations can diverge without an automated comparison. |
| Validation and access controls | Strict score objects, a streamed 16 KiB body limit, origin checks and server-side user lookup. Raw score access is revoked for public roles. The debugger observes messages without automatically accepting scores. | These checks authenticate the player and validate the message format. A browser-supplied result still has no independent gameplay proof. |
| Postgres history plus Redis rankings | The database protects score facts. A single Redis script updates a player's best and its display metadata. Both ranking directions and flagged-run exclusion have tests. | Two stores add cost and can disagree. Operations need durable repair and a clear eligibility policy. |

## Evidence and limits

Reviewed the application, public files, dependency manifest and lock, configuration, SQL schema and seed, catalog data, scripts, tests, project notes and fresh build output. Tests used the installed dependencies on Node 26.13.1 and npm 12.2.3. No database credentials were configured in the checkout. Existing local edits were included. The source, database and deployment were left unchanged.

| Check | Observed result |
| --- | --- |
| `npm ls --depth=0` | Passed. Installed direct dependencies resolved. A clean install in CI remains a separate check. |
| `npm test` | 13 passed, 0 failed. Mostly unit tests with limited route coverage. |
| `npm run check` | Failed with TS2352 at `tests/score-support.test.ts:30`. Running Svelte Check separately reported the same single error. |
| `npm run build` | Passed with bundled data. 120 game pages and 120 discovery entries. No slug or iframe URL mismatches. Discovery JSON measured 27,587 bytes, 4,599 bytes with local gzip. |
| `npm run scoreboard:report` | 0 of 120 configured. All imported records use `provider_widget`. This counts local configuration only. |
| `npm audit --json` | 15 affected package entries, comprising 1 critical, 8 high, 3 moderate and 3 low. Includes transitive and tooling findings. |
| Simulated Supabase response | The real discovery handler accepted the 120 games, then threw `Unexpected game provider URL` after adding the published lab fixture. A single-game lookup requested every published row and column. |
| Static navigation | Extracted game links from the generated homepage and recursively followed related links in each generated file. 37 unique pages reachable, 83 outside the graph, 0 broken related links. This measures HTML navigation, not search-engine indexing. |
| Local Worker smoke test | Built Worker in Miniflare, compatibility date `2026-01-14`, `nodejs_compat` enabled, mock assets, no secrets or outbound fetches. GET for Office Madness returned 409, GET for test-game returned 404, same-origin signed-out JSON score POST returned 401 and the unconfigured JSON webhook returned 503. |

No live deployment, edge settings, actual Supabase permissions, Redis data, provider account, browser/device behavior, analytics or production traffic was tested. The simulator settings are test assumptions. Production settings are unknown. Findings about permissions describe the supplied SQL. The review establishes neither a compromise nor a clean security bill of health.

## Findings and needed changes

### R1 · P0 · Restore the type check and make releases reproducible

**Confirmed.** The scoreboard test casts a partial object to Astro's full `APIContext`. A transpiled test can pass while the repository check fails. The change also depends on the untracked `src/lib/score-support.ts`. The reporting script, its test and guide are untracked too. A commit containing only modified tracked files would omit required code.

Use a typed handler core with a narrow input, or a complete framework test context. Include the supporting files in the same change. No repository CI workflow or Node version pin was found. Add a clean-checkout job and align the documented, local and CI versions. Update the stale README fragment and the architecture notes on hydration, setup and the historical audit count.

Evidence in `tests/score-support.test.ts:30–33`, `package.json:6–16`, `src/lib/scores.ts:7`, `README.md` and `ARCHITECTURE.md:3,69–91`.

### R2 · P0 for database builds · Keep development fixtures out of production

**Reproduced with a mocked catalog.** The schema publishes `test-game` with a local URL, no thumbnail and a default browser score source. The seed leaves it in place. Discovery rejects its URL and would also reject the missing thumbnail. The game route's development check only controls adding a fixture, so it cannot remove a row already returned by the database. The bundled build still copies `demo-game.html` and emits debugger JavaScript even though no play page renders the debugger.

Separate development fixtures from production data, explicitly exclude fixtures at the catalog boundary and migrate existing records without deleting score history. Keep the HTTPS allowlist strict. Move the standalone demo into development-only output. Change the default score source for new games to `provider_widget` after reviewing existing rows.

Evidence in `supabase/schema.sql:10–15,55–58`, `src/pages/catalog/discovery.json.ts:7–12`, `src/pages/games/[slug].astro:9–15,75–77` and `public/demo-game.html`.

### R3 · P0 for publication changes · Use one catalog contract

**Confirmed in code and local simulation.** Bundled data bypasses the publication filter. All current games are published, but changing a bundled flag to false in memory still returned the row. A missing Supabase URL selects the bundled catalog even with partial configuration. Database reads require an elevated service key during the build despite deployment notes describing public build settings. The homepage, game paths and JSON each fetch independently. URL validation is concentrated in the JSON generator.

Use explicit bundled, database and local demo modes. Validate a single published snapshot for every generated artifact. Reconcile SQL's 80-character slug rule with discovery's 150-character rule, nullable thumbnails with required thumbnails, and the 500-game discovery limit with import growth. Define removal, rebuild and cache invalidation procedures.

Evidence in `src/lib/catalog.ts:6,23–36`, `src/lib/discovery.ts:10–55`, `src/lib/supabase.ts:5–35`, `src/pages/index.astro:7–8` and `supabase/schema.sql:3–15`.

### R4 · P0 for toolchain remediation · Patch the Astro stack together

**Confirmed package advisories. Application exposure varies.** The current lockfile differs in risk from the 12 entries recorded at initialization. npm groups affected packages, including parents affected by dependencies. The 15 entries are not 15 independent application vulnerabilities.

| npm severity | Locked packages flagged | Interpretation |
| --- | --- | --- |
| Critical | `astro 5.18.2` | The [Astro AVIF advisory](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) requires processing untrusted AVIF input. The first patched Astro release for this issue is 7.2.8. Other advisories require separate review. |
| High | `@astrojs/cloudflare 12.6.13`, `sharp 0.34.5`, `wrangler 4.59.2`, `miniflare 4.20260114.0`, nested `undici 7.14.0`, `ws 8.18.0`, nested `zod 3.25.76`, `zod-to-ts 1.2.0` | Separate build and local simulator dependencies from shipped request handling. The application's direct Zod is 4.6.7. Updating the direct package alone misses the flagged copies. |
| Moderate | `svgo 4.1.0`, `css-select 6.0.0`, `css-what 7.0.0` | Review the SVG and CSS build chain with Astro. |
| Low | `@astrojs/svelte 7.2.5`, `@astrojs/tailwind 6.0.2`, `esbuild 0.27.7` | Update compatible integrations and development tooling together. |

The project selects compiled images and uses ordinary remote `img` tags. No application image upload or user-controlled Astro image transformation was identified. The critical advisory is a release priority, with no demonstrated path through these cards. Keep untrusted media out of the optimizer until patched. The [current Astro adapter drops Pages support](https://docs.astro.build/en/guides/integrations-guide/cloudflare/#removed-cloudflare-pages-support). Treat migration as a tested hosting decision. Avoid forced audit fixes.

Evidence in `package-lock.json`, `astro.config.mjs:6–10`, `src/components/catalog/GameCard.astro:12–20`, `src/scripts/game-card.ts:20–28` and the audit run above.

### R5 · P1 before wider distribution · Review content and third-party data use

**Confirmed catalog and UI gap.** Royal 3-Card Casino is the first bundled homepage card. Its provider recommendation is 18+. The label appears beside an already loading frame and disappears on the leaderboard layout. Only 29 games have numeric age guidance, leaving 91 unknown. Discovery cards and recommendations carry no age guidance. The layout has no privacy or provider-information link.

Decide the intended audience. Temporarily omit mature content from general recommendations pending review. Explain age recommendations and unknowns before play, including on direct links. Inventory thumbnail requests, iframe storage, ads, analytics and local favorites. Explain choices and defer third-party loading where the applicable policy requires it. The [GameArter terms](https://www.gamearter.com/terms-of-use) address service eligibility and partner permission. Its [privacy policy](https://www.gamearter.com/privacy-policy) covers advertising, storage and consent. Check the applicable publisher agreement and markets. No legal violation is established here.

Evidence in `src/data/gamearter-games.json:2–49`, `src/pages/games/[slug].astro:41–67`, `src/lib/discovery.ts:3–8` and `src/layouts/JoyStudioLayout.astro:22–38`.

### R6 · P1 · Preserve player controls and set a browser policy

**Confirmed overlay, deployment headers unknown.** A transparent element intercepts pointer and touch input in the lower-left of every GameArter player. Its default area is 44 × 44 CSS pixels. Both the provider toolbar and nearby game controls may be affected. The catalog connector supports iframe embedding. It does not establish approval to block the toolbar.

Remove the overlay unless an approved integration explicitly calls for it. Keep iframe permissions narrow. No versioned static header policy was found. Trial a report-only Content Security Policy covering actual Astro scripts, approved frames, thumbnail sources, connections and allowed parent sites. Inventory inline styles, then enforce the tested policy. Include content-type protection and a deliberate referrer and permissions policy. [MDN explains report-only CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP). [Cloudflare Pages applies static headers separately from function responses](https://developers.cloudflare.com/pages/configuration/headers/).

Evidence in `src/pages/games/[slug].astro:41–55`, `src/styles/global.css:203–212`, `src/lib/scores.ts:22–29` and generated `dist/_routes.json`.

### R7 · P1 before connecting Supabase · Limit public fields and service privileges

**Confirmed schema behavior, conditional exposure.** The discovery feed has four safe fields, yet the SQL grants public roles table-wide SELECT for published rows. A configured Data API could return raw `provider_metadata` and operational columns. No secret was demonstrated in that metadata. RLS limits rows. [Supabase describes column grants separately](https://supabase.com/docs/guides/database/postgres/column-level-security). The catalog reader uses a [privileged role that bypasses RLS](https://supabase.com/docs/guides/getting-started/api-keys).

Decide whether direct public database reads are needed. Revoke broad access and grant only a safe projection if required. Give the build a restricted published reader. Reserve privileged credentials for explicitly authorized operations. Test public, signed-in and server roles in a disposable database. Keep score history inaccessible to public roles.

Evidence in `supabase/schema.sql:48–53`, `src/lib/catalog.ts:23–31` and `src/lib/supabase.ts:29–41`.

### R8 · P1 · Keep each score request small and bounded

**Confirmed query cost, edge limits unknown.** The configured single-game lookup fetches and sorts all published columns and rows, then searches in JavaScript. Unsupported games skip ranking storage but still need this database read when configured. No request quotas are defined in application code. The body cap controls individual payload size only.

Use the unique slug and publication flag to return one narrow row. Separate build data from runtime configuration. Limit reads, player submissions and provider traffic independently, add upstream deadlines, and return a consistent 429 with retry guidance. Monitor rejected traffic and downstream cost. [OWASP REST guidance](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) covers rate-limit responses.

Evidence in `src/lib/catalog.ts:23–36`, `src/lib/scores.ts:30–96` and `src/pages/api/scores/[gameSlug].ts:11–69`.

### R9 · P1 · Make production behavior observable and recoverable

**Repository gap.** Deployment settings live outside the reviewed tree. The generated routing file includes a catch-all Worker with static exclusions. The build reported session binding setup, externalized `node:async_hooks` and Zod annotation warnings. The local checks required no session binding. A production session failure cannot be inferred from the build output. Error handlers log raw exceptions without a consistent request ID, latency or upstream category.

Record environments, bindings, compatibility settings, deployment ownership and rollback steps. Replace raw error logging with redacted structured events. Track availability, query latency, rejection rates, projection delays and errors. Add preview smoke tests and restore drills. For a Workers migration, use [Cloudflare guidance on logs and sampled traces](https://developers.cloudflare.com/workers/best-practices/workers-best-practices/).

Evidence in `src/env.d.ts:2–6`, `src/lib/supabase.ts:5–15`, `src/pages/api/scores/[gameSlug].ts:29–34,65–67` and `ARCHITECTURE.md:87–91`.

### R10 · P1 for growth · Make the full catalog navigable

**Measured in generated files.** The homepage links to 12 games. There are 360 related-game links but only 49 distinct destinations. Following every available HTML game link from home reaches 37 games. Block Fit alone receives 56 recommendations. Shared-label counts with alphabetical ties concentrate recommendations. JavaScript discovery can still show the entire pool.

Add a linked, paginated directory with stable category and game URLs, canonical links and a sitemap. Add search as an enhancement to that directory. Balance relevant recommendations with variety. 105 descriptions use seven repeated templates after replacing each title with a placeholder. Rewrite the highest-traffic and most ambiguous entries first using verified objectives and controls.

Evidence in `src/pages/index.astro:7–8,33–47`, `src/lib/related-games.ts:12–17`, `src/layouts/JoyStudioLayout.astro:15–21`, `src/data/gamearter-games.json` and the generated link graph.

### R11 · P2 · Simplify discovery, favorites and rendering

**Confirmed design trade-offs.** Discovery stores a full catalog under a fixed key and reloads the homepage after a successful save. A restored session can retain removed links. Discovery and favorites maintain separate fetches. Removed favorites remain in the count. Related cards include hidden heart buttons, but the favorites controller requires the homepage section and is only loaded there. Two separate card renderers and overlapping CSS definitions increase drift.

Share one versioned catalog loader, store a revision and slug lists, reconcile unavailable favorites and share the toggle behavior across pages. Reuse the existing in-place rendering path if changing the documented reload behavior is approved. Preserve focus, the no-repeat guarantee and fallback behavior. Consolidate styling and test both card renderers against one contract.

Evidence in `src/scripts/discovery.ts:41–76,90–139`, `src/scripts/favorites.ts:5–17,29–59`, `src/components/catalog/GameCard.astro:38`, `src/scripts/game-card.ts:15–49`, `src/pages/games/[slug].astro:69–82` and `src/styles/global.css:13–53,340–396`.

### R12 · P2 · Improve player feedback and accessibility

**Code observations pending device tests.** The player announces success on iframe load, which [can fire when content fails](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#error_and_load_event_behavior). Reload resets the frame before the status warns about progress. The fullscreen button sits outside the element it expands. The joystick removes individual grip outlines and highlights the whole stick. The logo animation ignores the reduced-motion setting.

Use neutral loading feedback and recovery instructions. Announce readiness only with a supported signal. Warn before a destructive restart and verify touch-only fullscreen exit. Make focus visible per control. Respect reduced motion, test narrow screens and long names, and include keyboard, screen reader and touch checks. No accessibility conformance claim is made.

Evidence in `src/scripts/player.ts:18–40`, `src/pages/games/[slug].astro:32–57`, `src/components/islands/HeroJoystick.svelte:582–592` and `src/layouts/JoyStudioLayout.astro:39–75`.

### R13 · P0 for competitive scoring · Establish identity and score provenance

**Dormant in the bundled catalog.** There is no production sign-in journey or per-game adapter here. A generic bearer-authenticated webhook accepts a normalized user UUID and marks its run verified. The code already checks source type and duplicate run IDs. It lacks a demonstrated provider-to-player binding, provider-specific authentication contract and game-specific units, modes and result rules. Browser submissions allow a chosen name and any in-range score. Keep those casual.

Pilot one documented connection. Authenticate providers using their supported mechanism, scope access to approved games, map players server-side and define retry, freshness and key rotation rules. If only browser events exist, check exact origin, frame source and message schema and preserve the casual label. Do not infer scores from the iframe. Document that unauthenticated POST can return 401 before the unsupported-game 409 mentioned in the guide.

Evidence in `SCOREBOARDS.md`, `src/pages/api/webhooks/provider-score.ts:5–37`, `src/lib/scores.ts:9–19,93–133` and `src/pages/api/scores/[gameSlug].ts:37–64`.

### R14 · P1 before collecting player data · Minimize identity and define moderation

**Conditional on enabling scores.** Public entries include a stable user UUID even though the table only displays a name, rank, badge and score. The UI uses the UUID as a row key. A name can change between submissions. Score facts include the name and a copy of normalized input. The immutability trigger prevents ordinary deletion or correction of those fields. There is no versioned policy for retention, public names, reports or moderation history.

Return a board-scoped public identifier or use rank as the UI key. Separate mutable profile data from immutable score facts. Define retention, deletion or anonymization, display-name rules, reporting and audited moderator actions before collecting real data.

Evidence in `src/lib/redis.ts:27–39,88–98`, `src/lib/scores.ts:97–108`, `src/components/islands/Leaderboard.svelte:86–93` and `supabase/schema.sql:21–46`.

### R15 · P0 before switching a game to verified scores · Separate ranking rules

**Confirmed conditional integrity issue.** Both Redis keys and rebuild eligibility ignore score source, season and mode. Changing a game from casual to provider verification with the same direction can leave old casual results competing with verified ones. Rebuilding selects every unflagged run, so clearing the cache alone will not resolve it.

There is also a tie discrepancy. Live updates retain the first equal personal best. The rebuild sorts rows by random UUID and keeps the first one it sees. Reversing equal-score input in a local check changed the metadata retained. Demo rankings use ascending IDs for ties in both directions, while [Redis reverses tie ordering with REV](https://redis.io/docs/latest/commands/zrange/).

Record a versioned board definition on every run. Apply the same eligible population, units, precision and deterministic tie rule on write, read and rebuild. Archive old boards on rule changes. Validate that existing results retain their original trust level.

Evidence in `src/lib/redis.ts:6–24,48–53,83–86`, `scripts/rebuild-leaderboard.ts:25–48` and `supabase/schema.sql:21–34`.

### R16 · P1 before sustained scoring · Repair failures without losing rankings

**Confirmed recovery gap.** The API returns 202 when persistence succeeds and ranking fails. Pending work has no durable retry record. A repeated browser submission creates a new audit row. Flagged bests remain visible until repair. The rebuild loads full rows into memory, makes two sequential writes per player and assumes ingestion and moderation are paused. The swap is atomic, but concurrent updates during the snapshot can disappear from Redis. Saved Postgres facts remain recoverable.

Provide idempotent browser submissions and a durable work queue written in the same database transaction as the score or moderation event. Recompute affected players from eligible history. Batch large rebuilds, verify temporary keys before the swap, and use a maintenance lock or replay updates since a defined snapshot. Alert on lag and compare Redis with Postgres after recovery.

Evidence in `src/lib/scores.ts:112–145`, `scripts/rebuild-leaderboard.ts:31–72` and `ARCHITECTURE.md` under rollback and reconciliation.

## Where to invest next

Start with the [release checklist and phased plan](PHASED_PLAN.md). A healthy browse-and-play product can ship independently of the score pilot. Search, editorial improvements and better recommendations benefit the full catalog now. Accounts, public competitions and more infrastructure should follow a demonstrated provider connection and a clear player benefit.
