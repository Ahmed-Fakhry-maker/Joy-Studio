Here is the complete, updated prompt with the project name changed to **Joy-Studio**. Copy and paste this directly to your coding agent:

---

````markdown
# System Prompt: Initialize "Joy-Studio" Web Game Portal (Phase 1: Foundation & GameArter Spike)

## Role & Objective

You are a Principal Full-Stack Systems Architect. Your task is to initialize the repository for **Joy-Studio**, install all required dependencies, create the exact directory structure, write the `ARCHITECTURE.md` documentation, and build a functional Phase 1 "Proof of Concept (PoC) Spike" for a high-performance HTML5 Web Game Arcade.

Do not deviate from the tech stack or architectural patterns defined below. Do not use Next.js or heavy full-page SPA frameworks.

---

## 1. The Tech Stack (Strict Enforcement)

- **Project Name:** `joy-studio` (use in `package.json`)
- **Core Framework:** Astro (Hybrid Output Mode: static catalog pages + server API routes) with TypeScript (Strict).
- **Interactive UI Islands:** Svelte 5 (used strictly for interactive components like the Live Leaderboard and Auth UI so the game `<iframe>` is never interrupted by page reloads).
- **Styling:** Tailwind CSS (modern, dark-mode arcade aesthetic for Joy-Studio).
- **Deployment Target / Adapter:** Cloudflare Pages (`@astrojs/cloudflare`).
- **Primary Database & Auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`). Used for game catalog metadata, anonymous-to-permanent player auth, and the immutable audit log of score runs.
- **Live Leaderboard Engine:** Upstash Serverless Redis (`@upstash/redis`). Used for `O(log(N))` real-time leaderboard rankings via Redis Sorted Sets (`ZADD`, `ZREVRANGE`), preventing PostgreSQL bottlenecks.

---

## 2. Core Architectural Rules

1. **Zero-Reload Game Page:** Once a player lands on `/games/[slug]`, the page must **never** trigger a full browser reload. Any leaderboard filtering, pagination, score submission, or login action must happen asynchronously inside Svelte Islands (`client:load`).
2. **Two-Tier Leaderboard Storage:**
   - **Tier 1 (Audit Log - Supabase Postgres):** An append-only table `score_runs` that logs every score submission with `is_verified` and `is_flagged` booleans.
   - **Tier 2 (Live View - Upstash Redis):** Redis Sorted Sets (`leaderboard:{game_slug}:{direction}`) hold each player's personal best for instant sub-millisecond reads. If a score is flagged by a moderator in Supabase, a script recalculates the Redis board.
3. **Catalog Separation:** When syncing games from external providers (e.g., GameArter), raw provider JSON goes into a `provider_metadata` JSONB column, kept strictly separate from Joy-Studio's local SEO `title`, `description`, and `is_published` curation flags.
4. **Phase 1 Priority (The GameArter Spike):** Before building complex auth or catalog syncs, we must verify how the game iframe communicates with our parent window. You will build a spike on the game page that listens for `window.postMessage` events emitted by the game iframe and logs them to an on-screen debug drawer.

---

## 3. Step-by-Step Execution Instructions

### Step 1: Project Initialization & Dependencies

Initialize a new project named `joy-studio` (if not already initialized) and install the following packages:

1. Astro Integrations: `@astrojs/svelte`, `@astrojs/tailwind`, `@astrojs/cloudflare`
2. Backend Clients: `@supabase/supabase-js`, `@supabase/ssr`, `@upstash/redis`
3. Utilities: `lucide-svelte` (for icons), `zod` (for API payload validation).

Configure `astro.config.mjs` to use `output: 'hybrid'` (or `'static'` with on-demand server endpoints depending on Astro version) with the `@astrojs/cloudflare` adapter, Svelte, and Tailwind enabled.

### Step 2: Create the Exact Folder Tree

Generate the following project directory structure and create placeholder or functional files for each:

```text
├── .env.example
├── ARCHITECTURE.md
├── astro.config.mjs
├── package.json
├── tailwind.config.mjs
├── tsconfig.json
├── supabase/
│   └── schema.sql                  # Complete initial Postgres DDL (tables & indexes)
└── src/
    ├── env.d.ts
    ├── layouts/
    │   └── JoyStudioLayout.astro   # Main dark-themed Joy-Studio shell
    ├── lib/
    │   ├── supabase.ts             # Supabase client factory
    │   ├── redis.ts                # Upstash Redis client & leaderboard helper functions
    │   └── types.ts                # Shared TypeScript interfaces (Game, ScoreRun, LeaderboardEntry)
    ├── components/
    │   ├── catalog/
    │   │   └── GameCard.astro      # Pure HTML/CSS zero-JS game card for SEO grids
    │   └── islands/
    │       ├── Leaderboard.svelte  # Client island: fetches & displays live Redis rankings
    │       └── IframeDebugger.svelte # Client island: listens to window.postMessage from GameArter iframe
    └── pages/
        ├── index.astro             # Home catalog grid (Joy-Studio front page)
        ├── games/
        │   └── [slug].astro        # Game play page (Iframe + Leaderboard Island + Debugger Island)
        └── api/
            ├── scores/
            │   └── [gameSlug].ts   # GET (fetch top 100 from Redis) & POST (validate, log to Supabase, ZADD to Redis)
            └── webhooks/
                └── provider-score.ts # POST endpoint for trusted Server-to-Server (S2S) score webhooks
```
````

### Step 3: Write `ARCHITECTURE.md`

Create a comprehensive `ARCHITECTURE.md` file in the root directory documenting:

- The Joy-Studio system architecture diagram (using Mermaid.js).
- The data flow between the GameArter Iframe, Joy-Studio API routes, Supabase Postgres, and Upstash Redis.
- How the Two-Tier Leaderboard & Anti-Cheat rollback logic works (handling both High-Score `DESC` and Fastest-Time `ASC` boards).
- Instructions on how to run the local environment and use the `IframeDebugger.svelte` component to test GameArter games.

### Step 4: Write `supabase/schema.sql`

Write the complete PostgreSQL schema inside `supabase/schema.sql` including:

1. `games` table: `id` (UUID), `slug` (TEXT UNIQUE), `title` (TEXT), `provider` (TEXT default 'gamearter'), `provider_game_id` (TEXT), `embed_url` (TEXT), `thumbnail_url` (TEXT), `ranking_direction` (TEXT check 'DESC' or 'ASC'), `score_source_type` (TEXT check 's2s_webhook', 'client_event', 'provider_widget'), `is_published` (BOOLEAN default false), `provider_metadata` (JSONB), `created_at` (TIMESTAMPTZ).
2. `score_runs` table: `id` (UUID), `game_id` (UUID FK), `user_id` (UUID), `player_name` (TEXT), `score` (NUMERIC), `provider_run_id` (TEXT UNIQUE NULLABLE for deduplication), `is_verified` (BOOLEAN default false), `is_flagged` (BOOLEAN default false), `raw_payload` (JSONB), `created_at` (TIMESTAMPTZ).
3. Include appropriate indexes and one seed record in `games` for a test GameArter title so the `/games/test-game` route works out of the box in Joy-Studio.

### Step 5: Implement the Phase 1 Spike Code

Do not leave the core files empty. Implement clean, working boilerplate code for:

1. **`src/lib/redis.ts`**: Include graceful fallback/mock data if `.env` keys for Upstash/Supabase are not yet populated, so the Joy-Studio dev server runs immediately without crashing.
2. **`src/components/islands/IframeDebugger.svelte`**: Attach a `window.addEventListener('message', ...)` listener on mount. Display a collapsible developer console below the game iframe that logs every cross-origin message received from the iframe (timestamp, origin, and JSON payload), plus a "Simulate Score Event" button that fires a test POST request to `/api/scores/[gameSlug]`.
3. **`src/components/islands/Leaderboard.svelte`**: Render a sleek arcade leaderboard showing Rank, Player, Score, and Verification badge (`Verified` vs `Casual/Unverified`). Allow refreshing scores without reloading the page.
4. **`src/pages/games/[slug].astro`**: Render the responsive 16:9 game iframe container, the `Leaderboard.svelte` island, and the `IframeDebugger.svelte` island wrapped inside `JoyStudioLayout.astro`.

---

## Deliverable Checklist

Before finishing, verify that:

- [ ] Project name is `joy-studio` in `package.json`.
- [ ] All packages are installed and `package.json` is valid.
- [ ] `ARCHITECTURE.md` and `supabase/schema.sql` are thoroughly written.
- [ ] The folder tree matches the specification 100%.
- [ ] `npm run dev` starts cleanly without crashing, even before real Supabase/Upstash credentials are added to `.env` (use graceful mocked fallbacks in development when env vars are missing).

```

```
