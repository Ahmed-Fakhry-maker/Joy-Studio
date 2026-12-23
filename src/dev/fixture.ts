import type { Game } from '../lib/types';

export const fixture: Game = {
  id: '00000000-0000-4000-8000-000000000001',
  slug: 'test-game',
  title: 'The GameArter lab',
  description: 'Local iframe message and score testing.',
  provider: 'gamearter',
  provider_game_id: null,
  embed_url: '/demo-game.html',
  thumbnail_url: null,
  ranking_direction: 'DESC',
  score_source_type: 'client_event',
  is_published: false,
  provider_metadata: { fixture: true },
};
