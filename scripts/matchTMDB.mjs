import { writeFileSync, mkdirSync } from "node:fs"
import { Client } from "pg"
import { exclusions, mappingNotes, overrides } from "./tmdbCatalog.mjs"

const token = process.env.TMDB_READ_ACCESS_TOKEN
const databaseUrl = process.env.DATABASE_URL
const sampleMode = process.argv.includes("--sample")

if (!token || !databaseUrl) {
  throw new Error("Missing DATABASE_URL or TMDB_READ_ACCESS_TOKEN")
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function normalizeTitle(title) {
  return title.trim().toLowerCase()
}

async function searchTMDB(title, year) {
  const results = []

  for (let page = 1; page <= 500; page++) {
    const params = new URLSearchParams({
      query: title,
      page: String(page),
    })

    if (year != null) {
      params.set("primary_release_year", String(year))
    }

    const url = `https://api.themoviedb.org/3/search/movie?${params}`

    let response

    for (let attempt = 0; attempt < 4; attempt++) {
      response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          accept: "application/json",
        },
      })

      if (response.status === 401) {
        throw new Error("Invalid TMDB API token (HTTP 401)")
      }

      if (response.status !== 429 || attempt === 3) {
        break
      }

      const retryAfter = Number(response.headers.get("retry-after"))

      await sleep(
        Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : 2000 * (attempt + 1),
      )
    }

    if (!response.ok) {
      throw new Error(`TMDB HTTP ${response.status}`)
    }

    const data = await response.json()
    results.push(...data.results)

    if (page >= Math.min(data.total_pages ?? 1, 500)) {
      break
    }

    await sleep(300)
  }

  return results
}

const client = new Client({
  connectionString: databaseUrl,
})

await client.connect()

try {
  const sampleIds = ["m0", "m33", "m160", "m307", "m430", "m593"]

  const query = sampleMode
    ? `select id, title, raw_year, release_year, tmdb_id
       from public.movies
       where id = any($1::text[])
       order by id`
    : `select id, title, raw_year, release_year, tmdb_id
       from public.movies
       order by id`

  const { rows: movies } = await client.query(
    query,
    sampleMode ? [sampleIds] : [],
  )

  console.log(
    `Matching ${movies.length} movies (${sampleMode ? "sample" : "full"})`,
  )

  const report = []

  for (const [index, movie] of movies.entries()) {
    let status
    let candidates = []
    let error = null
    let note = null

    if (Object.hasOwn(exclusions, movie.id)) {
      status = "excluded"
      note = exclusions[movie.id].reason
    } else if (Object.hasOwn(overrides, movie.id)) {
      status = "confirmed override"
      candidates = [{ id: overrides[movie.id] }]
      note = mappingNotes[movie.id]?.reason ?? null
    } else if (movie.tmdb_id !== null) {
      status = "existing link"
      candidates = [{ id: movie.tmdb_id }]
    } else {
      try {
        const results = await searchTMDB(movie.title, movie.release_year)

        const titleMatches = results.filter(
          (candidate) =>
            normalizeTitle(candidate.title) === normalizeTitle(movie.title),
        )

        const matches =
          movie.release_year == null
            ? titleMatches
            : titleMatches.filter(
                (candidate) =>
                  candidate.release_date?.slice(0, 4) ===
                  String(movie.release_year),
              )

        candidates = [
          ...new Map(
            matches.map((candidate) => [candidate.id, candidate]),
          ).values(),
        ].map(({ id, title, release_date }) => ({
          id,
          title,
          release_date,
        }))

        if (movie.release_year == null) {
          status = "needs review"
        } else if (candidates.length === 1) {
          status = "one candidate"
        } else if (candidates.length > 1) {
          status = "ambiguous"
        } else {
          status = "missing"
        }
      } catch (err) {
        status = "request failed"
        error = err.message
      }
      await sleep(300)
    }

    report.push({
      cornell_id: movie.id,
      cornell_title: movie.title,
      raw_year: movie.raw_year,
      release_year: movie.release_year,
      current_tmdb_id: movie.tmdb_id,
      status,
      candidates,
      note,
      error,
    })

    console.log(`[${index + 1}/${movies.length}] ${movie.title}: ${status}`)
  }

  mkdirSync("reports", { recursive: true })

  const reportPath = sampleMode
    ? "reports/tmdb-sample-report.json"
    : "reports/tmdb-match-report.json"

  writeFileSync(reportPath, JSON.stringify(report, null, 2))

  const summary = {}

  for (const movie of report) {
    summary[movie.status] = (summary[movie.status] ?? 0) + 1
  }

  console.table(summary)
  console.log(`Report saved to ${reportPath}`)
} finally {
  await client.end()
}
