# Joy Studio

[Vercel production](https://joy-studio-three.vercel.app/) · [Cloudflare Pages](https://joy-studio-88l.pages.dev/) · [Implementation plan](PHASED_PLAN.md) · [Phase 1 checks](PHASE1_REVIEW.md) · [Architecture](ARCHITECTURE.md) · [Optional scoreboards](SCOREBOARDS.md)

Joy Studio is a static Astro and Svelte arcade. The local catalog covers all 128 GameArter records across 16 genres. The home page and its rotating selection of 12 games draw only from Family. The directory uses the VectorCraft artwork in `public/categories.svg`.

| Section | Games | Entry |
| --- | ---: | --- |
| Family at `/games/` | 25 | Each has a family review and provider age guidance. |
| Unrated at `/unrated/` | 102 | No Joy Studio family review. Of these, 91 have no provider age and 11 have a provider age label. A notice appears before browsing. |
| Adults at `/adults/` | 1 | Simulated gambling. Visitors must confirm they are 18 or older before browsing. |

The two prompts are browser acknowledgements. Static pages and feeds are public. Returning to Family clears the acknowledgement in that tab. Search, recommendations, favorites, imports and recent games stay within each section. Games and ads can change.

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
npm run check:sections
npm run scoreboard:report
npm run preview
```

`dist/` contains only the static site. The output check compares game URLs and related links with each section's feed, checks the category artwork, confirms players wait for an explicit start and rejects developer assets, Workers and score routes. An empty or incomplete release needs review even if the build succeeds.

The automatic preview check starts a temporary server on loopback, compares every canonical page, sitemap and feed with the files in `dist/` and expects the custom 404 for eight missing paths. Use `npm run preview` for a manual session.

For the browser tests, install the Chromium headless shell once with `npx playwright install chromium --only-shell`, then run `npm run check:browser`, `npm run check:directory`, `npm run check:features` and `npm run check:outages` after a build. Linux hosts may also need the Playwright system libraries. These tests substitute or block provider resources to exercise the arcade independently of live games and ads. See the [Phase 3 review](PHASE3_REVIEW.md) for results and remaining checks.

Run `npm run audit:release` to save the full npm result in the ignored `.release/` folder. It returns npm's exit code, including a failure when findings remain. Review [the dependency record](PHASE1_REVIEW.md) before release.

## Rehearse a release

After the Chromium installation, run `npm run check:release` from a clean install. This checks the SQL import, builds the static output and exercises the main journeys with provider images and the game frame blocked. Run `npm run audit:release` separately and review the findings. See the [Phase 2 release record](PHASE2_REVIEW.md).

Run `npm run release:archive` after the checks pass. Optionally pass a full commit ID after `--`. Keep the generated folder in `.release/` private. Its manifest ties the approved feed, withdrawal list, source inputs and host settings to one static build.

Run `npm run check:restore` for a temporary rebuild that withdraws one game and tests stale browser selections. To rehearse with an archived catalog, run `npm run check:restore -- <archive-id>` after rebuilding the current catalog. The drill uses current code and dependencies. It leaves the real catalog and release folder unchanged.

## Review a title

1. Inspect the local provider record with `npm run catalog:review -- sheepdog-roundup`. This prints the review fingerprint without changing a decision.
2. Check the description, controls, age, themes, advertising, external links and actual gameplay. For Family, write notes for parents and document the date, minimum age and fingerprint in `src/data/family-reviews.json`. Exclude titles with no age, 18+ content or unresolved suitability questions from Family. To list a title elsewhere, record the section, fingerprint, description and Arabic controls in `src/data/section-listings.json`. Remove the previous entry when moving a title between sections.
3. Run the release checks. Confirm a pre-play note, the game URL, a saved favorite and a related card. A provider update that changes reviewed inputs suspends the listing until reviewed again.
4. To withdraw a title, add its slug to `src/data/withdrawn-games.json`. The list overrides any old approval. Removing a review or setting `is_published` to false also hides the title. Carry the latest removals and reviews into any rollback, rebuild and replace the entire output. Keep score history intact.

## Player experience

Each card shows provider age guidance. Play loads the third-party frame on demand. The [family guide](http://localhost:4321/families/) explains supervision, storage and ads. Games manage their own progress. The static site has no score endpoints.

The home page shows up to 12 cards. With at least 24 eligible titles, Discover 12 more exhausts unseen choices before reshuffling. Consecutive groups never overlap. A successful selection reloads and focuses the new cards. Blocked session storage uses an in-page update. Favorites persist locally, synchronize across tabs and work on related cards. If storage is unavailable, favorites last on the page only.

[All games](http://localhost:4321/games/) lists every reviewed title alphabetically, 12 per page. Genre links and pagination work without JavaScript. Search matches words from the title and reviewed genres across the selected collection. Back restores the card and search in that history entry. Copy link uses the public page URL and excludes search terms and favorites. The sitemap and canonical URLs use the production origin configured in `astro.config.mjs`.

Use Tested controls or Quick rounds to narrow the Family directory. Surprise me previews one of the current matches and leaves discovery history alone. Each Family game has a dated desktop play check. The other sections show provider instructions. Quick rounds includes measured first rounds of up to two minutes and names the mode where relevant. Actual play times vary.

When adding or refreshing a title, follow the [play and availability log](GAME_AVAILABILITY.md) and record the observed inputs against the reviewed fingerprint in `src/data/play-tests.json`. After building, `npm run check:features` covers Family and `npm run check:sections` covers the other player pages, using simulated provider frames. Verify gameplay separately on the live provider.

On the home page, Recently played is off by default. Opting in stores up to ten unique slugs after Play game. Clearing the list keeps the preference. Switching it off deletes the key. Move favorites exports a local JSON file containing version 1 and a slugs array. Imports accept up to 64 KiB and 500 entries. After validation the player can review the new titles and skipped count before merging. No account or upload is involved.

The language switch changes navigation, player help, the family guide and saved actions in place. GameArter controls its own language. Maintain Arabic UI labels in `src/lib/arabic.ts`, Family hints in `src/data/arabic-controls.json` and the remaining hints in `src/data/section-listings.json`. Report a problem prepares a selectable local summary with only the game title, canonical URL and category.

The player asks for confirmation before restarting. The exit button stays above the game in fullscreen. Browsers that refuse fullscreen get an expanded in-window view with the same iframe.

The build creates a Family feed at `/catalog/discovery.json` plus a revision-specific feed for each nonempty section. Discovery stores a revision and slug lists. The current feed determines which saved games can appear. A failed or mismatched feed keeps the original links and saved list available for retry. Once a valid feed loads, the section offers to remove unavailable favorites.
