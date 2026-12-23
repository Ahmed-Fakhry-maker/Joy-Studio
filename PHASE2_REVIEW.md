# Phase 2 static release checks

Reviewed 23 December 2026 against [91e34a7](https://github.com/Ahmed-Fakhry-maker/Joy-Studio/commit/91e34a79ba5298b1540984b4dc4352ba1ddf70fb). The owner requested publication to Vercel after testing. The release includes the [Phase 1 upgrade](PHASE1_REVIEW.md). The family catalog stays at `7652318e8f05d36e`, with 12 reviewed listings and no scoreboards.

## Build and capacity

A clean install on Node 26.13.1 and npm 12.2.3 installed 419 packages. `npm run check:release` exited 0. Type checks reported no issues, 24 tests passed, 10 HTTP checks passed and all 12 games were reachable. The optional backend built separately and is excluded from the deployment.

| Measurement | Tested build |
| --- | --- |
| Local archive ID | `3f9c658da0a82d646402f7376c56440bf50c4eef9c2c21df318afef00584edf1` |
| Output | 28 files, 219,895 bytes |
| Largest file | `_astro/client.vrIX8xKq.js`, 47,598 bytes |
| Links and assets | 175 checked, 0 broken |

The `joy-studio` project belongs to the ahmed-fakhry [Hobby](https://vercel.com/docs/plans/hobby) team. Seven shared deployments were visible over the preceding 25 hours before release. That leaves an estimated 93 of the [100 daily deployments](https://vercel.com/docs/limits) before preview and production. Reserve at least two for urgent removals. No paid integration was attached to the project. No billing cycle data was returned, so this is a capacity check, not an invoice. The output also fits the [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) of 20,000 files and 25 MiB per file.

The separate `npm run audit:release` exited 1 with the same two high and five moderate findings documented in Phase 1. No critical findings. A build with SVGO imports blocked produced byte-identical output. Keep the dependency review open through 6 January 2027.

## Network and provider failures

The static build ran without backend credentials. With backend and hosted search traffic blocked, home, discovery and favorites worked. Single and total thumbnail outages preserved card dimensions, titles, links and favorites on initial and dynamically created cards. The CSS placeholder needs no retry. Blocking the game frame left instructions, navigation and recommendations available.

| Request owner | Observed destinations and purpose |
| --- | --- |
| Joy Studio | Same origin for pages, assets and JSON. www.gamearter.com for thumbnails and the selected game frame. No requests to scoring, database, hosted search, analytics or AI services. |
| Glowmoth frame | www.gamearter.com for the game and its resources. static.cloudflareinsights.com for a provider analytics script. |

After unblocking the provider and choosing Reload, collecting the first light in Glowmoth changed the counter from 0/6 to 1/6. All 12 game URLs and their thumbnails returned HTTP 200 without redirects. This sample does not close the earlier physical-device, advertising and publisher checks.

## Restore and import review

The local archive stores the tested output, lockfile, host configuration, catalog, reviews and withdrawal list with hashes. A clean rebuild of the previous revision honored a simulated withdrawal before publication. A separate recovery drill removed Wordtide from the candidate in 3.292 seconds. The resulting revision `d91db56695ee2357` had 11 reachable games and 162 valid links. The removed URL and old feed returned 404. The slug disappeared from output and stale saved selections. No database was used.

A 25-game fixture exposed missing HTML links beyond the initial selection. After adding a compact list for larger catalogs, all 25 games were reachable with images blocked. All 24 remaining games were reachable after the simulated withdrawal in 3.604 seconds. The real catalog was unchanged.

All 120 bundled records matched the SQL seed without executing it. No provider, origin, controls or age guidance changes were detected. The 12 reviewed descriptions are editorial overrides. Recheck any inconclusive provider response before changing a listing.

Repeat the static checks with Phase 3 directory, search and recovery features. Modules 2.6 through 2.8 remain deferred until backend work begins.
