# Joy Studio architecture

The default Astro 7 build is static. Tailwind 4 runs through Vite and scans only source components and scripts. Svelte 5 hydrates the home joystick. Browser scripts handle favorites, discovery and player controls. The development server injects a separate lab with the leaderboard and iframe debugger. The optional backend target adds API routes in its own output directory.

## Release boundaries

```mermaid
flowchart TD
  Import["Bundled provider records"] --> Validate["Validate fields and URLs"]
  Reviews["Family reviews and separate section listings"] --> Match{"Section, age and fingerprint match?"}
  Validate --> Match
  Match -->|No| Hold["Withhold title"]
  Match -->|Yes| Snapshot["Revision for each section"]
  Snapshot --> Pages["Family home, separate directories, players and sitemap"]
  Snapshot --> Feed["Discovery feeds"]
  Pages -->|Play| Frame["GameArter frame"]
  Feed --> Saved["Restore eligible saved games"]
```

`src/lib/publication.ts` rejects duplicate IDs or slugs, missing fields and unexpected provider URLs. Each published record must be outside the lab and match a recorded decision. Family requires a dated review with numeric age guidance below 18. Separate listings allow Unrated for unknown or under-18 ages and Adults for ages 18 and up. A fingerprint binds the decision to the title, provider, URLs, content, controls, age and update metadata. A change suspends that listing. Nothing moves between sections automatically.

The home page and legacy discovery feed use Family. Each directory and player uses its own section's revision. A notice on Unrated and Adults defers third-party images until acknowledgement. This is a browser prompt on public static pages. It provides no server-side access restriction or proof of age. Favorites and recent activity use section-specific storage keys.

The full provider record and review fingerprints remain build inputs. Each discovery record exposes a slug, title, editorial description, image URL, provider age and approved genre labels. The content revision names the browser feed. Search, favorites and discovery share a request per document and verify the returned records against the page revision. Failures clear the pending request for retry and keep static navigation available. Only a successful lookup enables removal of unavailable favorites.

`src/lib/directory.ts` builds alphabetical pages and genre routes from the approved index. The sitemap uses the same routes. The UI keeps free-text searches and focused cards in browser history. Sharing uses only a canonical page URL. Recommendations prioritize shared metadata and order equally relevant games by a stable value derived from both slugs.

### Publication and rollback

The dated [Phase 2 release record](PHASE2_REVIEW.md) covers capacity, external requests, outages and rollback. Keep `src/data/withdrawn-games.json` separate from provider imports. A listed slug is withheld even if a past editorial review matches. The optional score catalog uses the same static eligibility check before any database result can be displayed.

- The editor maintains review records and separate section listings. On 25 December 2026 the owner expanded the original family audience to three sections. Live checks of games, ads and outgoing links remain part of release review.
- The publisher verifies embed permission, audience terms, consent behavior and seller records for the hostname. Record the program, approval date, tested hostname and reviewer without secrets. Contact [GameArter](mailto:contact@gamearter.com) as needed. See the [partner information](https://www.gamearter.com/partners), [terms](https://www.gamearter.com/terms-of-use) and [privacy policy](https://www.gamearter.com/privacy-policy). No direct contact or account approval is assumed.
- Game images make third-party requests during browsing. The player loads a sandboxed frame only on Play. Provider ads and storage can then operate inside it. Keep the lower-left controls accessible. The family guide distinguishes content guidance from the provider’s supervision rules.
- The release owner records the revision, file count, test evidence and withdrawal list. Verify Pages settings and replace the full static output after approval. Rebuild an earlier revision with current withdrawals for rollback. Recheck stale URLs and cached links before reopening.

## Optional score services

The iframe is a separate browsing context. Refreshing the leaderboard, clearing logs, or submitting a score never replaces its DOM node or navigates the page. There is no client router or full-page SPA. Navigation back to the catalog is deliberate navigation out of the game.

Optional server code lives in `src/server/api`. The bundled mode only uses games from the approved snapshot. With `JOY_SCORE_CATALOG=database`, server-side lookups also require a published database row matching the reviewed game. Incomplete database configuration fails. Neither public pages nor score reports switch their source when credentials are present.

## Two-tier scores

1. A same-origin client POST validates a strict JSON shape, checks the Supabase access token with `auth.getUser`, and derives the player UUID from that session. The browser cannot supply verification status or another player's UUID. Client-event scores always remain unverified.
2. The provider webhook requires a server-only bearer secret and validates the normalized payload: `game_slug`, `user_id`, `player_name`, `score`, `provider_run_id`. It only accepts games configured for `s2s_webhook`. This is a generic adapter contract, not an assumed GameArter webhook format. Establish the provider signature and player-identity mapping before exposing a live integration.
3. The server inserts an immutable score fact into Supabase. `provider_run_id` is globally unique and nullable. Retries of the same provider run reapply its stored result; a mismatched game/user/score returns 409.
4. Only after the insert does the API update Redis. A Lua compare-and-set updates the personal-best sorted-set member and its display metadata atomically. Members are user UUIDs, so each player has one entry. Metadata is stored in a companion hash.
5. GET returns at most 100 entries from `leaderboard:{game_slug}:{direction}`. DESC reads use reverse ZRANGE (the modern ZREVRANGE equivalent); ASC reads use normal ZRANGE. Scores are stored in their original numerical direction. Redis lookup is O(log N + page size); writes are O(log N), with network latency separate from server execution time. The interface makes no sub-millisecond end-to-end claim.

Scores are bounded to finite values in [0, 1e12]. PostgreSQL NUMERIC preserves the audit value; Redis uses IEEE-754 doubles. Choose integral game-specific units (for example milliseconds) if exact timing precision is required. Equal scores keep the first personal best's metadata; Redis orders equal scores lexicographically by member ID. Demo tie ordering is deterministic but does not define a competitive tie policy.

The database trigger blocks deletion and changes to score facts. Moderation can change only `is_flagged`. RLS denies client access to raw score payloads; the API's service-role client stays server-side. The browser client uses only public Supabase values. The debugger never auto-submits observed messages and renders payloads as escaped text, caps entries at 100, and truncates each displayed payload to 12 KB. It checks `event.source` against the iframe's `contentWindow` and logs the origin. Trusting a future provider event additionally requires an exact origin allowlist and validated provider schema.

## Rollback and reconciliation

Flagging a run does not erase it. To remove a flagged best and restore the player's next eligible score, rebuild the complete game's projection from non-flagged audit rows:

```sh
npm run leaderboard:rebuild -- <approved-game-slug>
```

The script reads every page of audit rows, takes MAX per user for DESC or MIN for ASC, builds temporary Redis keys, then atomically replaces the board and player hash. An empty result clears the board. Run it with Node and a populated `.env`. Pause score ingestion and moderation writes during the snapshot/rebuild; concurrent writes would otherwise be lost from the replacement. This operator-run tool is for small histories and holds rows in memory; use SQL aggregation and a queued projection worker when histories grow.

Postgres and Redis do not share a transaction. A Redis failure after persistence returns HTTP 202 with `projection_pending`; no score is discarded. Reconcile with the same rebuild tool. Retrying provider webhooks is safe through the run ID. Browser submissions have no idempotency key yet and retries create another audit row, while their personal-best projection stays unchanged. No automatic outbox worker or moderation UI is claimed in the current implementation.


## Local development

Use Node 26.13.1 and npm 12.2.3. Run `npm ci` and `npm run dev`.

Open `http://localhost:4321/games/test-game`. With all storage keys absent in development, API requests use an explicitly labeled process-local demo board. Click the star inside the fixture to emit a message; the drawer records timestamp, origin, and JSON. Click **Simulate Score Event** to POST an unverified score, then watch the island refresh without disrupting the iframe. The fixture sends its message on click so it cannot race hydration.

Demo state resets on restart and holds up to 1,000 runs for one local player. A custom `GAMEARTER_EMBED_URL` must be an allowed HTTPS provider URL. The fixture is never added to the published catalog. Storage credentials disable the process-local demo.

### Optional backend setup

1. Use a disposable database. Run `supabase/schema.sql` for a new instance. For existing installations, review `supabase/migrations/20261223_retire_lab.sql` and any prior public grants before use. The migration preserves score history. Its final query lists published browser-scored games for review.
2. The repeatable `supabase/seed-gamearter.sql` stores source records, including games outside the family collection. Keep raw rows private. Database publication flags alone cannot grant a public listing. Reconcile imports with the local snapshot before enabling lookups.
3. Use `.env.example` to identify the optional settings. The public URL and anonymous key support browser sign-in. The service key, Redis REST token and provider secret stay server-side. Never commit credentials. The static build requires none.
4. Keep score integrations off until the provider contract, player mapping, cost controls and recovery tests pass. Browser scores remain casual. See [SCOREBOARDS.md](SCOREBOARDS.md).

## Checks and deployment

Use the [release commands](README.md#check-the-static-release). Only `dist/` is the static target. Disabled API paths must return 404. Verify routing and host billing before publication. `npm run build:backend` uses `astro.backend.config.mjs` to create an isolated Cloudflare adapter build in `dist-backend/` for testing. It must never replace the static release.

The [Phase 1 review](PHASE1_REVIEW.md) records the current lockfile audit, open issues and release checks. Provider images use ordinary browser image elements. Both builds use image passthrough. Keep external media outside build-time conversion and SVG optimization.

The static preview and generated Pages `_headers` file read the global rules in `vercel.json`. The browser policy is report-only. Review any changed inline scripts before updating their hashes. Keep the optional Worker on a separate test target. Its middleware uses `astro:env/server` to read runtime bindings and never falls back to build-time secrets for missing Worker keys.
