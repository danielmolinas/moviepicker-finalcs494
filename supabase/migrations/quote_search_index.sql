create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;

create index quotes_dialogue_trgm_idx
  on public.quotes using gin (dialogue extensions.gin_trgm_ops);

analyze public.quotes;