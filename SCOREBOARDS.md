# Per-game scoreboards

The static release has no leaderboard API. Use `npm run scoreboard:report` for the reviewed local catalog inventory. It reads the bundled snapshot even if a database is configured. A configured source still needs an independently tested provider connection.

The development server and optional backend build provide the following responses. Score storage is skipped for unsupported titles. A signed-out POST can receive 401 before the route checks a game’s score capability.

| Request | Result |
| --- | --- |
| GET a missing or withheld game | 404 |
| GET a provider-managed game | 409 `SCORES_UNSUPPORTED` |
| Valid same-origin score POST without a session outside demo mode | 401 |
| Valid authenticated score submission to a provider-managed game | 409 `SCORES_UNSUPPORTED` |
| POST to a webhook without a configured secret | 503 |

## Enabling a game

1. Obtain the game's documented score contract from its developer or provider. Confirm the score meaning, ranking direction, game modes, player identity, and when a run ends. Scores from different modes must not share a board unless their rules are equivalent.
2. Prefer a provider server connection. Implement its authentication/signature and identity mapping before adapting it to the existing normalized webhook. The current webhook is a generic Joy Studio contract, not a GameArter integration. Keep the secret on the server.
3. If only browser events exist, implement a game-specific listener that checks both `event.origin` and `event.source`, validates the documented payload, and submits with the signed-in Joy Studio session. Browser scores remain casual/unverified. The development debugger is a test tool, not a production adapter.
4. Test real completed runs, personal-best updates, repeat delivery, invalid payloads, player mapping, and both better/worse scores. Confirm rankings refresh without replacing the iframe. Set `score_source_type` to `s2s_webhook` or `client_event` only after its adapter works. Set `ranking_direction` to `DESC` for highest score or `ASC` for lowest time. Rebuild static pages after configuration changes.
5. Keep unsupported titles as `provider_widget`. Do not scrape frame contents, accept manually typed scores, or assume arbitrary postMessage events contain valid results.

## Provider findings — December 2, 2026

- GameArter's current developer page describes leaderboards as a future module: https://www.gamearter.com/developers
- Legacy SDK documentation describes developer-integrated leaderboard events: https://www.gamearter.com/docs/html5/lite-sdk
- The catalog connector provides embed URLs and metadata, but no score API or per-game leaderboard capability field.
- Public pages for Snake and Tetris show in-game score counters. That does not establish score export to a parent website. The Royal 3-Card Casino page could not be retrieved through the research tool. Direct script inspection was blocked by the execution environment's network restrictions. No production score bridge has been verified for these pilot titles.

The next integration depends on a documented provider contract or cooperation from an individual game developer. No provider message format is invented here.
