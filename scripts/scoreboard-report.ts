import { catalog } from '../src/lib/catalog';
import { scoreSupport } from '../src/lib/score-support';

// Uses the same catalog as the site; never infers score access from a game name
// or from the presence of a score counter in a cross-origin frame.
const games = catalog.games;
console.log(`Family catalog ${catalog.revision}`);
const rows = games.map((game) => ({
  slug: game.slug,
  source: game.score_source_type,
  leaderboard: scoreSupport(game).available ? 'configured' : 'unavailable',
  direction: game.ranking_direction,
}));
console.table(rows);
console.log(
  `${rows.filter((row) => row.leaderboard === 'configured').length}/${rows.length} games configured for Joy Studio leaderboards. Configuration does not prove a working score connection; validate each adapter before enabling.`,
);
