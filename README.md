# Joy Studio

Astro + Svelte 5 web arcade foundation, with Supabase score audit storage and Upstash live leaderboards.

```sh
npm ci
npm run dev
```

Open http://localhost:4321 to explore 120 real games, displayed 12 at a time, imported through the GameArter catalog MCP. Each game uses the provider's returned iframe URL and thumbnail, with a rewritten description and original controls and developer metadata in `src/data/gamearter-games.json`. No storage credentials are needed to browse and play.

For Supabase-backed catalogs, run `supabase/seed-gamearter.sql` after creating the schema, then rebuild. The repeatable seed updates provider data while preserving existing editorial text and publication settings. There are no database credentials in this checkout, so the SQL seed must be applied to your configured database separately.

The development messaging fixture remains at http://localhost:4321/games/test-game. Imported games manage scores inside their own frames; a Joy Studio score integration is not assumed.

See [ARCHITECTURE.md](ARCHITECTURE.md) for storage setup, iframe debugging, deployment, and moderation rebuild instructions. `.env.example` lists configuration. Validate with `npm run check`, `npm test`, and `npm run build`.
"# Joy-Studio" 

Discovery shows 12 cards at a time. The “Discover 12 more” button downloads a small, validated static catalog from `/catalog/discovery.json` on its first click, then uses validated session storage to retain that visitor’s selection and unseen games across page refreshes. It exhausts unseen games before reshuffling, and consecutive selections never overlap. Each successful click saves the next 12, refreshes the page, and moves focus and the viewport to the new selection. Closing the tab ends the session. If session storage is blocked, discovery still replaces the cards and moves to their top without a reload. No provider credentials, full metadata, or catalog writes are exposed to visitors. Existing game links remain available.

The discovery JSON and game routes are generated together at build time. Catalog updates are a controlled import, validation, build, and deployment operation; there is no public refresh or mutation endpoint and no scheduled provider refresh. Failed client loads preserve all current cards. Thumbnail and embed URLs are restricted to HTTPS on `www.gamearter.com`; card text is rendered as text rather than HTML. New imports retain provider age metadata when available, without inventing an age when it is absent.

Favorites: tap a heart on any game card to save or remove it. The Favorites section loads saved games from the full catalog, independently of the current discovery group. Favorites persist in local storage on the same browser across refreshes and browser sessions, and synchronize across open tabs. If storage is blocked, a notice explains that changes only last on the current page.
