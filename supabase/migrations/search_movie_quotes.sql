create or replace function public.search_movie_quotes(
    search_pattern text,
    seen_movie_ids text[]
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$ 
    with matching_quotes as materialized (
        select q.id, q.movie_id, q.dialogue
        from public.quotes q
        join public.movies m on m.id = q.movie_id
        where m.tmdb_id is not NULL
            and q.dialogue ~* search_pattern
    ),
    picked_movie as (
        select movie_id
        from matching_quotes
        where movie_id <> all(coalesce(seen_movie_ids, array[]::text[]))
        group by movie_id
        order by random()
        limit 1
    ),
    picked_quote as (
        select q.id, q.movie_id, q.dialogue
        from matching_quotes q
        join picked_movie m using (movie_id)
        order by random()
        limit 1
    )
    select coalesce(
        (
            select jsonb_build_object(
                'status', 'match',
                'quoteId', id,
                'movieId', movie_id,
                'quote', dialogue
            )
            from picked_quote
        ),
        jsonb_build_object(
            'status',
            case when exists (select 1 from matching_quotes)
            then 'exhausted'
            else 'no_matches'
        end
        )
    );
$$;


revoke execute on function public.search_movie_quotes(text, text[])
    from public, anon, authenticated;

grant execute on function public.search_movie_quotes(text, text[])
    to service_role;