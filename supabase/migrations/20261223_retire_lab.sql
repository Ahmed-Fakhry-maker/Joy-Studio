-- Review in a disposable database first. Preserve game IDs and score history.
begin;
alter table public.games alter column score_source_type set default 'provider_widget';
update public.games set is_published = false
where id = '00000000-0000-4000-8000-000000000001'
  and slug = 'test-game' and provider_metadata @> '{"fixture":true}'::jsonb;
-- Review these separately. Do not silently reclassify any saved scores.
select id, slug, is_published from public.games
where score_source_type = 'client_event' and is_published;
commit;
