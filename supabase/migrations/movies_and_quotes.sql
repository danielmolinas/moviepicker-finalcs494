create table public.movies (
  id text primary key,
  title text not null,
  raw_year text not null,
  release_year integer,
  tmdb_id integer check (tmdb_id > 0)
);

create table public.quotes (
  id text primary key,
  movie_id text not null references public.movies (id),
  dialogue text not null check (length(btrim(dialogue)) > 0)
);

create index quotes_movie_id_idx on public.quotes (movie_id);

alter table public.movies enable row level security;
alter table public.quotes enable row level security;

revoke all on public.movies, public.quotes from anon, authenticated;
grant select on public.movies, public.quotes to service_role;

