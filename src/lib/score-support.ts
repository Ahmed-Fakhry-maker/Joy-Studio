import type { Game } from './types';

// Provider widgets may keep their own scores; they do not establish a bridge
// to Joy Studio. Unknown source types must also remain disabled.
export function scoreSupport(game: Pick<Game, 'score_source_type'>) {
  switch (game.score_source_type) {
    case 'client_event':
      return {
        available: true,
        label: 'Casual leaderboard',
        description:
          'Scores are submitted by the browser and are not independently verified.',
      };
    case 's2s_webhook':
      return {
        available: true,
        label: 'Provider leaderboard',
        description:
          'Scores are submitted through the configured provider connection.',
      };
    default:
      return {
        available: false,
        label: 'Leaderboard unavailable',
        description:
          'This game does not currently share scores with Joy Studio.',
      };
  }
}
