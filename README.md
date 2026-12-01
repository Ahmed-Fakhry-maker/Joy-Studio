# Joy Studio

Astro + Svelte 5 web arcade foundation, with Supabase score audit storage and Upstash live leaderboards.

```sh
npm ci
npm run dev
```

Open http://localhost:4321 to play 10 real games imported through the GameArter catalog MCP. Each game uses the provider's returned iframe URL and thumbnail, with a rewritten description and original controls and developer metadata in `src/data/gamearter-games.json`. No storage credentials are needed to browse and play.

For Supabase-backed catalogs, run `supabase/seed-gamearter.sql` after creating the schema, then rebuild. The repeatable seed updates provider data while preserving existing editorial text and publication settings. There are no database credentials in this checkout, so the SQL seed must be applied to your configured database separately.

The development messaging fixture remains at http://localhost:4321/games/test-game. Imported games manage scores inside their own frames; a Joy Studio score integration is not assumed.

See [ARCHITECTURE.md](ARCHITECTURE.md) for storage setup, iframe debugging, deployment, and moderation rebuild instructions. `.env.example` lists configuration. Validate with `npm run check`, `npm test`, and `npm run build`.
"# Joy-Studio" 
