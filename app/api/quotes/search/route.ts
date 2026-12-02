import { parseQuoteSearch } from "@/lib/quoteSearch"
import { createServerDatabase } from "@/lib/supabaseServer"

type SearchResult =
  | { status: "no_matches" | "exhausted" }
  | { status: "match", quote: string, quoteId: string, movieId: string }

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const search = parseQuoteSearch(body?.query)

  if (!search) {
    return Response.json(
      { error: "Enter a word or phrase between 1 and 80 characters." },
      { status: 400 },
    )
  }

  const history: unknown =
    body.seenMovieIds === undefined ? [] : body.seenMovieIds

  if (
    !Array.isArray(history) ||
    history.length > 1_000 ||
    !history.every(
      (id: unknown) => typeof id === "string" && /^m\d{1,12}$/.test(id),
    )
  ) {
    return Response.json({ error: "Invalid movie history." }, { status: 400 })
  }

  const { data, error } = await createServerDatabase().rpc(
    "search_movie_quotes",
    {
      search_pattern: search.pattern,
      seen_movie_ids: [...new Set<string>(history)],
    },
  )

  if (error || !data) {
    return Response.json({ error: "Could not search quotes." }, { status: 500 })
  }

  const result = data as SearchResult

  if (result.status !== "match") {
    return Response.json({ status: result.status })
  }

  return Response.json({
    status: "match",
    quote: result.quote,
    quoteId: result.quoteId,
    movieId: result.movieId,
  })
}
