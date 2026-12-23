# Phase 1 static preview

Reviewed 23 December 2026 against GitHub `main` at [91e34a7](https://github.com/Ahmed-Fakhry-maker/Joy-Studio/commit/91e34a79ba5298b1540984b4dc4352ba1ddf70fb). Phase 1 closed with 18 completed tasks and two owner waivers. The changes were included in the [Phase 2 candidate](PHASE2_REVIEW.md).

## 1.1 and 1.3 · Dependencies and exposure

The Windows environment could not reach the npm registry. A temporary Linux sandbox checked out the public commit and ran the migration with Node 26.13.1 and npm 12.2.3. npm 11.21.3 resolved the intermediate lockfiles after npm 12 rejected a transitive registry tarball during resolution. npm 12 wrote the final lockfile and ran every clean install, audit and test. The final source, configuration, tests and lockfile matched the workspace by SHA-256 after line-ending normalization.

| Stage | Lockfile SHA-256 prefix | Critical | High | Moderate | Low | Total |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 20 December historical record | unavailable | 1 | 8 | 3 | 3 | 15 |
| Production source, Astro 5.18.2 | `3ab4bc3ee75c` | 1 | 10 | 2 | 3 | 16 |
| Intermediate Astro 6.4.8 | `ef2c469572bd` | 1 | 3 | 4 | 1 | 9 |
| Candidate Astro 7.5.3 | `c475fd0b4363` | 0 | 2 | 5 | 0 | 7 |

Counts refer to affected package entries, including inherited findings. The new baseline adds `domutils` and raises `css-select` from moderate to high. Raw reports are in the ignored local folder `.release/` as `audit-91e34a7.json`, `audit-astro6.json` and `audit-astro7.json`. All three audits returned 1. Run `npm run audit:release` to record a fresh report keyed by the current lockfile digest. An unavailable endpoint fails the command.

| Package group in the original audit | Inputs and current disposition |
| --- | --- |
| `astro`, `sharp` | The [AVIF advisory](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) applies before Astro 7.2.8. The candidate resolves Astro 7.5.3 and Sharp 0.35.6. Both builds use passthrough. Provider thumbnails load as browser images. Publication tests reject SVG, AVIF and misleading suffixes. The static site has no upload or image conversion service. Astro still inherits SVG findings. |
| `@astrojs/svelte`, `@astrojs/tailwind`, `esbuild` | Repository components, classes and scripts are build inputs. No provider-authored slots or templates. Svelte integration 8.1.2 on Astro 6 moved to 9.1.7 on Astro 7 with Svelte 5.59.2. Tailwind 4.3.5 runs through Vite and scans only source files. The legacy adapter was removed. esbuild 0.28.2 remains in tooling. |
| `@astrojs/cloudflare`, `wrangler`, `miniflare`, nested `undici` and `ws` | Only the optional Worker uses adapter-managed requests. The local simulator handles test HTTP and development connections. The adapter moved from 13.7.0 to 14.4.11 with Wrangler 4.177.0. No adapter, emulator or API handler ships in the default output. |
| Nested `zod`, `zod-to-ts` | The flagged copies came from framework schemas and the Worker simulator. The optional server validates JSON with the direct Zod 4 dependency. The new audit clears the flagged nested packages. |
| `svgo`, `css-select`, `css-what`, `domutils` | These process SVG markup and CSS selectors when SVG optimization is enabled. The project has no configured SVG optimizer. Local icons are copied as static files or authored in components. Imported media reaches neither the optimizer nor the selector parser. |

**Open dependency review · expires 6 January 2027.** The application engineer owns all seven entries. High findings affect `domutils` and `css-select`. Moderate findings affect `css-what`, `svgo`, `astro`, `@astrojs/svelte` and `@astrojs/cloudflare`. The last three inherit the same SVG chain. No path from a request or external upload to this build tool was identified. Keep SVG optimization off. Recheck before release, at expiry, or before changing media inputs. Do not ship a reachable critical issue. The audit remains nonzero and no production exception was approved.

SVGO 4.1.0 and css-select 6 require css-what 7, and css-select requires domutils 3. Patched versions reported by npm are outside those ranges. Revisit compatible upstream releases instead of forcing transitive majors or accepting the suggested Astro downgrade. See the [selector advisory](https://github.com/advisories/GHSA-4x64-245j-54h4) and [DOM processing advisory](https://github.com/advisories/GHSA-42h4-gpjh-8xhf).

## 1.2 to 1.4 · Build and route checks

Followed the [Astro 6](https://docs.astro.build/en/guides/upgrade-to/v6/) and [Astro 7](https://docs.astro.build/en/guides/upgrade-to/v7/) migration guides in order. The intermediate build passed clean installation, checks, 21 tests, both builds, artifact inspection and scoreboard reporting before the next upgrade. The final clean run passed the following checks with exit code 0.

| Check | Evidence |
| --- | --- |
| Installation and types | 419 packages installed. Astro checked 47 files with zero errors, warnings or hints. Svelte reported zero errors and warnings. |
| Unit and route tests | 23 of 23 passed, including two new regressions for provider media and Worker bindings. |
| Static build and inventory | 28 files, 12 of 12 titles reachable, matching discovery feeds, revision `7652318e8f05d36e`, zero score integrations. |
| Preview | Home, family guide, one game and both feeds returned 200 with the proposed headers. The retired game, demo HTML, random URL, score and webhook paths returned 404 with the custom page. Astro preview supplies its own error responses. Verify final error-page headers on the host. |
| Score fixture | In an isolated copy, Wordtide advertised `client_event`. The static build, preview and browser tests still passed with zero API requests and no leaderboard. No imported game changed in the project. |
| Optional Worker | A separate local Wrangler run returned 409 for unsupported scores, 404 for the retired game and 401 for a webhook without authorization. All three responses were JSON with `Cache-Control: no-store`. The development lab separately received a sample frame score. |

[Joy Studio on Vercel](https://joy-studio-three.vercel.app/) uses the linked GitHub main branch and Astro. The project reported zero custom routing rules. The candidate targets only `dist/`. Keep `dist-backend/` separate. The owner waived independent verification of attached Functions and Workers for Phase 1 (`1.4.1.2`). The historical Cloudflare Pages configuration was unavailable for inspection.

## 1.5 · Browser policy and rollback

The [Vercel configuration](vercel.json) supplies the global rules. The build writes the equivalent [Pages headers](https://developers.cloudflare.com/pages/configuration/headers/) to `dist/_headers`. The preview uses the same values. The CSP is report-only. The reporting group has no remote receiver. Use local browser diagnostics and the browser test for violations. The other two response headers apply immediately.

| Resource | Reason |
| --- | --- |
| Scripts | Same-origin bundles and three SHA-256 hashes for the logo script and Astro hydration. The artifact check detects changed inline script bodies. |
| Styles | Local CSS and inline styling for component layout, generated cards and animated controls. |
| Images and frames | Local icons, GameArter thumbnails and a game frame at `https://www.gamearter.com` only after Play. Thumbnails suppress referrers. Cross-origin navigation uses the origin-only referrer policy. |
| Connections | The parent page reads same-origin discovery JSON. Provider activity inside the cross-origin frame must be reviewed separately. |
| Embedding and other resources | No parent sites, plug-ins, forms or base URL changes are proposed. Other sources default to none. Content-type sniffing is disabled. |

Headless Chromium compared the previous and current builds. Each measured box matched at the three widths. Tests verified keyboard joystick movement, button feedback, saving across reload, focus restoration, click-to-play, instructions, fullscreen entry and exit, and canceling or confirming restart. Browser tests substitute thumbnails and a game frame. No unexpected policy diagnostics appeared.

| Width | Joystick | Catalog card | Saved card | Player introduction |
| ---: | ---: | ---: | ---: | ---: |
| 320 | 276 × 340 | 276 × 320 | 276 × 320 | 276 × 475 |
| 390 | 346 × 340 | 346 × 316 | 346 × 316 | 346 × 489 |
| 1440 | 577 × 515 | 411 × 348 | 580 × 413 | 936 × 305 |

The rollback rehearsal switched from the candidate to the previous build and back. Five routes passed each time. A deliberate data-image probe produced a report-only violation on the candidate, none after restoration, then the same diagnostic on reapplication. The ignored local archives `.release/phase0.zip` and `.release/phase1.zip` contain the corresponding static outputs. Restore a complete matching build and its host configuration together. Reapply current withdrawals before any public rollback.

The owner waived the live provider and device checks for Phase 1 (`1.5.2.1`). The policy remains report-only. The simulated frame test verifies the declared permission and the surrounding controls only.
