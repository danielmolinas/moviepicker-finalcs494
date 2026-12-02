import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const corpus = resolve(
  "cornell_movie_dialogs_corpus",
  "cornell movie-dialogs corpus",
)
const separator = " +++$+++ "
const seenQuotes = new Set()
const movies = new Map()
const quotes = []
let skippedMovies = 0
let skippedQuotes = 0

function readRows(filename) {
  const bytes = readFileSync(resolve(corpus, filename))
  let text

  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes)
  } catch {
    text = new TextDecoder("windows-1252").decode(bytes)
  }

  return text.split(/\r?\n/).filter(Boolean)
}

for (const row of readRows("movie_titles_metadata.txt")) {
  const [id, title, rawYear, ...rest] = row.split(separator)

  if (
    !/^m\d+$/.test(id) ||
    !title?.trim() ||
    rest.length !== 3 ||
    movies.has(id)
  ) {
    skippedMovies++
    continue
  }

  const year = /^(\d{4})(?:\/[IVXLCDM]+)?$/.exec(rawYear.trim())
  movies.set(id, {
    id,
    title: title.trim(),
    raw_year: rawYear,
    release_year: year ? Number(year[1]) : null,
  })
}

for (const row of readRows("movie_lines.txt")) {
  const [id, , movieId, , ...text] = row.split(separator)
  const dialogue = text.join(separator).trim()

  if (
    !/^L\d+$/.test(id) ||
    !movies.has(movieId) ||
    !dialogue ||
    dialogue.includes("\0") ||
    seenQuotes.has(id)
  ) {
    skippedQuotes++
    continue
  }

  seenQuotes.add(id)
  quotes.push({ id, movie_id: movieId, dialogue })
}

console.table({
  movies: movies.size,
  quotes: quotes.length,
  skippedMovies,
  skippedQuotes,
})

if (process.argv.includes("--write")) {
  if (!process.env.DATABASE_URL) {
    throw new Error("Set DATABASE_URL before running with --write.")
  }

  const { Client } = await import("pg")
  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()

  try {
    await client.query("begin")

    await client.query(
      `insert into public.movies (id, title, raw_year, release_year)
       select id, title, raw_year, release_year
       from jsonb_to_recordset($1::jsonb)
         as rows(id text, title text, raw_year text, release_year integer)
       on conflict (id) do update set
         title = excluded.title,
         raw_year = excluded.raw_year,
         release_year = excluded.release_year`,
      [JSON.stringify([...movies.values()])],
    )

    for (let start = 0; start < quotes.length; start += 2000) {
      await client.query(
        `insert into public.quotes (id, movie_id, dialogue)
         select id, movie_id, dialogue
         from jsonb_to_recordset($1::jsonb)
           as rows(id text, movie_id text, dialogue text)
         on conflict (id) do update set
           movie_id = excluded.movie_id,
           dialogue = excluded.dialogue`,
        [JSON.stringify(quotes.slice(start, start + 2000))],
      )
    }

    await client.query("commit")
    console.log("Import complete.")
  } catch (error) {
    await client.query("rollback")
    throw error
  } finally {
    await client.end()
  }
}
