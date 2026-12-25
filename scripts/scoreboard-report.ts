import { catalogs } from '../src/lib/catalog';
import { sections, sectionNames } from '../src/lib/sections';
import { scoreSupport } from '../src/lib/score-support';

// Uses the same catalog as the site; never infers score access from a game name
// or from the presence of a score counter in a cross-origin frame.
const rows = sections.flatMap(section => catalogs[section].games.map(game => ({
  section: sectionNames[section],
  slug: game.slug,
  source: game.score_source_type,
  leaderboard: scoreSupport(game).available ? 'configured' : 'unavailable',
  direction: game.ranking_direction,
})));
console.table(rows);
console.log(
  `${rows.filter((row) => row.leaderboard === 'configured').length}/${rows.length} games configured for Joy Studio leaderboards. Configuration does not prove a working score connection; validate each adapter before enabling.`,
);
