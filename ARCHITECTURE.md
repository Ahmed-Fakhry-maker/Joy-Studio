# Joy Studio architecture

Joy Studio is an Astro 5 arcade with statically generated catalog/game pages and on-demand Cloudflare Pages API routes. Svelte 5 hydrates only the leaderboard and development iframe debugger. TypeScript is strict; Tailwind 3 runs through the requested Astro integration.

## System boundaries

```mermaid
flowchart LR
  Catalog[Static Astro catalog] --> Page[Static game page]
  Page --> Frame[GameArter iframe / local fixture]
  Frame -->|postMessage: untrusted observation| Debug[Svelte debugger: development only]
  Debug -->|Same-origin JSON POST / unverified| API[Cloudflare Pages score API]
  Board[Svelte leaderboard] -->|GET top 100 / no page navigation| API
  Provider[Trusted provider server] -->|Bearer secret + unique run ID| Webhook[Provider webhook]
  Webhook --> Audit[(Supabase score_runs)]
  API -->|Authenticated writes| Audit
  API -->|Read published metadata| Games[(Supabase games)]
  Audit -->|Application projects saved run| Redis[(Upstash sorted sets)]
  API -->|Read rankings| Redis
  Mod[Moderator flags run] --> Audit
  Audit -->|Operator rebuild / reconciliation| Redis
```

The iframe is a separate browsing context. Refreshing the leaderboard, clearing logs, or submitting a score never replaces its DOM node or navigates the page. There is no client router or full-page SPA. Navigation back to the catalog is deliberate navigation out of the game.

## Catalog and provider data

`games` keeps local `title`, `description`, `is_published`, ranking direction, and score source separate from raw `provider_metadata` JSONB. Future sync jobs must update provider fields/metadata explicitly and must not overwrite editorial fields. Only published games are exposed through the catalog policy. Catalog reads occur at build time; publish/unpublish and embed URL changes require a rebuild. APIs check the currently published catalog before accepting scores.

The credential-free catalog contains 120 real games imported using the GameArter catalog MCP in `src/data/gamearter-games.json`. Provider slugs are stable keys; returned URLs are embedded directly, and provider-sized 460×344 thumbnails are used for cards. Descriptions are rewritten locally while complete provider metadata, including controls, age guidance, and developer IDs, is retained. Games use `provider_widget`: scores and progress stay inside their frames, without assuming a provider messaging or webhook contract. The development-only `test-game` route retains the local messaging fixture and supports `GAMEARTER_EMBED_URL`.

Apply `supabase/seed-gamearter.sql` after the schema to import the same games into a configured database, then rebuild. The seed is repeatable and refreshes only provider fields on slug conflicts, preserving editorial text, publication state, and score configuration. The bundled catalog is used when no Supabase URL is configured; configured databases remain authoritative.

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
npm run leaderboard:rebuild -- test-game
```

The script reads every page of audit rows, takes MAX per user for DESC or MIN for ASC, builds temporary Redis keys, then atomically replaces the board and player hash. An empty result clears the board. Run it with Node and a populated `.env`. Pause score ingestion and moderation writes during the snapshot/rebuild; concurrent writes would otherwise be lost from the replacement. This operator-run tool is for Phase 1 sized histories and holds rows in memory; use SQL aggregation and a queued projection worker when histories grow.

Postgres and Redis do not share a transaction. A Redis failure after persistence returns HTTP 202 with `projection_pending`; no score is discarded. Reconcile with the same rebuild tool. Retrying provider webhooks is safe through the run ID. Browser submissions have no idempotency key yet and retries create another audit row, while their personal-best projection stays unchanged. No automatic outbox worker or moderation UI is claimed in Phase 1.

## Local development

Requires Node 22.12+ (verified with Node 24) and npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:4321/games/test-game`. With all storage keys absent in development, API requests use an explicitly labeled process-local demo board. Click the star inside the fixture to emit a message; the drawer records timestamp, origin, and JSON. Click **Simulate Score Event** to POST an unverified score, then watch the island refresh without disrupting the iframe. The fixture sends its message on click so it cannot race hydration.

Demo state resets when the dev server restarts, stores at most 1,000 runs, and uses one fixed lab player. It is not persistent or shared across workers. Partial credentials do not silently activate mocks. Production never serves mocked score storage: missing credentials produce a 503. A build with no Supabase URL can generate the fixture catalog for inspection, but its deployed leaderboard still requires real credentials.

To connect storage:

1. Copy `.env.example` to `.env` and set Supabase/Upstash keys. Never commit `.env`.
2. Run `supabase/schema.sql` once in a new Supabase project's SQL editor. This is an initial schema, not a repeatable migration.
3. Run `supabase/seed-gamearter.sql` to import the 120 catalog games and rebuild. Check sandbox needs against the provider's requirements; top navigation, popups, downloads, and arbitrary device permissions are intentionally unavailable by default.
4. Client score submissions now require an existing Supabase session. Complex auth UI is intentionally outside Phase 1. The debugger attaches a session token when available; without one the API returns 401.
5. Configure the provider secret and switch the game's source type only once its server contract is agreed.

## Checks and deployment

```sh
npm run check
npm test
npm run build
```

Deploy `dist` to Cloudflare Pages with build command `npm run build` and Node 22.12+. The adapter emits a Pages `_worker.js` and routes only dynamic endpoints to it. Set public catalog variables in the build environment and secrets in Pages runtime variables. `locals.runtime.env` supplies request-time bindings. Rebuild static pages after catalog changes. No KV session binding is used by this app; authentication uses Supabase bearer tokens.

Astro 5 and Cloudflare adapter 12 preserve the explicit Pages deployment target and requested `@astrojs/tailwind` integration. Later adapter generations target Workers and require an intentional hosting/toolchain migration. Review `npm audit` before public deployment; retained legacy integration advisories are not equivalent to a production security sign-off. Add edge rate limiting, a provider-specific anti-cheat contract, and reconciliation automation before a competitive public launch.

At initialization, `npm audit` reports 12 advisories (3 low, 8 high, 1 critical) after compatible fixes. The critical finding is in the retained Astro generation; the available upstream fix requires a major upgrade. Other findings include the Cloudflare/Svelte integrations and transitive build/runtime tooling. The application uses compiled images, no server islands, no view transitions, and no dynamic HTML injection, but those choices do not clear package-level advisories. Do not treat this foundation as ready for public production deployment until the hosting/toolchain compatibility and patched versions are resolved.

Discovery shows 12 cards at a time. The “Discover 12 more” button downloads a small, validated static catalog from `/catalog/discovery.json` on its first click, then uses validated session storage to retain that visitor’s selection and unseen games across page refreshes. It exhausts unseen games before reshuffling, and consecutive selections never overlap. Each successful click saves the next 12, refreshes the page, and moves focus and the viewport to the new selection. Closing the tab ends the session. If session storage is blocked, discovery still replaces the cards and moves to their top without a reload. No provider credentials, full metadata, or catalog writes are exposed to visitors. Existing game links remain available.

The discovery JSON and game routes are generated together at build time. Catalog updates are a controlled import, validation, build, and deployment operation; there is no public refresh or mutation endpoint and no scheduled provider refresh. Failed client loads preserve all current cards. Thumbnail and embed URLs are restricted to HTTPS on `www.gamearter.com`; card text is rendered as text rather than HTML. New imports retain provider age metadata when available, without inventing an age when it is absent.
