import { cacheLife } from "next/cache"

import { createServerDatabase } from "@/lib/supabaseServer"

type TmdbVideo = {
  site: string
  type: string
  key: string
  official: boolean
}

type TmdbMovie = {
  title: string
  release_date?: string
  poster_path: string | null
  backdrop_path?: string | null
  runtime?: number | null
  vote_average?: number | null
  vote_count?: number
  tagline?: string | null
  overview: string
  genres: { name: string }[]
  videos?: { results: TmdbVideo[] }
  credits?: { crew?: { job: string, name: string }[] }
}

async function getMovieMetadata(tmdbId: number) {
  "use cache: remote"

  // Revalidate daily and bound how long stale TMDB data can be served.
  cacheLife({ stale: 0, revalidate: 86_400, expire: 172_800 })

  const token = process.env.TMDB_READ_ACCESS_TOKEN
  const url = new URL(
    String(tmdbId),
    "https://api.themoviedb.org/3/movie/"
  )

  url.searchParams.set("append_to_response", "videos,credits")

  const response = await fetch(url, {
    headers: { Authorization: "Bearer " + token },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000)
  })

  if (!response.ok) {
    throw new Error("TMDB request failed")
  }

  const details: TmdbMovie = await response.json()
  if (typeof details?.title !== "string" || !details.title.trim() || !Array.isArray(details.genres)) {
    throw new Error("Invalid TMDB movie data")
  }

  const trailers = (details.videos?.results ?? []).filter(
    (video) =>
      video.site === "YouTube" &&
      video.type === "Trailer" &&
      /^[A-Za-z0-9_-]{11}$/.test(video.key)
  )

  const trailer = trailers.find((video) => video.official) ?? trailers[0]
  const directors = new Set(
    (details.credits?.crew ?? [])
      .filter((person) => person.job === "Director")
      .map((person) => person.name.trim())
      .filter(Boolean)
  )

  const movie = {
    title: details.title,
    releaseYear: details.release_date?.slice(0, 4) || null,
    posterUrl: details.poster_path
      ? "https://image.tmdb.org/t/p/w500" + details.poster_path
      : null,
    backdropUrl: details.backdrop_path
      ? "https://image.tmdb.org/t/p/w1280" + details.backdrop_path
      : null,
    runtime: typeof details.runtime === "number" && details.runtime > 0 ? details.runtime : null,
    rating: (details.vote_count ?? 0) > 0 && typeof details.vote_average === "number"
      ? details.vote_average
      : null,
    director: directors.size ? [...directors].join(", ") : null,
    tagline: details.tagline?.trim() || null,
    synopsis: details.overview || null,
    genres: details.genres.map((genre) => genre.name),
    trailerUrl: trailer
      ? "https://www.youtube.com/watch?v=" + trailer.key
      : null
  }
  return { movie, fetchedAt: Date.now() }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const quoteId: unknown = body?.quoteId

  if (typeof quoteId !== "string" || !/^L\d{1,12}$/.test(quoteId)) {
    return Response.json({ error: "Invalid quote ID." }, { status: 400 })
  }

  const db = createServerDatabase()

  const { data: quote, error: quoteError } = await db
    .from("quotes")
    .select("movie:movies(tmdb_id)")
    .eq("id", quoteId)
    .maybeSingle()
    .overrideTypes<{ movie: { tmdb_id: number | null } | null }, { merge: false }>()

  if (quoteError) {
    return Response.json({ error: "Could not look up the quote." }, { status: 500 })
  }

  if (!quote) {
    return Response.json({ error: "Quote Unavailable." }, { status: 404 })
  }

  const tmdbId = quote.movie?.tmdb_id
  if (!tmdbId) {
    return Response.json({ error: "Movie details unknown" }, { status: 404 })
  }

  const token = process.env.TMDB_READ_ACCESS_TOKEN

  if (!token) {
    return Response.json(
      { error: "Movie details are not configured." },
      { status: 503 }
    )
  }

  try {
    const lookupStartedAt = Date.now()
    const { movie, fetchedAt } = await getMovieMetadata(tmdbId)
    return Response.json(movie, {
      headers: { "X-Scriptd-TMDB-Cache": fetchedAt < lookupStartedAt ? "reused" : "filled" },
    })
  } catch {
    return Response.json(
      { error: "Could not load TMDB details" },
      { status: 502 }
    )
  }
}