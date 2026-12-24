# Joy Studio

[Vercel production](https://joy-studio-three.vercel.app/) · [Cloudflare Pages](https://joy-studio-88l.pages.dev/) · [Implementation plan](PHASED_PLAN.md) · [Phase 1 checks](PHASE1_REVIEW.md) · [Architecture](ARCHITECTURE.md) · [Optional scoreboards](SCOREBOARDS.md)

Joy Studio is a static Astro and Svelte arcade for families. The catalog includes 25 reviewed games from 128 GameArter records. The [Discover 12 more button](https://joy-studio-three.vercel.app/#discover) sits below the 12 cards. Each click replaces the group, leaving favorites intact. The family notes cover age guidance, controls and themes. Third-party games and ads can change.

## Run locally

Use Node 26.13.1 from `.nvmrc` and npm 12.2.3. Run a fresh install when switching from Astro 5 to 7. The default site requires no storage credentials.

```sh
npm ci
npm run dev
```

Open [the arcade](http://localhost:4321/) or the [development lab](http://localhost:4321/games/test-game). The lab uses a local iframe and process-local scores when storage settings are absent. Only development serves the lab, example HTML and message debugger.

## Check the static release

```sh
npm run check
npm test
npm run build
npm run check:static
npm run check:preview
npm run scoreboard:report
npm run preview
```

`dist/` contains only the static site. The output check compares both discovery feeds, game URLs and related links with the family catalog, checks the player waits for an explicit start and rejects developer assets, Workers and score routes. An empty or incomplete release needs review even if the build succeeds.

The automatic preview check starts a temporary server on loopback, compares five responses with the files in `dist/` and expects the custom 404 for five missing paths. Use `npm run preview` for a manual session.

For the browser tests, install the Chromium headless shell once with `npx playwright install chromium --only-shell`, then run `npm run check:browser` after a build. Linux hosts may also need the Playwright system libraries. These tests substitute a local frame and thumbnails to exercise the arcade independently of live games and ads.

Run `npm run audit:release` to save the full npm result in the ignored `.release/` folder. It returns npm's exit code, including a failure when findings remain. Review [the dependency record](PHASE1_REVIEW.md) before release.

## Rehearse a release

After the Chromium installation, run `npm run check:release` from a clean install. This checks the SQL import, builds the static output and exercises the main journeys with provider images and the game frame blocked. Run `npm run audit:release` separately and review the findings. See the [Phase 2 release record](PHASE2_REVIEW.md).

Run `npm run release:archive` after the checks pass. Optionally pass a full commit ID after `--`. Keep the generated folder in `.release/` private. Its manifest ties the approved feed, withdrawal list, source inputs and host settings to one static build.

Run `npm run check:restore` for a temporary rebuild that withdraws one game and tests stale browser selections. To rehearse with an archived catalog, run `npm run check:restore -- <archive-id>` after rebuilding the current catalog. The drill uses current code and dependencies. It leaves the real catalog and release folder unchanged.

## Review a title

1. Inspect the local provider record with `npm run catalog:review -- sheepdog-roundup`. This prints the review fingerprint without changing a decision.
2. Check the description, controls, age, themes, advertising, external links and actual gameplay. Write a concise description and notes for parents. Document the date, minimum age and reviewed fingerprint in `src/data/family-reviews.json`. Withhold records with no guidance, 18+ content or unresolved suitability questions.
3. Run the release checks. Confirm a pre-play note, the game URL, a saved favorite and a related card. A provider update that changes reviewed inputs suspends the listing until reviewed again.
4. To withdraw a title, add its slug to `src/data/withdrawn-games.json`. The list overrides any old approval. Removing a review or setting `is_published` to false also hides the title. Carry the latest removals and reviews into any rollback, rebuild and replace the entire output. Keep score history intact.

## Player experience

Each card shows provider age guidance. Play loads the third-party frame on demand. The [family guide](http://localhost:4321/families/) explains supervision, storage and ads. Games manage their own progress. The static site has no score endpoints.

The home page shows up to 12 cards. Larger catalogs include a complete list of links below the cards, accessible without JavaScript. With at least 24 eligible titles, Discover 12 more exhausts unseen choices before reshuffling. Consecutive groups never overlap. A successful selection reloads and focuses the new cards. Blocked session storage uses an in-page update. Favorites persist locally, synchronize across tabs and work on related cards. If storage is unavailable, favorites last on the page only.

The build creates a minimal `/catalog/discovery.json` plus a revision-specific copy used by the browser. Saved selections use slug lists and a revision. The current feed determines which saved games can appear. A failed feed request keeps the original links available.
