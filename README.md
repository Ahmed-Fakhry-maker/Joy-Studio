# Joy Studio

Astro + Svelte 5 web arcade foundation, with Supabase score audit storage and Upstash live leaderboards.

```sh
npm ci
npm run dev
```

Open http://localhost:4321/games/test-game. No credentials are needed for the local messaging fixture and demo leaderboard. The fixture is not a real GameArter title; supply a provider-approved embed URL to test the actual integration.

See [ARCHITECTURE.md](ARCHITECTURE.md) for storage setup, iframe debugging, deployment, and moderation rebuild instructions. `.env.example` lists configuration. Validate with `npm run check`, `npm test`, and `npm run build`.
