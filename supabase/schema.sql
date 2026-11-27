create extension if not exists pgcrypto;

create table public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,80}$'),
  title text not null,
  description text not null default '',
  provider text not null default 'gamearter',
  provider_game_id text,
  embed_url text not null,
  thumbnail_url text,
  ranking_direction text not null default 'DESC' check (ranking_direction in ('DESC', 'ASC')),
  score_source_type text not null default 'client_event' check (score_source_type in ('s2s_webhook', 'client_event', 'provider_widget')),
  is_published boolean not null default false,
  provider_metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create unique index games_provider_id on public.games(provider, provider_game_id) where provider_game_id is not null;
create index games_published on public.games(slug) where is_published;

create table public.score_runs (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id),
  user_id uuid not null,
  player_name text not null check (char_length(player_name) between 1 and 32),
  score numeric not null check (score >= 0 and score <= 1000000000000),
  provider_run_id text unique,
  is_verified boolean not null default false,
  is_flagged boolean not null default false,
  raw_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index score_runs_personal_best on public.score_runs(game_id, user_id, score) where not is_flagged;
create index score_runs_history on public.score_runs(game_id, created_at desc);

-- Score facts are immutable. Only moderation flags can change.
create function public.protect_score_run() returns trigger language plpgsql set search_path = public as $$
begin
  if TG_OP = 'DELETE' then raise exception 'Score runs cannot be deleted'; end if;
  if (to_jsonb(new) - 'is_flagged') is distinct from (to_jsonb(old) - 'is_flagged') then
    raise exception 'Only is_flagged may be updated';
  end if;
  return new;
end;
$$;
create trigger immutable_score_runs before update or delete on public.score_runs for each row execute function public.protect_score_run();

alter table public.games enable row level security;
alter table public.score_runs enable row level security;
create policy published_catalog on public.games for select to anon, authenticated using (is_published);
-- Score writes/reads use the server service role; raw payloads never go to public clients.
revoke all on public.score_runs from anon, authenticated;
grant select on public.games to anon, authenticated;

insert into public.games(id, slug, title, description, embed_url, is_published, provider_metadata)
values ('00000000-0000-4000-8000-000000000001', 'test-game', 'The GameArter lab',
  'Explore iframe messages and your next high score.', '/demo-game.html', true,
  '{"fixture":true,"note":"Replace embed_url with a provider-approved GameArter URL. No provider title was supplied."}');
