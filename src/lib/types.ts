export type Direction = 'ASC' | 'DESC';
export interface Game {
  id: string;
  slug: string;
  title: string;
  description: string;
  provider: string;
  provider_game_id: string | null;
  embed_url: string;
  thumbnail_url: string | null;
  ranking_direction: Direction;
  score_source_type: 's2s_webhook' | 'client_event' | 'provider_widget';
  is_published: boolean;
  provider_metadata: Record<string, unknown>;
}
export interface ScoreRun {
  id: string;
  game_id: string;
  user_id: string;
  player_name: string;
  score: number;
  provider_run_id: string | null;
  is_verified: boolean;
  is_flagged: boolean;
  raw_payload: unknown;
  created_at: string;
}
export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  player_name: string;
  score: number;
  is_verified: boolean;
}
